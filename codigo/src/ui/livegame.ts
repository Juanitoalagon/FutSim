/**
 * Control del partido en directo, fuera de React: reloj, jugadas que se ven, saltos entre jugadas,
 * repeticiones, cambios y copia automática para poder retomarlo.
 */
import { type Intervention, Match, type Order, type MatchEvent, setCalibration } from '../core/engine';
import type { LivePrep } from '../core/game';
import { ENGINE_VERSION } from '../core/schema';
import type { Tactic } from '../core/tactics';
import { type Clip, LAG, Scout, clipTitle, gapText, pickClips } from '../core/director';

import { sound } from './sound';

/** Lo que necesita el partido de quien lo dibuja: la vista desde arriba (`board.ts`). */
export interface PitchView {
  cam: string;
  labels: boolean;
  owner: number;
  readonly lastN: number;
  readonly firstN: number;
  reset(m: Match): void;
  push(): void;
  render(n: number, dt: number, real?: number): void;
  snapCamera(): void;
  /** Cámaras que ofrece en las repeticiones y si se acaba de girar con el dedo. */
  readonly repes?: string[];
  movido?: boolean;
}
export type Speed = 1 | 2 | 4 | 8;
/** Lo que hace solo tu entrenador durante el partido. */
export type Auto = boolean | 'cambios';
export type Mode = 'resumen' | 'entero';
export interface LiveOpts { speed: Speed; mode: Mode; minutes: number; replays: boolean }
type LogItem = { n: number } & ({ k: 'apply'; iv: Intervention } | { k: 'reform'; t: Tactic } | { k: 'swap'; a: number; b: number } | { k: 'ai'; v: Auto } | { k: 'order'; o: Order | null });
interface Saved { v: 2; eng?: string; fixture: number; seed: number; n: number; log: LogItem[]; at: number }
export interface Replay { m: Match; from: number; to: number; label: string; kind: 'goal' | 'chance' }

const KEY = 'fm.live', KEYP = 'fm.liveprep';
export function savedLive(): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null;
    // con otra versión del motor el partido no se puede repetir igual: se empieza de nuevo
    return s?.v === 2 && s.eng === ENGINE_VERSION ? s : null;
  } catch {
    return null;
  }
}
export function savedPrep(): LivePrep | null {
  try { return JSON.parse(localStorage.getItem(KEYP) ?? 'null') as LivePrep | null; } catch { return null; }
}
export function clearLive() {
  try { localStorage.removeItem(KEY); localStorage.removeItem(KEYP); } catch { /* sin almacenamiento */ }
}
const run = (m: Match, it: LogItem, me: 0 | 1): string | null => {
  if (it.k === 'apply') return m.apply(it.iv);
  if (it.k === 'order') return m.order(me, it.o);
  if (it.k === 'reform') m.reform(me, it.t);
  else if (it.k === 'swap') m.swapSlots(me, it.a, it.b);
  else { m.teams[me].ai = it.v !== false; m.onlySubs[me] = it.v === 'cambios'; }
  return null;
};

export class LiveGame {
  match: Match;
  view: PitchView | null = null;
  readonly me: 0 | 1;
  opts: LiveOpts;
  playing = false;
  /** Descanso (o antes de la prórroga): espera a que sigas. */
  halfTime = false;
  /** Entre jugada y jugada. */
  gap = false;
  /** Lo que ha pasado mientras no se veía y con qué arranca lo siguiente. */
  gapInfo: { from: string; lines: string[]; next: string | null } | null = null;
  score: [number, number];
  replay: Replay | null = null;
  replays: Replay[] = [];
  banner: MatchEvent | null = null;
  /** Lo que se ha visto ya (los eventos no salen antes que la imagen). */
  shown: MatchEvent[] = [];
  /** Fundido corto al cambiar de imagen (repeticiones, segunda parte). */
  veil = false;
  private blink() {
    this.veil = true;
    setTimeout(() => { this.veil = false; this.onChange(); }, 260);
  }
  private fresh = false;
  onChange: () => void = () => {};
  private log: LogItem[] = [];
  private scout: Scout | null = null;
  private clips: Clip[] = [];
  private clip: Clip | null = null;
  private to = 0;
  private gapT = 0;
  private hurry = 1;
  private n = 0;
  private rn = 0;
  private evIdx = 0;
  private queue: { n: number; e: MatchEvent }[] = [];
  private snaps: { n: number; m: Match }[] = [];
  private pendingReplay: Replay | null = null;
  private half = 1;
  private lastSave = 0;
  private dirty = 10;
  private camBefore = 'top';

