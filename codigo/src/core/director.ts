/**
 * Realización del partido: mira por adelantado una copia del partido, apunta las jugadas que
 * merecen verse y elige cuáles caben en el tiempo pedido. Lo que se ve va a velocidad natural;
 * entre jugada y jugada solo corre el reloj.
 */
import type { EvKind, Match } from './engine';

/** De dónde sale la jugada: del robo, de una contra, de un balón parado o de tocar y tocar. */
export type Origin = 'contra' | 'robo' | 'juego' | 'larga' | 'corner' | 'freekick' | 'throw' | 'goalkick' | 'kickoff' | 'penalty';
export interface Moment {
  /** Pasos del motor (stepN) en los que empieza y acaba. */
  a: number;
  b: number;
  w: number;
  kind: EvKind | 'attack' | 'start' | 'end';
  team: 0 | 1 | -1;
  org: Origin;
}
export interface Clip { a: number; b: number; w: number; goal: boolean; team: 0 | 1 | -1; org: Origin }
/** Cómo iba el partido en un paso dado: sirve para contar lo que no se ve. */
export interface Mark { n: number; min: string; poss: [number, number]; shots: [number, number] }

const S = 5; // pasos por segundo
/** Retraso de la imagen respecto al motor, en pasos (para preparar los gestos). */
export const LAG = 3;

/** Si entre dos jugadas pasa menos de esto, se ven seguidas. */
const JOIN = 9 * S;

export class Scout {
  private m: Match;
  private ev: number;
  private restart = 0;
  /** Ataque en marcha: de quién es, dónde empezó y de qué manera. Un toque suelto del rival no lo corta. */
  private chain: { team: number; a: number; org: Origin; touches: number };
  private other: { team: number; a: number; org: Origin; touches: number } | null = null;
  /** Pasos en los que alguien del equipo que ataca la tenía controlada (buenos sitios para empezar a mirar). */
  private calm: number[] = [];
  private owner = -1;
  private peak = 0;
  private peakAt = 0;
  private lastShot = -999;
  /** Jugadas a las que les falta el final: se cierran cuando se resuelven de verdad. */
  private open: (Moment & { b0: number })[] = [];
  readonly moments: Moment[] = [];
  readonly marks: Mark[] = [];
  readonly half: number;
  readonly from: number;
  end = 0;
  done = false;

  constructor(match: Match) {
    this.m = match.clone();
    this.ev = this.m.events.length;
    this.half = match.half;
    this.from = match.stepN;
    this.restart = match.stepN;
    this.chain = { team: match.possTeam, a: match.stepN, org: 'juego', touches: 0 };
    this.mark();
  }
  private mark() {
    const m = this.m;
    this.marks.push({ n: m.stepN, min: m.minute(), poss: [m.stats[0].poss, m.stats[1].poss], shots: [m.stats[0].shots, m.stats[1].shots] });
  }
  /** Lo que pasa entre dos pasos. */
  between(a: number, b: number) { return this.log.filter((e) => e.n > a && e.n < b); }
  private log: { n: number; kind: EvKind; text: string }[] = [];
  /** Cómo iba en el paso `n`. */
  at(n: number): Mark {
    let r = this.marks[0]!;
    for (const k of this.marks) { if (k.n > n) break; r = k; }
    return r;
  }

  /** Avanza unos cuantos pasos; devuelve true cuando ha llegado al final de la parte. */
  run(steps: number): boolean {
    const m = this.m;
    for (let i = 0; i < steps && !this.done; i++) {
      const was = m.ball === 'dead' ? m.dead?.kind ?? null : null;
      m.step();
      const n = m.stepN, tm = m.possTeam;
      if (n % 25 === 0) this.mark();
      if (was && m.ball !== 'dead') {
        this.restart = n;
        this.chain = { team: tm, a: n, org: was as Origin, touches: 0 };
        this.other = null;
        this.calm = [n];
      } else if (m.ball !== 'dead') {
        if (tm !== this.chain.team) {
          if (!this.other) this.other = { team: tm, a: n, org: m.brk[tm] > m.t ? 'contra' : 'robo', touches: 0 };
          else if (n - this.other.a > 3.5 * S) { this.chain = this.other; this.other = null; this.calm = this.calm.filter((k) => k > this.chain.a); }
        } else this.other = null;
      }
      if (m.ball === 'owned' && m.owner !== this.owner) { this.owner = m.owner; const c = this.other ?? this.chain; c.touches++; if (c.touches > 9 && (c.org === 'robo' || c.org === 'throw' || c.org === 'goalkick' || c.org === 'kickoff')) c.org = 'larga'; this.calm.push(n); if (this.calm.length > 60) this.calm.shift(); }
      this.close(n);
      while (this.ev < m.events.length) {
        const e = m.events[this.ev++]!;
        this.log.push({ n, kind: e.kind, text: e.text });
        this.note(e.kind, n, e.team, e.xg ?? 0);
      }
      // ataques que no acaban en tiro
      if (m.danger > 0.9 && m.ball !== 'dead') {
        if (n - this.peakAt > 8 * S) this.peak = n;
        this.peakAt = n;
      } else if (this.peak && n - this.peakAt > 2 * S) {
        if (this.peak - this.lastShot > 6 * S && n - this.lastShot > 6 * S) {
          const c = this.chainOf(m.dangerTeam);
          this.add('attack', this.start(this.peak, m.dangerTeam), this.peakAt + 2.5 * S, 0.7 + Math.min(0.5, (this.peakAt - this.peak) / 50) + (c.org === 'contra' ? 0.9 : c.org === 'larga' ? 0.6 : 0), m.dangerTeam);
        }
        this.peak = 0;
      }
      if (m.finished || m.half !== this.half) {
        this.end = n;
        this.done = true;
        for (const o of this.open) o.b = Math.min(o.b, n);
        // la parte acaba con el pitido, no con un fundido
        if (n - this.from > 60 * S) this.moments.push({ a: Math.max(this.from, n - 12 * S), b: n, w: 3.5, kind: 'end', team: -1, org: 'juego' });
        this.mark();
      }
    }
    return this.done;
  }

