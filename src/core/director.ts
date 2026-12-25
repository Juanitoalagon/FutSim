/**
 * Realización del partido: mira por adelantado una copia del partido, apunta las jugadas que
 * merecen verse y elige cuáles caben en el tiempo pedido. Lo que se ve va a velocidad natural;
 * entre jugada y jugada solo corre el reloj.
 */
import type { EvKind, Match } from './engine';

export interface Moment {
  /** Pasos del motor (stepN) en los que empieza y acaba. */
  a: number;
  b: number;
  w: number;
  kind: EvKind | 'attack' | 'start';
  team: 0 | 1 | -1;
}
export interface Clip { a: number; b: number; w: number; goal: boolean }

const S = 5; // pasos por segundo
/** Retraso de la imagen respecto al motor, en pasos (para preparar los gestos). */
export const LAG = 3;

export class Scout {
  private m: Match;
  private ev: number;
  private restart = 0;
  private poss = 0;
  private lastTeam: number;
  private peak = 0;
  private peakAt = 0;
  private lastShot = -999;
  readonly moments: Moment[] = [];
  readonly half: number;
  readonly from: number;
  end = 0;
  done = false;

  constructor(match: Match) {
    this.m = match.clone();
    this.ev = this.m.events.length;
    this.half = match.half;
    this.from = match.stepN;
    this.lastTeam = match.possTeam;
    this.restart = this.poss = match.stepN;
  }

  /** Avanza unos cuantos pasos; devuelve true cuando ha llegado al final de la parte. */
  run(steps: number): boolean {
    const m = this.m;
    for (let i = 0; i < steps && !this.done; i++) {
      const wasDead = m.ball === 'dead';
      m.step();
      const n = m.stepN;
      if (wasDead && m.ball !== 'dead') this.restart = n;
      if (m.possTeam !== this.lastTeam) { this.lastTeam = m.possTeam; this.poss = n; }
      while (this.ev < m.events.length) {
        const e = m.events[this.ev++]!;
        this.note(e.kind, n, e.team, e.xg ?? 0);
      }
      // ataques que no acaban en tiro
      if (m.danger > 0.9 && m.ball !== 'dead') {
        if (n - this.peakAt > 8 * S) this.peak = n;
        this.peakAt = n;
      } else if (this.peak && n - this.peakAt > 2 * S) {
        if (this.peak - this.lastShot > 6 * S && n - this.lastShot > 6 * S) this.add('attack', Math.max(this.restart - S, this.peak - 7 * S), this.peakAt + 2.5 * S, 0.5 + Math.min(0.5, (this.peakAt - this.peak) / 50), m.dangerTeam);
        this.peak = 0;
      }
      if (m.finished || m.half !== this.half) {
        this.end = n;
        this.done = true;
      }
    }
    return this.done;
  }

  private add(kind: Moment['kind'], a: number, b: number, w: number, team: 0 | 1 | -1) {
    this.moments.push({ a: Math.max(this.from, Math.round(a)), b: Math.round(b), w, kind, team });
  }

  private note(kind: EvKind, n: number, team: 0 | 1 | -1, xg: number) {
    // la jugada empieza en el robo o en el saque, sin pasarse de larga
// y nunca antes de que se reanude el juego: los parones no se enseñan
    const start = Math.max(n - 26 * S, Math.min(n - 6 * S, Math.max(Math.min(n - 13 * S, this.poss - 2 * S), this.restart - S)));
    switch (kind) {
      case 'goal': this.lastShot = n; return this.add(kind, start, n + 6 * S, 100, team);
      case 'red': return this.add(kind, n - 6 * S, n + 4 * S, 60, team);
      case 'penalty': return this.add(kind, n - 7 * S, n + 3 * S, 50, team);
      case 'pen_miss': this.lastShot = n; return this.add(kind, n - 4 * S, n + 5 * S, 90, team);
      case 'post': this.lastShot = n; return this.add(kind, start, n + 3 * S, 12, team);
      case 'save_big': this.lastShot = n; return this.add(kind, start, n + 3 * S, 9 + xg * 10, team);
      case 'shot_saved': this.lastShot = n; return this.add(kind, start, n + 2.6 * S, 3.2 + xg * 14, team);
      case 'shot_wide': this.lastShot = n; return this.add(kind, start, n + 2.4 * S, 2.2 + xg * 14, team);
      case 'shot_blocked': this.lastShot = n; return this.add(kind, start, n + 2.2 * S, 1.5 + xg * 8, team);
      case 'injury': return this.add(kind, n - 4 * S, n + 4 * S, 2, team);
      case 'yellow': return this.add(kind, n - 5 * S, n + 2.5 * S, 1.0, team);
      case 'freekick': return this.add(kind, n - 3 * S, n + 3 * S, 2.2, team);
      default:
    }
  }
}

/** Elige las jugadas que caben en `budget` segundos (los goles y las rojas entran siempre). */
export function pickClips(moments: Moment[], from: number, to: number, budget: number, o?: { start?: boolean; tight?: boolean }): Clip[] {
  // con prisa, los goles se enseñan más cortos
  const all = moments.map((m) => (o?.tight && m.kind === 'goal' ? { ...m, a: Math.max(m.a, m.b - 13 * S), b: m.b - 2 * S } : m)).filter((m) => m.b > from + S);
  const span = Math.max(1, to - from);
  const chosen: Moment[] = [];
  let used = 0;
  const len = (m: Moment) => (m.b - Math.max(from, m.a)) / S;
  const overlap = (m: Moment) => chosen.reduce((s, c) => s + Math.max(0, Math.min(c.b, m.b) - Math.max(c.a, m.a)), 0) / S;
  if (o?.start) { const m: Moment = { a: from, b: from + 6 * S, w: 99, kind: 'start', team: -1 }; chosen.push(m); used += 6; }
  for (const m of all.filter((x) => x.w >= 50)) { chosen.push(m); used += len(m) - overlap(m); }
  // el resto por interés, pero repartido por el partido: vale más lo que está lejos de lo ya elegido
  const rest = all.filter((x) => x.w < 50);
  while (rest.length && used < budget - 4) {
    let bi = -1, bv = 0;
    for (let i = 0; i < rest.length; i++) {
      const m = rest[i]!;
      const near = chosen.reduce((d, c) => Math.min(d, Math.max(0, Math.max(c.a - m.b, m.a - c.b))), span);
      const L = Math.max(1, len(m) - overlap(m));
      if (used + L > budget + 5) continue;
      const v = (m.w * (0.45 + Math.min(1.4, (near / span) * 14))) / Math.pow(L, 0.4);
      if (v > bv) { bv = v; bi = i; }
    }
    if (bi < 0) break;
    const m = rest.splice(bi, 1)[0]!;
    used += Math.max(0, len(m) - overlap(m));
    chosen.push(m);
  }
  chosen.sort((x, y) => x.a - y.a);
  const out: Clip[] = [];
  for (const m of chosen) {
    const a = Math.max(from, m.a), l = out[out.length - 1];
    if (l && a - l.b < 3 * S) { l.b = Math.max(l.b, m.b); l.w = Math.max(l.w, m.w); l.goal ||= m.kind === 'goal'; } else out.push({ a, b: m.b, w: m.w, goal: m.kind === 'goal' });
  }
  return out;
}
/** Segundos que suman unas jugadas. */
export const clipSeconds = (c: Clip[]) => c.reduce((s, x) => s + (x.b - x.a) / S, 0);