  constructor(readonly prep: LivePrep, opts: LiveOpts) {
    this.me = prep.userSide;
    this.opts = opts;
    setCalibration(prep.calibration ?? 'ficticio');
    this.match = new Match(prep.home, prep.away, prep.fixture.seed, { knockout: prep.knockout, neutral: prep.neutral, agg: prep.agg ?? undefined });
    this.score = [0, 0];
    this.evIdx = this.match.events.length;
    this.shown = this.match.events.slice();
  }

  /** Vuelve al punto guardado repitiendo el partido por dentro (mismo azar, mismos cambios). */
  async restore(s: Saved, progress: (p: number) => void) {
    const log = [...s.log];
    while (this.match.stepN < s.n && !this.match.finished) {
      for (let i = 0; i < 600 && this.match.stepN < s.n && !this.match.finished; i++) {
        while (log.length && log[0]!.n <= this.match.stepN) { const it = log.shift()!; run(this.match, it, this.me); this.log.push(it); }
        this.match.step();
      }
      progress(this.match.stepN / Math.max(1, s.n));
      await new Promise((r) => setTimeout(r));
    }
    for (const it of log) { run(this.match, it, this.me); this.log.push(it); }
    this.half = this.match.half;
    this.score = [...this.match.score];
    this.evIdx = this.match.events.length;
    this.shown = this.match.events.slice();
  }
  attach(v: PitchView) {
    this.view = v;
    this.replay = null;
    this.replaying = false;
    this.sync();
  }
  get started() { return this.match.stepN > 0; }

  play() {
    if (this.match.finished) return;
    if (this.replay) return this.endReplay();
    this.halfTime = false;
    this.playing = true;
    // la segunda parte arranca con todos en su sitio, detrás de un fundido (en el descanso nadie cambia de campo de golpe)
    if (this.fresh) { this.fresh = false; this.blink(); this.sync(); }
    if (!this.scout) this.plan();
    this.onChange();
  }
  pause() {
    this.playing = false;
    this.save();
    this.onChange();
  }
  toggle() { if (this.playing && !this.replay) this.pause(); else this.play(); }
  set(o: Partial<LiveOpts>) {
    const again = (o.minutes !== undefined && o.minutes !== this.opts.minutes) || (o.replays !== undefined && o.replays !== this.opts.replays);
    this.opts = { ...this.opts, ...o };
    if (again && this.scout?.done) this.choose();
    this.dirty = 5;
    this.onChange();
  }
  redraw() { this.dirty = 5; }

  /* ---- lo que decides tú ---- */
  act(it: Omit<Extract<LogItem, { k: 'apply' }>, 'n'> | Omit<Extract<LogItem, { k: 'reform' }>, 'n'> | Omit<Extract<LogItem, { k: 'swap' }>, 'n'> | Omit<Extract<LogItem, { k: 'ai' }>, 'n'> | Omit<Extract<LogItem, { k: 'order' }>, 'n'>): string | null {
    const full = { ...it, n: this.match.stepN } as LogItem;
    const err = run(this.match, full, this.me);
    if (err) return err;
    this.log.push(full);
    // lo que venía cambia: hay que volver a mirar
    this.snaps = [];
    if (this.scout) this.plan(false);
    this.collect();
    this.save();
    this.dirty = 8;
    this.onChange();
    return null;
  }