  private origin(team: number): Origin {
    if (team < 0) return 'juego';
    const c = this.chainOf(team);
    // una contra es una contra mientras dura: si se ha parado a tocar, ya es otra cosa
    return c.org === 'contra' && this.m.stepN - c.a > 14 * S ? (c.touches > 8 ? 'larga' : 'robo') : c.org;
  }
  private chainOf(team: number) { return this.chain.team !== team && this.other && this.other.team === team ? this.other : this.chain; }
  /** Dónde empieza lo que merece verse: en el robo o en el saque; si la jugada es muy larga, cuando alguien la tiene controlada. */
  private start(n: number, team: number): number {
    const c = this.chainOf(team);
    if (c.team !== team) return Math.max(n - 10 * S, this.restart - S);
    const still = c.a === this.restart, a = c.a - (still ? 1 : 2) * S;
    if (n - a > 27 * S) return (this.calm.find((k) => k >= n - 26 * S && k <= n - 9 * S) ?? n - 20 * S) - 1;
    if (n - a < 7 * S && !still) return Math.max(n - 9 * S, this.restart - S);
    return a;
  }
  /** Cierra las jugadas que ya se han resuelto: balón fuera, el portero la tiene o el rival sale con ella. */
  private close(n: number) {
    if (!this.open.length) return;
    const m = this.m;
    this.open = this.open.filter((o) => {
      if (o.kind === 'goal') return n < o.b;
      const far = n - o.b0 > 10 * S, gk = m.ball === 'owned' && m.P[m.owner]!.pos === 'GK';
      const lost = m.ball === 'owned' && m.possTeam !== o.team && this.other === null && this.chain.team !== o.team;
      if (m.ball === 'dead' || gk || lost || far) { o.b = Math.max(o.b, n + (m.ball === 'dead' ? 1.6 : gk ? 1.4 : 0.6) * S); return false; }
      o.b = Math.max(o.b, n);
      return true;
    });
  }

  private add(kind: Moment['kind'], a: number, b: number, w: number, team: 0 | 1 | -1) {
    const o: Moment & { b0?: number } = { a: Math.max(this.from, Math.round(a)), b: Math.round(b), w, kind, team, org: this.origin(team) };
    this.moments.push(o);
    if (['goal', 'post', 'save_big', 'shot_saved', 'shot_wide', 'shot_blocked', 'attack', 'skill'].includes(kind)) { o.b0 = this.m.stepN; this.open.push(o as Moment & { b0: number }); }
  }