  /* ---- realización ---- */
  private plan(kickoff = this.match.ball === 'dead' && this.match.dead?.kind === 'kickoff') {
    this.scout = new Scout(this.match);
    this.clips = [];
    const n = this.match.stepN;
    // mientras se mira lo que viene, se sigue viendo el juego
    this.clip = { a: n, b: Math.max(n + (kickoff ? 34 : 15), this.gap ? 0 : this.clip?.b ?? 0), w: 1, goal: false, team: -1, org: 'kickoff' };
    this.startN = n;
    this.gap = false;
  }
  private startN = 0;
  private choose() {
    const s = this.scout!;
    const n = Math.max(this.match.stepN, this.clip?.b ?? 0);
    const spanAll = 5 * 60 * (this.half <= 2 ? 48 : 16);
    // la velocidad no cambia qué jugadas se ven: solo lo rápido que pasan
    const half = this.opts.minutes * 60 * (this.half <= 2 ? 0.5 : 0.17);
    // se descuenta lo que se va en saltos y en repetir los goles
    const goals = s.moments.filter((x) => x.kind === 'goal' && x.b > n).length;
    const budget = half * Math.min(1, Math.max(0, s.end - n) / spanAll) * 0.82 - (this.opts.replays ? goals * 8 : 0);
    this.clips = pickClips(s.moments, n, s.end, budget);
  }
  private sync() {
    const v = this.view;
    if (!v) return;
    v.reset(this.match);
    for (let i = 0; i < LAG && !this.match.finished && this.playing; i++) this.stepOne();
    this.n = Math.max(v.firstN, v.lastN - LAG);
    this.dirty = 8;
  }
  private stepOne() {
    const m = this.match;
    if (m.stepN % 40 === 0 || !this.snaps.length) { this.snaps.push({ n: m.stepN, m: m.clone() }); if (this.snaps.length > 5) this.snaps.shift(); }
    m.step();
    this.view?.push();
    this.collect();
  }
  private collect() {
    const m = this.match;
    while (this.evIdx < m.events.length) this.queue.push({ n: m.stepN, e: m.events[this.evIdx++]! });
  }
  /** Saca los eventos cuya imagen ya ha llegado. */
  private flush(n: number, quiet = false) {
    let ch = false;
    while (this.queue.length && this.queue[0]!.n <= n + 0.5) {
      const { e, n: en } = this.queue.shift()!;
      this.shown.push(e);
      ch = true;
      if (e.kind === 'goal') {
        this.score = e.score ? [...e.score] : [...this.match.score];
        const s = [...this.snaps].reverse().find((x) => x.n <= en - 21) ?? this.snaps[0];
        if (s && !quiet) {
          const r: Replay = { m: s.m, from: Math.max(s.n + 1, en - 20), to: en + 6, label: `${e.min} ${e.text}`, kind: 'goal' };
          this.keep(r);
          if (this.opts.replays && this.opts.speed <= 2) this.pendingReplay = r;
        }
        sound.goal(e.team === this.me);
      } else if (e.kind === 'red' || e.kind === 'yellow' || e.kind === 'penalty' || e.kind === 'offside') sound.whistle(1);
      else if (e.kind === 'foul') sound.whistle(0.6);
      else if (['save_big', 'post', 'shot_wide', 'shot_saved', 'pen_miss'].includes(e.kind)) {
        sound.ooh();
        // ocasiones claras: quedan guardadas para verlas cuando quieras
        const s = [...this.snaps].reverse().find((x) => x.n <= en - 18);
        if (s && !quiet && (e.kind === 'save_big' || e.kind === 'post' || e.kind === 'pen_miss' || (e.xg ?? 0) >= 0.22)) this.keep({ m: s.m, from: Math.max(s.n + 1, en - 17), to: en + 5, label: `${e.min} ${e.text}`, kind: 'chance' });
      }
      if (!quiet && ['goal', 'red', 'penalty', 'injury', 'pen_miss', 'save_big', 'post', 'sub'].includes(e.kind) || (!quiet && e.kind === 'tactic')) this.banner = e;
      if (e.kind === 'injury' && e.team === this.me && !this.match.teams[this.me].ai) { this.onInjury(); }
    }
    if (ch) this.onChange();
  }
  onInjury: () => void = () => {};
  /** Guarda una repetición; si hay muchas, se van las ocasiones más antiguas (los goles se quedan). */
  private keep(r: Replay) {
    this.replays.push(r);
    if (this.replays.length > 14) {
      const i = this.replays.findIndex((x) => x.kind === 'chance');
      this.replays.splice(i >= 0 ? i : 0, 1);
    }
  }

  frame(dt: number) {
    const v = this.view;
    if (!v) return;
    if (this.replay) return this.frameReplay(dt);
    if (!this.playing) {
      if (this.dirty > 0 || v.cam === 'orbit') { this.dirty--; v.render(this.n, 0, dt); }
      return;
    }
    const m = this.match;
    if (this.scout && !this.scout.done) {
      const t0 = performance.now();
      while (!this.scout.done && performance.now() - t0 < 5) this.scout.run(40);
      if (this.scout.done) this.choose();
    }
    const sp = this.opts.speed;
    if (this.gap) return this.frameGap(dt);
    // con el balón muerto (saques, celebraciones largas) el tiempo corre algo más, sin tirones: acelera y frena poco a poco
    const slow = m.ball === 'dead' && m.dead && m.dead.t > 3.5 && (m.dead.kind !== 'kickoff' || m.dead.t < 38);
    this.hurry += ((slow ? (this.opts.mode === 'entero' ? 1.6 : 2.4) : 1) - this.hurry) * Math.min(1, dt * 3);
    const rate = sp * this.hurry;
    this.n += dt * 5 * rate;
    let guard = 0;
    while (v.lastN < this.n + LAG && !m.finished && m.half === this.half && guard++ < 60) this.stepOne();
    if (guard >= 60) this.n = v.lastN - LAG;
    this.flush(this.n);
    v.render(Math.min(this.n, v.lastN), dt * rate, dt);
    sound.level(m.danger);
    if (m.finished || m.half !== this.half) return this.endHalf();
    if (performance.now() - this.lastSave > 5000) this.save();
    if (this.opts.mode === 'entero') { if (this.pendingReplay && this.n > this.pendingReplay.to + 22) this.startReplay(this.pendingReplay, true); return; }
    // fin de la jugada
    if (this.clip && this.n >= this.clip.b && this.scout?.done) {
      if (this.pendingReplay) return this.startReplay(this.pendingReplay, true);
      while (this.clips.length && this.clips[0]!.b <= this.n) this.clips.shift();
      const nx = this.clips.shift() ?? null;
      const to = nx ? nx.a : this.scout.end;
      if (nx && to - m.stepN < 18) { this.clip = nx; return; }
      this.clip = nx;
      this.to = to;
      this.gap = true;
      this.gapT = 0;
      const nm = [m.teams[0].name, m.teams[1].name] as [string, string], a = this.scout.at(m.stepN), b = this.scout.at(to);
      this.gapInfo = { from: a.min, lines: gapText(a, b, nm, this.scout.between(m.stepN, to), m.dead?.kind === 'corner'), next: nx ? clipTitle(nx, nm) : null };
      this.onChange();
    }
  }

  /** Salto entre jugadas: la imagen se funde y corre el reloj. */
  private frameGap(dt: number) {
    const m = this.match, v = this.view!;
    // el tiempo justo para leerlo
    const D = { 1: 1.35, 2: 0.95, 4: 0.6, 8: 0.45 }[this.opts.speed] + Math.min(3, this.gapInfo?.lines.length ?? 0) * (this.opts.speed === 1 ? 0.4 : 0.25);
    this.gapT += dt;
    if (this.gapT < 0.25) { this.n += dt * 5; v.render(Math.min(this.n, v.lastN), dt, dt); return; }
    const goal = Math.min(1, (this.gapT - 0.25) / (D - 0.25));
    const from = (this.gapFrom ??= m.stepN);
    const until = Math.min(this.to - LAG, from + (this.to - LAG - from) * goal);
    const t0 = performance.now();
    while (m.stepN < until && !m.finished && m.half === this.half && performance.now() - t0 < 14) { m.step(); this.collect(); }
    this.flush(m.stepN, true);
    this.onClock();
    if (m.finished || m.half !== this.half) { this.gap = false; this.gapFrom = null; return this.endHalf(); }
    if (m.stepN >= this.to - LAG) {
      this.gap = false;
      this.gapFrom = null;
      this.snaps = [];
      this.sync();
      v.render(this.n, 0, dt);
      this.save();
      this.onChange();
    }
  }
  private gapFrom: number | null = null;
  onClock: () => void = () => {};