  private note(kind: EvKind, n: number, team: 0 | 1 | -1, xg: number) {
    const start = team < 0 ? n - 8 * S : this.start(n, team);
    switch (kind) {
      case 'goal': this.lastShot = n; return this.add(kind, start, n + 6 * S, 100, team);
      case 'red': return this.add(kind, n - 8 * S, n + 4 * S, 60, team);
      case 'penalty': return this.add(kind, start, n + 3 * S, 50, team);
      case 'pen_miss': this.lastShot = n; return this.add(kind, n - 4 * S, n + 5 * S, 90, team);
      case 'post': this.lastShot = n; return this.add(kind, start, n + 3 * S, 12, team);
      case 'save_big': this.lastShot = n; return this.add(kind, start, n + 2.4 * S, 9 + xg * 10, team === -1 ? -1 : team);
      case 'shot_saved': this.lastShot = n; return this.add(kind, start, n + 2 * S, 3.2 + xg * 14, team);
      case 'shot_wide': this.lastShot = n; return this.add(kind, start, n + 2 * S, 2.2 + xg * 14, team);
      case 'shot_blocked': this.lastShot = n; return this.add(kind, start, n + 2 * S, 1.5 + xg * 8, team);
      case 'injury': return this.add(kind, n - 5 * S, n + 4 * S, 2, team);
      case 'yellow': return this.add(kind, n - 7 * S, n + 2.5 * S, 1.0, team);
      case 'skill': return this.add(kind, Math.max(start, n - 12 * S), n + 2 * S, 1.7, team);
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
  // segundos que se ven de verdad con esa jugada de más: cuenta lo que ya se veía y lo que se rellena para no cortar
  const total = (l: Moment[]) => {
    let t = 0, a = 0, b = -1e9;
    for (const m of [...l].sort((x, y) => x.a - y.a)) { const s = Math.max(from, m.a); if (s - b < JOIN) b = Math.max(b, m.b); else { if (b > -1e9) t += b - a; a = s; b = m.b; } }
    return (b > -1e9 ? t + b - a : t) / S;
  };
  if (o?.start) { const m: Moment = { a: from, b: from + 6 * S, w: 99, kind: 'start', team: -1, org: 'kickoff' }; chosen.push(m); }
  chosen.push(...all.filter((x) => x.w >= 50));
  used = total(chosen);
  // el resto por interés, repartido por el partido y sin repetir siempre la misma clase de jugada
  const rest = all.filter((x) => x.w < 50);
  while (rest.length && used < budget - 4) {
    let bi = -1, bv = 0;
    for (let i = 0; i < rest.length; i++) {
      const m = rest[i]!;
      const near = chosen.reduce((d, c) => Math.min(d, Math.max(0, Math.max(c.a - m.b, m.a - c.b))), span);
      const L = Math.max(1, near < len(m) * S + JOIN ? total([...chosen, m]) - used : len(m));
      if (used + L > budget + 5) continue;
      let same = 0, alike = 0;
      for (const c of chosen) { if (c.org === m.org) same++; if (c.org === m.org && c.team === m.team && c.kind === m.kind) alike++; }
      const v = (m.w * (0.45 + Math.min(1.4, (near / span) * 14))) / Math.pow(L, 0.4) / (1 + same * 0.16 + alike * 0.4);
      if (v > bv) { bv = v; bi = i; }
    }
    if (bi < 0) break;
    const m = rest.splice(bi, 1)[0]!;
    chosen.push(m);
    used = total(chosen);
  }
  chosen.sort((x, y) => x.a - y.a);
  const out: Clip[] = [];
  for (const m of chosen) {
    const a = Math.max(from, m.a), l = out[out.length - 1];
    // si entre dos jugadas pasa poco, se ve seguido
    if (l && a - l.b < JOIN) { l.b = Math.max(l.b, m.b); l.w = Math.max(l.w, m.w); l.goal ||= m.kind === 'goal'; } else out.push({ a, b: m.b, w: m.w, goal: m.kind === 'goal', team: m.team, org: m.org });
  }
  return out;
}
/** Segundos que suman unas jugadas. */
export const clipSeconds = (c: Clip[]) => c.reduce((s, x) => s + (x.b - x.a) / S, 0);

/** Lo que ha pasado entre dos jugadas, en un par de frases cortas (sin adelantar lo que viene). */
export function gapText(a: Mark, b: Mark, names: [string, string], events: { kind: EvKind; text: string }[], corner = false): string[] {
  const p = [b.poss[0] - a.poss[0], b.poss[1] - a.poss[1]] as const, sh = [b.shots[0] - a.shots[0], b.shots[1] - a.shots[1]] as const, tot = p[0] + p[1], out: string[] = [];
  if (corner && !sh[0] && !sh[1]) out.push('El córner no lleva peligro');
  if (tot > 70) {
    const t = p[0] >= p[1] ? 0 : 1, share = p[t] / tot, n = (k: number) => (k === 1 ? '1 tiro' : `${k} tiros`);
    const top = share >= 0.57 ? `${names[t]} la tiene más (${Math.round(share * 100)} %)` : 'Balón repartido';
    const s = sh[0] + sh[1];
    out.push(!s ? `${top}, sin ocasiones` : sh[0] && sh[1] ? `${top}. Tiros: ${sh[0]}–${sh[1]}` : `${top}. ${n(s)} de ${names[sh[0] ? 0 : 1]}`);
  }
  for (const e of events.filter((x) => ['sub', 'yellow', 'injury', 'tactic'].includes(x.kind)).slice(-2)) out.push(e.text);
  return out;
}
const FROM: Partial<Record<Origin, string>> = { contra: 'Contra de', corner: 'Córner para', freekick: 'Falta para', throw: 'Saque de banda para', goalkick: 'Saca de puerta', larga: 'Jugada larga de', robo: 'Roba y sale', penalty: 'Penalti para' };
/** Con qué arranca la jugada que se va a ver. */
export const clipTitle = (c: Clip, names: [string, string]): string | null => (c.team < 0 || !FROM[c.org] ? null : `${FROM[c.org]} ${names[c.team as 0 | 1]}`);