  private endHalf() {
    this.flush(1e9);
    sound.whistle(this.match.finished ? 3 : 2);
    this.half = this.match.half;
    this.scout = null;
    this.clip = null;
    this.gap = false;
    this.playing = false;
    this.halfTime = !this.match.finished;
    this.pendingReplay = null;
    this.snaps = [];
    this.score = [...this.match.score];
    if (this.halfTime) this.fresh = true; else this.sync();
    this.save();
    this.onChange();
  }

  /* ---- repeticiones ---- */
  private autoReplay = false;
  private replaying = false;
  /** Cámara de la repetición: se puede cambiar mientras se ve. */
  replayCam = 'topzoom';
  nextReplayCam() {
    if (!this.replay || !this.view) return;
    const order = this.view.repes ?? ['topzoom', 'top', 'topfull'];
    this.replayCam = order[(order.indexOf(this.replayCam) + 1) % order.length]!;
    this.view.cam = this.replayCam;
    this.view.snapCamera();
    this.onChange();
  }
  startReplay(r: Replay, auto = false) {
    const v = this.view;
    if (!v) return;
    this.pendingReplay = null;
    const m = r.m.clone();
    while (m.stepN < r.from - 1) m.step();
    this.replay = { ...r, m };
    this.autoReplay = auto && this.playing;
    this.blink();
    if (!this.replaying) this.camBefore = v.cam;
    this.replaying = true;
    v.reset(m);
    v.cam = this.replayCam;
    for (let i = 0; i < LAG + 2; i++) { m.step(); v.push(); }
    this.rn = v.firstN;
    this.onChange();
  }
  private frameReplay(dt: number) {
    const v = this.view!, r = this.replay!;
    const rate = this.rn > r.to - 11 && this.rn < r.to - 4 ? 0.45 : 0.85;
    this.rn += dt * 5 * rate;
    while (v.lastN < this.rn + LAG) { r.m.step(); v.push(); }
    v.render(this.rn, dt * rate, dt);
    if (this.rn >= r.to) this.endReplay();
  }
  endReplay() {
    if (!this.replay) return;
    this.replay = null;
    this.replaying = false;
    this.blink();
    if (this.view) this.view.cam = this.camBefore;
    this.sync();
    if (!this.autoReplay) this.playing = false;
    this.onChange();
  }

  /** Lo que queda, de golpe (tu entrenador hace los cambios). */
  async finish(progress?: () => void) {
    this.playing = false;
    this.replay = null;
    if (!this.match.teams[this.me].ai) { const it: LogItem = { k: 'ai', v: true, n: this.match.stepN }; run(this.match, it, this.me); this.log.push(it); }
    while (!this.match.finished) {
      for (let i = 0; i < 800 && !this.match.finished; i++) this.match.step();
      progress?.();
      await new Promise((r) => setTimeout(r));
    }
    this.collect();
    this.flush(1e9, true);
    this.half = this.match.half;
    this.halfTime = false;
    this.scout = null;
    this.score = [...this.match.score];
    this.sync();
    this.save();
    this.onChange();
  }

  save() {
    this.lastSave = performance.now();
    if (!this.match.stepN) return;
    try {
      if (!localStorage.getItem(KEYP)) localStorage.setItem(KEYP, JSON.stringify(this.prep));
      const s: Saved = { v: 2, eng: ENGINE_VERSION, fixture: this.prep.fixture.id, seed: this.prep.fixture.seed, n: this.match.stepN, log: this.log, at: Date.now() };
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* sin espacio: el partido sigue, pero no se podría retomar */
    }
  }
}
