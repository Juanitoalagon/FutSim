/**
 * Motor de partido posicional. 22 jugadores se mueven por un campo de 105 x 68 m según su formación,
 * su rol y las instrucciones de su equipo. Quien lleva el balón decide (pase, regate, centro, tiro)
 * según sus atributos y lo que ve; los duelos y los tiros se resuelven con sus atributos.
 * El mismo motor sirve para el directo (se ve en el campo) y para simular el resto de partidos.
 */
import type { Attrs, Foot, Pos } from './attributes';
import { Rng } from './rng';
import { ROLE, type Instructions, type RoleDef, type Tactic, slotPos } from './tactics';
import type { Kit } from './clubs';

export const PITCH_L = 105;
export const PITCH_W = 68;
const GOAL_HALF = 3.66;
export const DT = 0.2;
const HALF_SECONDS = 45 * 60;
/** Calibración: probabilidad base de que la defensa corte una jugada en el último tercio. */
/** Lo que suma de media en 90 minutos un jugador normal de cada puesto: así un 6,8 vale lo mismo de central que de extremo. */
const EXPECTED: Record<string, number> = { GK: 0.86, CB: 1.27, LB: 0.55, RB: 0.6, LWB: 0.13, RWB: 0.13, CDM: 0.9, CM: 0.7, CAM: 0.45, LM: 0.08, RM: 0.05, LW: 0.05, RW: 0.05, ST: 0.15, CF: 0.15 };
export let DEF_PRESSURE = 0.24;
export function setDefPressure(v: number) {
  DEF_PRESSURE = v;
}
export let XG_SCALE = 1.4;
export let HOME_BOOST = 1.035;
/** Cuánto vigila la defensa a los delanteros centro y al resto cerca del área. */
export let MARK_ST = 1.5;
export let MARK_OTHER = 0.95;
export function setMark(a: number, b: number) {
  MARK_ST = a;
  MARK_OTHER = b;
}
/** Vigilancia extra a quien ya ha hecho daño, y cuánto busca pase quien ya ha tirado mucho. */
export let STAR_MARK = 0.55;
export let SHARE = 0.5;
/** Ajustes de cómo se colocan (ver `scripts/movimiento.ts`). */
export const MOVE = { tau: 1.2, tauNear: 0.4, lo: 0.7, hi: 2.4, gain: 0.31, gainNear: 0.9, acc: 2.4, fade: 0.45, near: true, runs: 0.12, shoot: 1.5, behind: 6 };
export function setShare(a: number, b: number) {
  STAR_MARK = a;
  SHARE = b;
}
export let DAY_FORM = 0.02;
export function setHomeBoost(v: number) {
  HOME_BOOST = v;
}
export let ATTR_COMPRESS = 0.5;
/**
 * Calibración según el origen de las plantillas: las de EA FC tienen atributos más altos y más
 * dispersos que las inventadas, así que el motor comprime más y exige más a los tiros.
 */
export type Calibration = 'ficticio' | 'real';
export function setCalibration(c: Calibration) {
  if (c === 'real') {
    ATTR_COMPRESS = 0.5;
    XG_SCALE = 1.53;
    DEF_PRESSURE = 0.225;
    DAY_FORM = 0.045;
    MARK_ST = 1.55;
    STAR_MARK = SHARE = 1.15;
  } else {
    DAY_FORM = 0.02;
    ATTR_COMPRESS = 0.5;
    XG_SCALE = 1.47;
    DEF_PRESSURE = 0.24;
    MARK_ST = 1.5;
    STAR_MARK = 0.55;
    SHARE = 0.5;
  }
}
export function setDayForm(v: number) {
  DAY_FORM = v;
}
export function setCompress(v: number) {
  ATTR_COMPRESS = v;
}
export function setXgScale(v: number) {
  XG_SCALE = v;
}

export interface MPlayerIn {
  id: number;
  name: string;
  short: string;
  shirt: number;
  positions: Pos[];
  attrs: Attrs;
  foot: Foot;
  weak_foot: number;
  height: number;
  condition: number;
  ovr: number;
  face?: number;
  nat?: string;
  morale?: number;
  form?: number;
  skin?: number;
  hair?: number;
  /** PlayStyles (EA) del jugador; los «+» van con el sufijo '+'. */
  styles?: string[];
}

/** Bonificaciones (en puntos de atributo) que dan los PlayStyles en el motor. */
export interface StyleBonus { aerial: number; header: number; cross: number; shot: number; pass: number; dribble: number; tackle: number; claim: number; setpiece: number; stamina: number }
const STYLE_FX: Record<string, Partial<StyleBonus>> = {
  'aerial fortress': { aerial: 5 }, 'power header': { header: 6, aerial: 2 }, 'precision header': { header: 6 },
  'whipped pass': { cross: 6 }, 'dead ball': { setpiece: 8 }, 'long ball pass': { pass: 2 }, 'incisive pass': { pass: 4 }, 'pinged pass': { pass: 3 }, 'tiki taka': { pass: 3 },
  'finesse shot': { shot: 4 }, 'power shot': { shot: 4 }, 'chip shot': { shot: 2 }, 'low driven shot': { shot: 3 }, 'acrobatic': { shot: 2, header: 2 },
  'technical': { dribble: 4 }, 'rapid': { dribble: 3 }, 'flair': { dribble: 2 }, 'trickster': { dribble: 3 }, 'press proven': { dribble: 4 }, 'first touch': { dribble: 3 },
  'intercept': { tackle: 3 }, 'block': { tackle: 2 }, 'jockey': { tackle: 3 }, 'slide tackle': { tackle: 3 }, 'anticipate': { tackle: 4 }, 'bruiser': { tackle: 3, aerial: 1 },
  'relentless': { stamina: 8 }, 'cross claimer': { claim: 10 }, 'far reach': { claim: 3 }, 'rush out': { claim: 3 },
};
export function styleBonus(styles: string[] | undefined): StyleBonus {
  const b: StyleBonus = { aerial: 0, header: 0, cross: 0, shot: 0, pass: 0, dribble: 0, tackle: 0, claim: 0, setpiece: 0, stamina: 0 };
  for (const raw of styles ?? []) {
    const plus = raw.endsWith('+');
    const fx = STYLE_FX[raw.replace(/\+$/, '').trim().toLowerCase()];
    if (!fx) continue;
    for (const k in fx) b[k as keyof StyleBonus] += fx[k as keyof StyleBonus]! * (plus ? 1.7 : 1);
  }
  return b;
}
/** Alcance en el salto (cm): la altura manda, el salto suma. */
export function reachCm(height: number, jumping: number, bonus = 0): number {
  return height + jumping * 0.3 + bonus;
}
/** Probabilidad de que el atacante gane un duelo aéreo. Diferencia de alcance en cm, de cabezazo y de fuerza en puntos. */
export function aerialWinProb(dReach: number, dHead: number, dStr: number, defBias = 0): number {
  const z = dReach * 0.08 + dHead * 0.03 + dStr * 0.015 - 0.4 - defBias;
  return clamp(1 / (1 + Math.exp(-z)), 0.05, 0.93);
}
export interface MTeamIn {
  clubId: number;
  name: string;
  short: string;
  kit: Kit;
  tactic: Tactic;
  squad: MPlayerIn[];
  ai: boolean;
  /** Calidad táctica del entrenador (0-100): lo bien que lee el partido. */
  coach?: number;
}

export interface PStats {
  minutes: number;
  goals: number;
  assists: number;
  shots: number;
  sot: number;
  xg: number;
  passes: number;
  passes_ok: number;
  key_passes: number;
  crosses: number;
  dribbles: number;
  dribbles_ok: number;
  tackles: number;
  tackles_ok: number;
  interceptions: number;
  clearances: number;
  fouls: number;
  fouled: number;
  yellow: number;
  red: number;
  saves: number;
  conceded: number;
  offsides: number;
  rating: number;
  started: number;
  pos: string;
  heat: number[];
  injured: number;
}
const newStats = (): PStats => ({
  minutes: 0, goals: 0, assists: 0, shots: 0, sot: 0, xg: 0, passes: 0, passes_ok: 0, key_passes: 0, crosses: 0,
  dribbles: 0, dribbles_ok: 0, tackles: 0, tackles_ok: 0, interceptions: 0, clearances: 0, fouls: 0, fouled: 0,
  yellow: 0, red: 0, saves: 0, conceded: 0, offsides: 0, rating: 6, started: 0, pos: '', heat: new Array(96).fill(0), injured: 0,
});

export type Anim = 'run' | 'kick' | 'slide' | 'dive' | 'head' | 'celebrate' | 'fall' | 'throw' | 'catch';
export interface RP {
  i: number;
  /** Robos y despejes a medio contar (ver `count`). */
  ci: number;
  cc: number;
  /** Destino suavizado de colocación, si ya iba a por el balón y si está quieto (para no bailar en el sitio). */
  gx: number;
  gy: number;
  ch: boolean;
  idle: boolean;
  team: 0 | 1;
  info: MPlayerIn;
  a: Attrs;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  fx: number;
  fy: number;
  on: boolean;
  slot: number;
  pos: Pos;
  role: string;
  energy: number;
  stun: number;
  run: number;
  runX: number;
  runY: number;
  yellow: number;
  sentOff: boolean;
  injured: boolean;
  usedSub: boolean;
  anim: Anim | null;
  animT: number;
  st: PStats;
  enterT: number;
  exitT: number | null;
  vmax: number;
  checked: boolean;
  sb: StyleBonus;
  /** Amenaza aérea (altura y cabezazo): >8 = rematador al que se busca. */
  air: number;
  /** Atributos comprimidos (en el fútbol la calidad pesa, pero no lo decide todo) y multiplicadores del momento. */
  c: Attrs;
  mt: number;
  mp: number;
  /** Ánimo y forma con los que llega (1 = normal). */
  mood: number;
  vk: number;
  ak: number;
  ek: number;
  /** Rol del hueco que ocupa, ya resuelto. */
  rk: string;
  R: RoleDef;
}

export type EvKind =
  | 'goal' | 'shot_saved' | 'shot_wide' | 'shot_blocked' | 'post' | 'corner' | 'foul' | 'yellow' | 'red' | 'sub' | 'offside'
  | 'injury' | 'half' | 'full' | 'kickoff' | 'penalty' | 'pen_miss' | 'chance' | 'freekick' | 'tactic' | 'save_big' | 'info';
export interface MatchEvent {
  t: number;
  min: string;
  kind: EvKind;
  team: 0 | 1 | -1;
  pid?: number;
  pid2?: number;
  text: string;
  x?: number;
  y?: number;
  xg?: number;
  score?: [number, number];
  head?: boolean;
}

type BallState = 'owned' | 'flight' | 'loose' | 'dead';
type FlightKind = 'pass' | 'long' | 'through' | 'cross' | 'shot' | 'clear' | 'header' | 'gkkick' | 'throw';
interface Flight {
  kind: FlightKind;
  from: number;
  to: number;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  t: number;
  T: number;
  /** Altura extra a mitad de vuelo (parábola). */
  peak: number;
  /** Altura de salida y de llegada. */
  sz: number;
  ez: number;
  /** Rozamiento: 0 = velocidad constante; más = sale fuerte y llega frenado. */
  k: number;
  /** Quien disputa el balón por arriba con el receptor. */
  duel?: number;
  /** Hasta dónde llega la estirada del portero. */
  gx?: number;
  gy?: number;
  outcome: 'rec' | 'int' | 'loose' | 'goal' | 'save' | 'parry' | 'wide' | 'block' | 'claim' | 'header' | 'offside' | 'clearwin' | 'post';
  xg?: number;
  shooter?: number;
  assistBy?: number;
  head?: boolean;
}
type Restart = 'kickoff' | 'throw' | 'goalkick' | 'corner' | 'freekick' | 'penalty' | 'dropball';
interface Dead {
  kind: Restart;
  team: 0 | 1;
  x: number;
  y: number;
  t: number;
  taker: number;
  /** Cuando queda este tiempo, el balón se coloca en su sitio (antes sigue rodando). */
  place: number;
  wall: number[];
}

export interface TeamStats {
  goals: number;
  shots: number;
  sot: number;
  xg: number;
  poss: number;
  passes: number;
  passes_ok: number;
  corners: number;
  fouls: number;
  yellow: number;
  red: number;
  offsides: number;
  saves: number;
  tackles: number;
  bigChances: number;
  subs: number;
}
const newTeamStats = (): TeamStats => ({ goals: 0, shots: 0, sot: 0, xg: 0, poss: 0, passes: 0, passes_ok: 0, corners: 0, fouls: 0, yellow: 0, red: 0, offsides: 0, saves: 0, tackles: 0, bigChances: 0, subs: 0 });

export interface MatchResult {
  hg: number;
  ag: number;
  hp: number | null;
  ap: number | null;
  stats: [TeamStats, TeamStats];
  players: { id: number; team: 0 | 1; st: PStats }[];
  events: MatchEvent[];
  motm: number | null;
  xgFlow: [number, number, number][];
}

export interface Intervention {
  team: 0 | 1;
  sub?: { out: number; in: number };
  tactic?: Tactic;
  instr?: Partial<Instructions>;
}

function compress(a: Attrs): Attrs {
  const o = { ...a };
  for (const k in o) o[k as keyof Attrs] = 70 + (a[k as keyof Attrs] - 70) * ATTR_COMPRESS;
  return o;
}
/** Moral (0-100, 60 normal) y forma (media de sus últimas notas): como mucho, un 2 % arriba o abajo. */
function moodOf(p: MPlayerIn): number {
  return 1 + clamp(((p.morale ?? 60) - 60) * 0.0003 + (p.form ?? 0) * 0.008, -0.02, 0.02);
}
/** Rol resuelto de un jugador (se guarda para no buscarlo en cada paso). */
function roleOf(p: RP, key: string): RoleDef {
  if (p.rk !== key) {
    p.rk = key;
    p.R = ROLE[key] ?? ROLE.cm!;
  }
  return p.R;
}
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const hyp = (x: number, y: number) => Math.sqrt(x * x + y * y);
const SEP_X = new Float64Array(32), SEP_Y = new Float64Array(32);
const ROW_DEPTH = [0.02, 0.17, 0.29, 0.41, 0.53, 0.63];
const COL_LAT = [0.1, 0.3, 0.5, 0.7, 0.9];

export function minuteLabel(t: number, half: number): string {
  const m = Math.floor(t / 60);
  if (half === 1 && m >= 45) return `45+${m - 44}'`;
  if (half === 2 && m >= 90) return `90+${m - 89}'`;
  if (half === 3 && m >= 105) return `105+${m - 104}'`;
  if (half === 4 && m >= 120) return `120+${m - 119}'`;
  return `${m + 1}'`;
}

/** Amenaza de una posición (en coordenadas de ataque: ax 0 = portería propia, 105 = rival). */
export function threat(ax: number, ay: number): number {
  const dx = PITCH_L - ax;
  const dy = Math.abs(ay - PITCH_W / 2);
  const d = hyp(dx, dy * 1.35);
  return 0.008 + 0.38 * Math.exp(-d / 11);
}

/** Probabilidad de gol de un tiro (sin contar la calidad del tirador ni del portero). */
export function baseXg(ax: number, ay: number, header = false): number {
  const dx = Math.max(0.5, PITCH_L - ax);
  const dy = ay - PITCH_W / 2;
  const a1 = Math.atan2(dy - GOAL_HALF, dx), a2 = Math.atan2(dy + GOAL_HALF, dx);
  const theta = Math.abs(a2 - a1);
  let xg = 0.62 * Math.pow(theta, 2.3) * XG_SCALE;
  if (header) xg *= 0.3;
  return clamp(xg, 0.008, 0.72);
}

/** Posición del balón en un vuelo (u: 0 a 1). La usa también la vista para dibujar entre pasos. */
export function flightAt(f: { sx: number; sy: number; sz: number; ex: number; ey: number; ez: number; peak: number; k: number }, u: number): [number, number, number] {
  const w = u + f.k * u * (1 - u);
  return [f.sx + (f.ex - f.sx) * w, f.sy + (f.ey - f.sy) * w, Math.max(0, f.sz + (f.ez - f.sz) * u + f.peak * 4 * u * (1 - u))];
}

export class Match {
  readonly teams: [MTeamIn, MTeamIn];
  readonly P: RP[] = [];
  readonly onPitch: [number[], number[]] = [[], [], ];
  readonly bench: [number[], number[]] = [[], []];
  readonly tactic: [Tactic, Tactic];
  readonly stats: [TeamStats, TeamStats] = [newTeamStats(), newTeamStats()];
  readonly events: MatchEvent[] = [];
  readonly rng: Rng;
  readonly dt: number;
  t = 0;
  half = 1;
  score: [number, number] = [0, 0];
  pens: [number, number] | null = null;
  finished = false;
  knockout: boolean;
  neutral = false;
  /** Goles de la ida (eliminatorias a doble partido), en el orden de este partido. */
  agg: [number, number] = [0, 0];
  bx = PITCH_L / 2;
  by = PITCH_W / 2;
  bz = 0;
  bvx = 0;
  bvy = 0;
  ball: BallState = 'dead';
  owner = -1;
  lastTouch = -1;
  lastTeam: 0 | 1 = 0;
  flight: Flight | null = null;
  dead: Dead | null = null;
  decideIn = 0;
  possTeam: 0 | 1 = 0;
  possSince = 0;
  lastPasser = -1;
  lastPasser2 = -1;
  danger = 0;
  dangerTeam: 0 | 1 | -1 = -1;
  addTime = [0, 0, 0, 0];
  subsLeft: [number, number] = [5, 5];
  xgFlow: [number, number, number][] = [];
  /** Quien va a por un balón suelto que ya es suyo (llega corriendo, no aparece en sus pies). */
  reserve = -1;
  private reserveT = 0;
  bvz = 0;
  private nextAi = 0;
  private heatTick = 0;
  private pendingCard: number | null = null;
  messages: string[] = [];

  constructor(home: MTeamIn, away: MTeamIn, seed: number, opts?: { knockout?: boolean; dt?: number; agg?: [number, number]; neutral?: boolean }) {
    this.teams = [home, away];
    this.rng = new Rng(seed);
    // el día: hay días en los que un equipo está mejor o peor (las sorpresas existen)
    {
      const g = () => (this.rng.next() + this.rng.next() + this.rng.next() - 1.5) * 1.41;
      this.dayForm = [1 + g() * DAY_FORM, 1 + g() * DAY_FORM];
    }
    this.knockout = !!opts?.knockout;
    this.neutral = !!opts?.neutral;
    if (opts?.agg) this.agg = [...opts.agg];
    // un buen entrenador se nota un poco en todo el equipo
    for (const tm of [0, 1] as const) this.dayForm[tm] *= 1 + clamp(((this.teams[tm].coach ?? 65) - 65) * 0.0004, -0.012, 0.012);
    this.dt = opts?.dt ?? DT;
    this.tactic = [structuredClone(home.tactic), structuredClone(away.tactic)];
    for (const team of [0, 1] as const) {
      const T = this.teams[team];
      const tac = this.tactic[team];
      const byId = new Map(T.squad.map((p) => [p.id, p]));
      tac.slots.forEach((s, si) => {
        const info = s.pid !== null ? byId.get(s.pid) : undefined;
        if (!info) return;
        const p = this.addPlayer(team, info, true);
        p.slot = si;
        p.pos = slotPos(s);
        p.role = s.role;
        p.st.started = 1;
        p.st.pos = p.pos;
        this.onPitch[team].push(p.i);
      });
      for (const id of tac.bench) {
        const info = byId.get(id);
        if (!info) continue;
        const p = this.addPlayer(team, info, false);
        this.bench[team].push(p.i);
      }
    }
    // la duración del añadido se sabe al llegar al 45 y al 90
    this.addTime = [this.rng.int(1, 4) * 60, this.rng.int(2, 7) * 60, this.rng.int(0, 2) * 60, this.rng.int(1, 3) * 60];
    this.possTeam = this.rng.chance(0.5) ? 0 : 1;
    this.kickoffTeam = this.possTeam;
    this.placeForKickoff(this.possTeam);
    this.event('kickoff', -1, 'Empieza el partido');
  }

  /** Copia independiente del partido en este instante (para mirar adelante o repetir una jugada). */
  clone(): Match {
    const m = Object.create(Match.prototype) as Record<string, unknown>;
    const src = this as unknown as Record<string, unknown>;
    for (const k of Object.keys(src)) {
      const v = src[k];
      if (k === 'teams') m[k] = [{ ...this.teams[0] }, { ...this.teams[1] }];
      else if (k === 'rng') m[k] = Object.assign(Object.create(Rng.prototype), v);
      else if (k === 'P') m[k] = this.P.map((p) => ({ ...p, st: { ...p.st, heat: p.st.heat.slice() } }));
      else if (k === 'sepBuf') m[k] = [];
      else if (k === 'events' || k === 'xgFlow' || k === 'messages') m[k] = (v as unknown[]).slice();
      else m[k] = typeof v === 'object' && v !== null ? structuredClone(v) : v;
    }
    return m as unknown as Match;
  }

  private addPlayer(team: 0 | 1, info: MPlayerIn, on: boolean): RP {
    const p: RP = {
      i: this.P.length, ci: 0.5, cc: 0.5, gx: -1, gy: -1, ch: false, idle: true, team, info, a: info.attrs, x: PITCH_L / 2, y: PITCH_W / 2, vx: 0, vy: 0, tx: 0, ty: 0, fx: team === 0 ? 1 : -1, fy: 0,
      on, slot: -1, pos: info.positions[0] ?? 'CM', role: 'cm', energy: clamp(info.condition, 40, 100), stun: 0, run: 0, runX: 0, runY: 0,
      yellow: 0, sentOff: false, injured: false, usedSub: false, anim: null, animT: 0, st: newStats(), enterT: on ? 0 : -1, exitT: null,
      vmax: 7,
      checked: false,
      c: compress(info.attrs), mt: 1, mp: 1, mood: moodOf(info),
      vk: 5.2 + ((70 + (info.attrs.sprint_speed - 70) * 0.58) / 99) * 3.8,
      ak: 3 + ((70 + (info.attrs.acceleration - 70) * 0.7) / 99) * 4.5,
      ek: (1.55 - info.attrs.stamina / 100) * 1.15,
      rk: '', R: ROLE.cm!,
      sb: styleBonus(info.styles),
      air: (info.height - 183) * 1.4 + (info.attrs.heading - 70) * 0.8 + (info.attrs.jumping - 70) * 0.3 + (info.attrs.strength - 70) * 0.2,
    };
    this.P.push(p);
    this.tune(p);
    return p;
  }

  /* ---------------- geometría por equipo ---------------- */
  dir(team: 0 | 1): 1 | -1 {
    const firstHalfDir = team === 0 ? 1 : -1;
    return (this.half === 1 || this.half === 3 ? firstHalfDir : -firstHalfDir) as 1 | -1;
  }
  ax(team: 0 | 1, x: number) {
    return this.dir(team) > 0 ? x : PITCH_L - x;
  }
  ay(team: 0 | 1, y: number) {
    return this.dir(team) > 0 ? y : PITCH_W - y;
  }
  absX(team: 0 | 1, ax: number) {
    return this.dir(team) > 0 ? ax : PITCH_L - ax;
  }
  absY(team: 0 | 1, ay: number) {
    return this.dir(team) > 0 ? ay : PITCH_W - ay;
  }
  get instr(): [Instructions, Instructions] {
    return [this.tactic[0].instr, this.tactic[1].instr];
  }
  gk(team: 0 | 1): RP | null {
    for (const i of this.onPitch[team]) if (this.P[i]!.pos === 'GK') return this.P[i]!;
    return null;
  }
  minute(): string {
    return minuteLabel(this.t, this.half);
  }
  private event(kind: EvKind, team: 0 | 1 | -1, text: string, extra?: Partial<MatchEvent>) {
    this.events.push({ t: this.t, min: this.minute(), kind, team, text, score: [this.score[0], this.score[1]], ...extra });
  }
  /**
   * Multiplicadores del jugador en este momento (cansancio, lesión, campo propio, el día y el ánimo): `c.atributo * mt`
   * es lo que rinde en lo técnico y `* mp` en lo físico, que cae más. Se calculan una vez por paso.
   */
  private tune(p: RP) {
    const e = p.energy / 100;
    const k = (p.injured ? 0.8 : 1) * (p.team === 0 && !this.neutral ? HOME_BOOST : 1) * this.dayForm[p.team] * p.mood;
    p.mp = (0.72 + 0.28 * e) * k;
    p.mt = (0.9 + 0.1 * e) * k;
  }

  /** Alcance en el salto en cm (altura + salto + PlayStyles). */
  private reach(q: RP): number {
    return reachCm(q.info.height, (q.c.jumping * q.mp), q.sb.aerial);
  }
  /** Probabilidad de que «a» gane por arriba a «d». */
  private duel(a: RP, d: RP, defBias = 0): number {
    const dh = (a.c.heading * a.mt) + a.sb.header * 0.5 - ((d.c.heading * d.mt) * 0.6 + (d.c.def_awareness * d.mt) * 0.4);
    return aerialWinProb(this.reach(a) - this.reach(d), dh, (a.c.strength * a.mp) - (d.c.strength * d.mp), defBias);
  }
  private lastDuelMargin = 0;
  private celebrating = -1;
  private dayForm: [number, number] = [1, 1];

  /* ---------------- colocación ---------------- */
  private placeForKickoff(team: 0 | 1) {
    for (const tm of [0, 1] as const)
      for (const i of this.onPitch[tm]) {
        const p = this.P[i]!;
        const s = this.tactic[tm].slots[p.slot]!;
        const depth = Math.min(0.47, ROW_DEPTH[s.row]! * 1.5);
        const lat = COL_LAT[s.col]!;
        p.x = this.absX(tm, depth * PITCH_L);
        p.y = this.absY(tm, lat * PITCH_W);
        p.vx = p.vy = 0;
        p.fx = this.dir(tm);
        p.fy = 0;
      }
    const taker = this.onPitch[team].map((i) => this.P[i]!).filter((p) => p.pos !== 'GK').sort((a, b) => ROW_DEPTH[this.tactic[team].slots[b.slot]!.row]! - ROW_DEPTH[this.tactic[team].slots[a.slot]!.row]!)[0];
    this.bx = PITCH_L / 2;
    this.by = PITCH_W / 2;
    this.bz = 0;
    if (taker) {
      taker.x = PITCH_L / 2 - this.dir(team) * 0.5;
      taker.y = PITCH_W / 2;
    }
    this.dead = { kind: 'kickoff', team, x: PITCH_L / 2, y: PITCH_W / 2, t: 1.6, taker: taker?.i ?? this.onPitch[team][0]!, place: 99, wall: [] };
    this.ball = 'dead';
    this.owner = -1;
    this.reserve = -1;
    this.flight = null;
  }

  /** Posición táctica (absoluta) de un jugador según la fase del juego. */
  private shapeTarget(p: RP, attacking: boolean): [number, number] {
    const team = p.team;
    const tac = this.tactic[team];
    const I = tac.instr;
    const s = tac.slots[p.slot]!;
    const R = roleOf(p, s.role);
    const bax = this.ax(team, this.bx) / PITCH_L;
    const bay = this.ay(team, this.by) / PITCH_W;
    let depth = ROW_DEPTH[s.row]!;
    let lat = COL_LAT[s.col]!;
    if (s.row === 0) {
      // portero: sobre la línea que une el balón con el centro de su portería, más adelantado cuanto más lejos está el balón
      const sweeper = R.key === 'skgk' ? 1 : 0;
      const bxm = bax * PITCH_L, bym = (bay - 0.5) * PITCH_W;
      const db = hyp(bxm, bym) || 1;
      const out = db < 25 ? 0.6 + db * 0.09 : Math.min(attacking ? 17 + sweeper * 5 : 10 + sweeper * 4, 2.85 + (db - 25) * (attacking ? 0.24 : 0.15));
      const ang = clamp(bym / db, -0.82, 0.82);
      return [this.absX(team, Math.max(0.5, out * Math.sqrt(1 - ang * ang))), this.absY(team, PITCH_W / 2 + out * ang)];
    }
    const lineShift = (I.line - 50) / 100 * 0.16;
    if (attacking) {
      const ment = (I.mentality - 3) * 0.025;
      depth = depth + 0.1 + ment + R.b.up * 0.1 * (s.row <= 2 ? 1.2 : 0.6) - R.b.deep * 0.12 + lineShift * 0.5;
      depth += (bax - 0.45) * 0.45;
      const widthF = 0.8 + (I.width / 100) * 0.45;
      lat = 0.5 + (lat - 0.5) * widthF;
      if (s.col === 0 || s.col === 4) {
        const side = s.col === 0 ? -1 : 1;
        lat = 0.5 + side * (0.22 + 0.14 * R.b.wide - 0.13 * R.b.inside - (s.row >= 4 && bax > 0.6 ? 0.07 + clamp((bax - 0.6) * 0.5, 0, 0.1) : 0));
      }
      if (I.focus === 'left') lat -= 0.06;
      if (I.focus === 'right') lat += 0.06;
      lat += (bay - 0.5) * 0.15;
      // los delanteros no se quedan en fuera de juego (los que tiran desmarques sí la rozan)
      const off = this.offsideLine(team);
      const maxD = (off - (R.b.runs > 0.7 ? 1 : 2)) / PITCH_L;
      if (depth > maxD) depth = maxD;
      depth = clamp(depth, 0.08, 0.95);
    } else {
      const compact = I.compact / 100;
      // la línea defensiva se coloca según dónde está el balón (y la altura pedida)
      const bm = bax * PITCH_L;
      const lineM = clamp(bm * 0.6 + ((I.line - 50) / 50) * 7, 6.5, Math.max(6.5, bm - 3));
      const spread = 1.1 - compact * 0.3 + (I.press > 65 ? 0.15 : 0);
      const REL = [0, 0, 6, 12, 15, 21];
      let dM = lineM + REL[s.row]! * spread;
      // los de arriba no bajan tanto si no defienden (enganche, cazagoles)
      if (s.row >= 4) dM += (1 - R.b.back) * 9;
      // un carrilero o lateral defensivo cierra; los de banda ofensivos se quedan algo más arriba
      if (s.row === 2 && (s.col === 0 || s.col === 4)) dM = lineM + (1 - R.b.back) * 6;
      depth = dM / PITCH_L;
      lat = 0.5 + (lat - 0.5) * (0.82 - compact * 0.22) + (bay - 0.5) * (0.3 + compact * 0.1);
      depth = clamp(depth, 0.05, 0.85);
    }
    return [this.absX(team, depth * PITCH_L), this.absY(team, clamp(lat, 0.03, 0.97) * PITCH_W)];
  }

  /** Profundidad (en metros, coordenadas de ataque de `team`) del penúltimo defensor rival. */
  private offCache: [number, number] = [-1, -1];
  private offCacheT = -1;
  offsideLine(team: 0 | 1): number {
    if (this.offCacheT === this.t && this.offCache[team] >= 0) return this.offCache[team];
    if (this.offCacheT !== this.t) {
      this.offCacheT = this.t;
      this.offCache = [-1, -1];
    }
    const v = this.offsideLineRaw(team);
    this.offCache[team] = v;
    return v;
  }
  private offsideLineRaw(team: 0 | 1): number {
    const opp = (1 - team) as 0 | 1;
    let a = 0, b = 0;
    for (const i of this.onPitch[opp]) {
      const d = this.ax(team, this.P[i]!.x);
      if (d > a) {
        b = a;
        a = d;
      } else if (d > b) b = d;
    }
    return Math.max(b, PITCH_L / 2, this.ax(team, this.bx));
  }

  /* ---------------- bucle principal ---------------- */
  /** Pasos simulados (sirve para retomar un partido a medias exactamente igual). */
  stepN = 0;
  step(): void {
    if (this.finished) return;
    const dt = this.dt;
    this.t += dt;
    this.stepN++;
    // estadísticas de posesión
    if (this.ball === 'owned' && this.owner >= 0) this.stats[this.P[this.owner]!.team].poss += dt;
    else if (this.ball === 'flight' && this.flight && this.flight.kind !== 'shot') this.stats[this.P[this.flight.from]!.team].poss += dt;

    if (this.ball === 'dead') this.updateDead(dt);
    else if (this.ball === 'flight') this.updateFlight(dt);
    else if (this.ball === 'loose') this.updateLoose(dt);
    else this.updateOwned(dt);

    this.movePlayers(dt);
    this.updateDanger();
    this.heatTick += dt;
    if (this.heatTick >= 1) {
      this.heatTick = 0;
      this.sampleHeat();
    }
    if (this.t >= this.nextAi) {
      this.nextAi = this.t + 60;
      for (const tm of [0, 1] as const) if (this.teams[tm].ai) this.aiManage(tm);
      if (Math.floor(this.t / 60) % 5 === 0) this.xgFlow.push([Math.round(this.t / 60), this.stats[0].xg, this.stats[1].xg]);
    }
    this.checkClock();
  }

  private checkClock() {
    const end = this.half === 1 ? HALF_SECONDS + this.addTime[0]! : this.half === 2 ? 2 * HALF_SECONDS + this.addTime[1]! : this.half === 3 ? 105 * 60 + this.addTime[2]! : 120 * 60 + this.addTime[3]!;
    // no se pita el final con el balón en el área ni en pleno ataque
    if (this.t < end) return;
    if (this.danger > 0.75 && this.t < end + 25) return;
    if (this.half === 1) {
      this.event('half', -1, `Descanso: ${this.teams[0].short} ${this.score[0]}-${this.score[1]} ${this.teams[1].short}`);
      this.half = 2;
      this.t = HALF_SECONDS;
      for (const i of [...this.onPitch[0], ...this.onPitch[1]]) this.P[i]!.energy = Math.min(100, this.P[i]!.energy + 6);
      this.placeForKickoff((1 - this.firstKick()) as 0 | 1);
    } else if (this.half === 2 && this.knockout && this.tied()) {
      this.event('half', -1, 'Final de los 90 minutos: prórroga');
      this.half = 3;
      this.t = 90 * 60;
      this.subsLeft = [this.subsLeft[0] + 1, this.subsLeft[1] + 1];
      this.placeForKickoff(this.firstKick());
    } else if (this.half === 3) {
      this.half = 4;
      this.t = 105 * 60;
      this.placeForKickoff((1 - this.firstKick()) as 0 | 1);
    } else {
      if (this.knockout && this.tied()) this.shootout();
      this.finish();
    }
  }
  private tied() {
    return this.score[0] + this.agg[0] === this.score[1] + this.agg[1];
  }
  private firstKick(): 0 | 1 {
    return this.kickoffTeam;
  }
  private kickoffTeam: 0 | 1 = 0;

  private finish() {
    this.finished = true;
    for (const p of this.P) {
      if (p.on) {
        p.st.minutes = Math.round((Math.min(this.t, 120 * 60) - p.enterT) / 60);
      } else if (p.exitT !== null) p.st.minutes = Math.round((p.exitT - p.enterT) / 60);
      p.st.minutes = clamp(p.st.minutes, 0, 120);
    }
    this.computeRatings();
    this.xgFlow.push([Math.round(this.t / 60), this.stats[0].xg, this.stats[1].xg]);
    const pen = this.pens ? ` (${this.pens[0]}-${this.pens[1]} en penaltis)` : '';
    this.event('full', -1, `Final: ${this.teams[0].short} ${this.score[0]}-${this.score[1]} ${this.teams[1].short}${pen}`);
  }

  private shootout() {
    const takers = [0, 1].map((tm) => this.onPitch[tm as 0 | 1].map((i) => this.P[i]!).filter((p) => !p.sentOff).sort((a, b) => b.a.penalties - a.a.penalties)) as [RP[], RP[]];
    const s: [number, number] = [0, 0];
    const conv = (p: RP, gk: RP | null) => clamp(0.75 + (p.a.penalties - 75) / 220 + (p.a.composure - 75) / 400 - ((gk?.a.gk_reflexes ?? 70) - 75) / 300, 0.55, 0.92);
    for (let k = 0; k < 30; k++) {
      for (const tm of [0, 1] as const) {
        const list = takers[tm];
        const p = list[k % list.length]!;
        if (this.rng.chance(conv(p, this.gk((1 - tm) as 0 | 1)))) s[tm]++;
      }
      if (k >= 4 && s[0] !== s[1]) break;
      if (k < 4) {
        const left = 4 - k;
        if (s[0] > s[1] + left || s[1] > s[0] + left) break;
      }
    }
    if (s[0] === s[1]) s[this.rng.chance(0.5) ? 0 : 1]++;
    this.pens = s;
    this.event('info', -1, `Tanda de penaltis: ${s[0]}-${s[1]}`);
  }

  /* ---------------- balón en juego: poseedor ---------------- */
  /** Balón para p. Si no lo tiene al lado, el balón va hacia él y él hacia el balón (nadie se teletransporta). */
  private giveBall(p: RP, now = false) {
    if (!now) {
      const dx = p.x - this.bx, dy = p.y - this.by, d = hyp(dx, dy);
      if (d > 1.7 && p.on) {
        this.ball = 'loose';
        this.owner = -1;
        this.flight = null;
        this.reserve = p.i;
        this.reserveT = 3.2;
        const v = clamp(d * 0.75, 1.5, 9);
        this.bvx = (dx / d) * v;
        this.bvy = (dy / d) * v;
        this.bvz = 0;
        return;
      }
    }
    this.reserve = -1;
    this.ball = 'owned';
    if (this.owner !== p.i && (this.owner < 0 || this.P[this.owner]!.team !== p.team)) {
      if (this.possTeam !== p.team) {
        this.possTeam = p.team;
        this.possSince = this.t;
        this.lastPasser = -1;
        this.lastPasser2 = -1;
      }
    }
    this.owner = p.i;
    p.checked = false;
    this.lastTouch = p.i;
    this.lastTeam = p.team;
    this.flight = null;
    const I = this.tactic[p.team].instr;
    this.decideIn = (0.75 + this.rng.next() * 1.25) * (1.25 - I.tempo / 200) * (p.pos === 'GK' ? 2.5 : 1);
  }

  private updateOwned(dt: number) {
    const p = this.P[this.owner]!;
    const gkHands = p.pos === 'GK' && this.ax(p.team, p.x) < 17;
    {
      // el balón va al pie con su propia velocidad (no se pega de golpe)
      const ex = p.x + p.fx * (gkHands ? 0.3 : 0.55) - this.bx, ey = p.y + p.fy * (gkHands ? 0.3 : 0.55) - this.by;
      const d = hyp(ex, ey);
      const m = d > 0 ? Math.min(1, ((p.vmax + 6) * dt) / d) : 1;
      this.bx += ex * m;
      this.by += ey * m;
      const z = gkHands ? 1.05 : 0;
      this.bz += (z - this.bz) * 0.6;
    }
    // presión: el rival más cercano puede entrar
    const opp = (1 - p.team) as 0 | 1;
    let near: RP | null = null, nd = 99;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (q.stun > 0 || q.pos === 'GK') continue;
      const d = hyp(q.x - p.x, q.y - p.y);
      if (d < nd) {
        nd = d;
        near = q;
      }
    }
    if (near && nd < 1.6 && !gkHands) {
      const I = this.tactic[opp].instr;
      const rate = 0.22 + I.press / 100 * 0.22 + (I.tackling === 'duro' ? 0.12 : I.tackling === 'suave' ? -0.07 : 0);
      if (this.rng.chance(rate * dt)) {
        this.tackle(near, p);
        return;
      }
    }
    this.decideIn -= dt;
    const pressure = near ? clamp((5 - nd) / 4, 0, 1) : 0;
    if (pressure > 0.6) this.decideIn -= dt * 0.8;
    if (this.decideIn <= 0) this.decide(p, pressure);
  }

  private tackle(d: RP, c: RP) {
    const I = this.tactic[d.team].instr;
    d.st.tackles++;
    this.stats[d.team].tackles++;
    const tk = ((d.c.standing_tackle * d.mt) * 0.45 + (d.c.def_awareness * d.mt) * 0.3 + (d.c.sliding_tackle * d.mt) * 0.1 + (d.c.strength * d.mp) * 0.15);
    const dr = ((c.c.dribbling * c.mt) * 0.4 + (c.c.ball_control * c.mt) * 0.25 + (c.c.agility * c.mp) * 0.15 + (c.c.balance * c.mp) * 0.1 + (c.c.strength * c.mp) * 0.1);
    const hard = I.tackling === 'duro' ? 1 : I.tackling === 'suave' ? -1 : 0;
    let cover = 0;
    for (const i of this.onPitch[d.team]) {
      const q = this.P[i]!;
      if (q.i !== d.i && q.pos !== 'GK' && hyp(q.x - c.x, q.y - c.y) < 4.5) cover++;
    }
    const pWin = clamp(0.56 + (tk - dr) / 100 * 0.55 + hard * 0.04 + Math.min(2, cover) * 0.07, 0.15, 0.88);
    const won = this.rng.chance(pWin);
    const aggr = d.a.aggression / 100;
    const ax = this.ax(d.team, d.x);
    let pFoul = (won ? 0.15 : 0.44) * (0.6 + aggr * 0.8) * (hard > 0 ? 1.45 : hard < 0 ? 0.6 : 1);
    if (d.yellow > 0) pFoul *= 0.7;
    {
      const cax = this.ax(c.team, c.x), cay = this.ay(c.team, c.y);
      if (cax > PITCH_L - 16.5 && Math.abs(cay - PITCH_W / 2) < 20.16) pFoul *= 0.75;
    }
    d.anim = this.rng.chance(0.35) ? 'slide' : 'kick';
    d.animT = 0.6;
    if (this.rng.chance(pFoul)) {
      this.foul(d, c, hard);
      return;
    }
    if (won) {
      d.st.tackles_ok++;
      c.st.dribbles++;
      this.addRating(d, 0.11);
      this.addRating(c, -0.05);
      if (this.rng.chance(0.62)) this.giveBall(d);
      else this.looseBall(c.x, c.y, d.fx * 3 + (this.rng.next() - 0.5) * 6, d.fy * 3 + (this.rng.next() - 0.5) * 6);
      c.stun = 0.5;
    } else {
      c.st.dribbles++;
      c.st.dribbles_ok++;
      this.addRating(c, 0.08);
      this.addRating(d, -0.04);
      d.stun = 1.1 + (1 - (d.c.reactions * d.mt) / 100) * 0.8;
      d.anim = 'fall';
      d.animT = 0.8;
      // el que regatea sale con ventaja hacia delante
      const dir = this.dir(c.team);
      c.vx = dir * c.vmax * 0.9;
      c.fx = dir;
      this.decideIn = Math.max(this.decideIn, 0.4);
    }
    void ax;
  }

  private foul(d: RP, c: RP, hard: number) {
    d.st.fouls++;
    c.st.fouled++;
    this.stats[d.team].fouls++;
    this.addRating(d, -0.08);
    const atk = c.team;
    const ax = this.ax(atk, c.x), ay = this.ay(atk, c.y);
    const inBox = ax > PITCH_L - 16.5 && Math.abs(ay - PITCH_W / 2) < 20.16;
    // tarjeta
    let pY = 0.16 * (0.7 + d.a.aggression / 160) * (hard > 0 ? 1.45 : hard < 0 ? 0.7 : 1) * (d.yellow > 0 ? 0.55 : 1);
    const lastMan = ax > 70 && this.defendersBehind(atk, ax) <= 1;
    if (lastMan) pY += 0.35;
    if (inBox) pY += 0.1;
    const pR = (lastMan && inBox ? 0.02 : lastMan ? 0.03 : 0.001) * (hard > 0 ? 1.5 : 1);
    if (this.rng.chance(pR)) this.card(d, 'red');
    else if (this.rng.chance(pY)) this.card(d, 'yellow');
    if (this.rng.chance(0.004 * (hard > 0 ? 2 : 1))) this.injure(c);
    if (inBox) {
      this.event('penalty', atk, `¡Penalti! Falta de ${d.info.short} sobre ${c.info.short}`, { pid: c.info.id, pid2: d.info.id, x: c.x, y: c.y });
      this.setDead('penalty', atk, this.absX(atk, PITCH_L - 11), PITCH_W / 2, 9);
    } else {
      this.event('foul', d.team, `Falta de ${d.info.short} sobre ${c.info.short}`, { pid: d.info.id, pid2: c.info.id, x: c.x, y: c.y });
      this.setDead('freekick', atk, c.x, c.y, ax > 70 ? 8 : 3.5);
    }
    c.anim = 'fall';
    c.animT = 1.2;
  }

  private defendersBehind(atk: 0 | 1, ax: number): number {
    let n = 0;
    for (const i of this.onPitch[(1 - atk) as 0 | 1]) if (this.ax(atk, this.P[i]!.x) > ax) n++;
    return n;
  }

  private card(p: RP, kind: 'yellow' | 'red') {
    if (kind === 'yellow') {
      p.yellow++;
      p.st.yellow++;
      this.stats[p.team].yellow++;
      this.addRating(p, -0.25);
      if (p.yellow >= 2) {
        this.event('yellow', p.team, `Segunda amarilla a ${p.info.short}`, { pid: p.info.id });
        this.sendOff(p);
        return;
      }
      this.event('yellow', p.team, `Amarilla para ${p.info.short}`, { pid: p.info.id });
    } else {
      this.event('red', p.team, `¡Roja directa a ${p.info.short}!`, { pid: p.info.id });
      this.sendOff(p);
    }
  }
  private sendOff(p: RP) {
    p.st.red = 1;
    p.sentOff = true;
    this.stats[p.team].red++;
    this.addRating(p, -1.2);
    this.removeFromPitch(p);
    // si era el portero, otro se pone de portero (la IA hará el cambio si puede)
    const subGk = p.pos === 'GK' && this.subsLeft[p.team] > 0 ? this.bench[p.team].map((i) => this.P[i]!).find((q) => q.info.positions[0] === 'GK' && !q.usedSub) : undefined;
    if (p.pos === 'GK') {
      const field = this.onPitch[p.team].map((i) => this.P[i]!);
      const alt = subGk ? field.sort((a, b) => a.info.ovr - b.info.ovr + (ROW_DEPTH[this.tactic[p.team].slots[b.slot]!.row]! - ROW_DEPTH[this.tactic[p.team].slots[a.slot]!.row]!) * 8)[0] : field.sort((a, b) => b.a.gk_diving - a.a.gk_diving)[0];
      if (alt) {
        const s = this.tactic[p.team].slots;
        const old = alt.slot;
        alt.slot = p.slot;
        alt.pos = 'GK';
        alt.role = s[p.slot]!.role;
        s[p.slot]!.pid = alt.info.id;
        s[old]!.pid = null;
        // si queda un portero en el banquillo, entra él y el jugador de campo se sacrifica
        if (subGk) this.apply({ team: p.team, sub: { out: alt.info.id, in: subGk.info.id } });
      }
    }
    this.reshape(p.team);
  }
  private removeFromPitch(p: RP) {
    p.on = false;
    p.exitT = this.t;
    if (this.owner === p.i) this.looseBall(p.x, p.y, 0, 0);
    this.onPitch[p.team] = this.onPitch[p.team].filter((i) => i !== p.i);
    this.tactic[p.team].slots[p.slot]!.pid = null;
  }
  /** Con uno menos, el hueco vacío se tapa moviendo a alguien de delante. */
  private reshape(team: 0 | 1) {
    const slots = this.tactic[team].slots;
    const empty = slots.map((s, i) => (s.pid === null ? i : -1)).filter((i) => i >= 0 && slots[i]!.row > 0 && slots[i]!.row <= 2);
    for (const e of empty) {
      const donors = this.onPitch[team].map((i) => this.P[i]!).filter((p) => slots[p.slot]!.row >= 4);
      const d = donors[0];
      if (!d) break;
      const old = d.slot;
      slots[e]!.pid = d.info.id;
      slots[old]!.pid = null;
      d.slot = e;
      d.pos = slotPos(slots[e]!);
      d.role = slots[e]!.role;
    }
  }

  private injure(p: RP) {
    if (p.injured) return;
    p.injured = true;
    p.st.injured = 1;
    this.event('injury', p.team, `${p.info.short} se ha lesionado`, { pid: p.info.id });
  }

  /* ---------------- decisiones ---------------- */
  private decide(p: RP, pressure: number) {
    const team = p.team;
    const I = this.tactic[team].instr;
    const R = roleOf(p, p.role);
    const ax = this.ax(team, p.x), ay = this.ay(team, p.y);
    const here = threat(ax, ay);
    // si se pierde aquí, el rival ataca desde la posición simétrica
    const loss = 0.006 + threat(PITCH_L - ax, PITCH_W - ay) * 0.6;
    const noise = (1.15 - ((p.c.vision * p.mt) * 0.5 + (p.c.composure * p.mt) * 0.3 + (p.c.reactions * p.mt) * 0.2) / 100) * 0.006;
    let best = { v: -1, kind: 'hold' as string, target: -1, tx: 0, ty: 0 };
    const consider = (v: number, kind: string, target = -1, tx = 0, ty = 0) => {
      v += (this.rng.next() - 0.5) * noise * 2;
      if (v > best.v) best = { v, kind, target, tx, ty };
    };
    if (p.pos === 'GK') {
      this.gkDistribute(p);
      return;
    }
    const opp = (1 - team) as 0 | 1;
    // cerca del área el rival cierra espacios: a veces roba o desvía antes de que se pueda jugar
    if (ax > 66) {
      p.checked = true;
      const defs = this.closestN(opp, p.x, p.y, 2, true);
      const dq0 = defs.reduce((sum, d) => sum + ((d.c.def_awareness * d.mt) + (d.c.interceptions * d.mt) + (d.c.standing_tackle * d.mt)) / 3, 0) / Math.max(1, defs.length);
      const near = defs.length ? hyp(defs[0]!.x - p.x, defs[0]!.y - p.y) : 20;
      const aq = ((p.c.dribbling * p.mt) + (p.c.ball_control * p.mt) + (p.c.composure * p.mt) + (p.c.vision * p.mt)) / 4;
      const zone = clamp((ax - 66) / 26, 0, 1.25);
      // (y a quien está haciendo daño lo vigilan cada vez más)
      // al delantero centro lo vigilan los dos centrales: le cuesta más girarse y rematar
      const central = ax > PITCH_L - 20 && Math.abs(ay - PITCH_W / 2) < 13;
      const marked = (p.pos === 'ST' || p.pos === 'CF' ? MARK_ST : p.pos === 'CAM' ? MARK_ST * 0.92 : /^[LR][WM]$/.test(p.pos) ? MARK_OTHER * 0.84 : MARK_OTHER) * (central ? 1.15 : 1) * (1 + STAR_MARK * Math.min(2.2, p.st.xg));
      const pD = DEF_PRESSURE * marked * (0.45 + zone) * clamp(1 + (dq0 - aq) / 90, 0.6, 1.5) * (near < 4 ? 1.25 : near > 10 ? 0.6 : 1);
      if (defs.length && this.rng.chance(pD)) {
        const d = defs[0]!;
        const u = this.rng.next();
        // si el que la roba no está encima, se ve como un mal pase
        if (hyp(d.x - p.x, d.y - p.y) > 2.2) { p.anim = 'kick'; p.animT = 0.5; }
        if (u < 0.5) {
          this.count(d, 'interceptions', 0.03);
          this.addRating(d, 0.03);
          this.giveBall(d);
        } else if (u < 0.75) {
          d.st.tackles++;
          d.st.tackles_ok++;
          this.stats[d.team].tackles++;
          this.addRating(d, 0.08);
          d.anim = 'slide';
          d.animT = 0.6;
          this.looseBall(p.x, p.y, this.dir(opp) * (4 + this.rng.next() * 6), (this.rng.next() - 0.5) * 8);
        } else {
          this.addRating(d, 0.02);
          if (ax > 84 && this.rng.chance(0.2)) this.deflectOut(d, team);
          else if (hyp(d.x - this.bx, d.y - this.by) > 3) this.giveBall(d);
          else this.clear(d);
        }
        this.addRating(p, -0.03);
        return;
      }
    }
    // ¿cuánto aguanta el balón si conduce? (rivales cerca y por delante)
    const dq = ((p.c.dribbling * p.mt) * 0.55 + (p.c.ball_control * p.mt) * 0.15 + (p.c.agility * p.mp) * 0.15 + (p.c.strength * p.mp) * 0.15) / 100;
    const dir = this.dir(team);
    let keep = 1;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      const dx = (q.x - p.x) * dir;
      const d = hyp(q.x - p.x, q.y - p.y);
      if (d > 7 || dx < -2) continue;
      keep *= 1 - (0.34 * (1 - d / 7)) * (1.15 - dq * 0.45);
    }
    // tiro
    const dGoal = hyp(PITCH_L - ax, ay - PITCH_W / 2);
    if (dGoal < 35 && ax > PITCH_L / 2) {
      const xg = this.shotXg(p, ax, ay);
      const sk = dGoal > 20 ? (p.c.long_shots * p.mt) : (p.c.finishing * p.mt);
      // lo que el jugador «ve» (sin la calibración del motor): por eso también se tira de lejos
      const pGoal = (xg / XG_SCALE) * 0.9 * clamp(1 + (sk - 70) / 100 * 1.5, 0.5, 1.6);
      const longF = dGoal > 20 ? 0.75 + (I.longShots / 100) * 0.5 : 1;
      // quien ya ha tirado mucho tiende a buscar a un compañero (reparte los tiros como en la realidad)
      const tendency = MOVE.shoot * (0.72 + R.b.shoot * 0.45) / (1 + SHARE * Math.max(0, p.st.shots - 1.5));
      consider(pGoal * tendency * longF * 0.97 + (dGoal < 16 ? 0.004 : dGoal < 29 && p.pos !== 'ST' ? 0.009 * (0.6 + I.longShots / 125) : 0), 'shoot');
    }
    // pases
    const offLine = this.offsideLine(team);
    const style = I.passing / 100;
    for (const j of this.onPitch[team]) {
      if (j === p.i) continue;
      const q = this.P[j]!;
      if (q.injured && this.rng.chance(0.7)) continue;
      let rx = q.x + q.vx * 0.6, ry = q.y + q.vy * 0.6;
      let through = false;
      if (q.run > 0) {
        rx = q.runX;
        ry = q.runY;
        through = true;
      }
      rx = clamp(rx, 1, PITCH_L - 1);
      ry = clamp(ry, 1, PITCH_W - 1);
      const rax = this.ax(team, rx), ray = this.ay(team, ry);
      const L = hyp(rx - p.x, ry - p.y);
      if (L < 4 || L > 65) continue;
      const qax = this.ax(team, q.x);
      if (qax > offLine + 0.5 && qax > PITCH_L / 2 && qax > ax) continue;
      const long = L > 30;
      const ps = this.passProb(p, q, rx, ry, through ? 'through' : long ? 'long' : 'pass', pressure).ps;
      // el que recibe con espacio vale más (puede girarse)
      const space = clamp(this.nearestOpp(opp, rx, ry) / 6, 0.4, 1.15);
      let v = ps * threat(rax, ray) * (0.85 + space * 0.2) - (1 - ps) * loss;
      const fwd = (rax - ax) / 40;
      v += (style - 0.5) * 0.004 * fwd - (1 - style) * (L > 28 ? 0.003 : 0);
      if (through) v += R.b.through * 0.002;
      if (I.focus !== 'mix' && rax > 40) {
        const side = ray < PITCH_W * 0.33 ? 'left' : ray > PITCH_W * 0.67 ? 'right' : 'center';
        if (side === I.focus) v += 0.002;
      }
      if (I.counter && this.t - this.possSince < 7 && fwd > 0.3) v += 0.003;
      if (q.pos === 'GK') v -= 0.004 * (1 - pressure);
      consider(v, through ? 'through' : long ? 'long' : 'pass', j, rx, ry);
    }
    // centro
    if (Math.abs(ay - PITCH_W / 2) > 14 && ax > PITCH_L - 32) {
      // cuántos rematadores hay y, sobre todo, si hay alguno que gane por arriba a quien le marca
      let inBox = 0, bestAir = 0;
      for (const j of this.onPitch[team]) {
        const q = this.P[j]!;
        if (q.i === p.i) continue;
        if (this.ax(team, q.x) > PITCH_L - 19 && Math.abs(this.ay(team, q.y) - PITCH_W / 2) < 15) {
          inBox++;
          let mk: RP | null = null, md = 99;
          for (const k of this.onPitch[opp]) {
            const o = this.P[k]!;
            if (o.pos === 'GK') continue;
            const dd = hyp(o.x - q.x, o.y - q.y);
            if (dd < md) { md = dd; mk = o; }
          }
          const pw = mk && md < 6 ? this.duel(q, mk) : 0.85;
          const hq = ((q.c.heading * q.mt) + q.sb.header) / 100;
          bestAir = Math.max(bestAir, pw * (0.5 + hq * 0.7));
        }
      }
      const cq = ((p.c.crossing * p.mt) + p.sb.cross) / 100;
      const pWin = clamp(0.05 + inBox * 0.04 + bestAir * 0.55, 0, 0.7) * (0.6 + cq * 0.6);
      const v = pWin * 0.11 * (0.7 + I.crosses / 100 * 0.6) * (0.8 + R.b.cross * 0.4) + 0.006 - (1 - pWin) * loss * 0.4 + Math.max(0, bestAir - 0.35) * 0.11 * (0.4 + I.crosses / 80);
      consider(v, 'cross');
    }
    // conducir
    const ahead = Math.min(PITCH_L - 1, ax + 4);
    const k15 = keep * Math.sqrt(keep);
    const carryV = k15 * threat(ahead, ay + (PITCH_W / 2 - ay) * (ax > PITCH_L - 32 ? 0.25 : 0.08)) * 0.9 - (1 - k15) * loss + (R.b.dribble - 0.5) * 0.0015 + (I.dribble - 50) / 100 * 0.0015;
    consider(carryV, 'carry');
    // despeje bajo presión en área propia
    if (ax < 20 && pressure > 0.5) consider(here + 0.01 * pressure - loss * 0.2, 'clear');

    switch (best.kind) {
      case 'shoot': return this.shoot(p);
      case 'pass':
      case 'long':
      case 'through': return this.pass(p, this.P[best.target]!, best.kind as 'pass' | 'long' | 'through', best.tx, best.ty);
      case 'cross': return this.cross(p, 'cross');
      case 'clear': return this.clear(p);
      default: {
        // seguir conduciendo
        this.decideIn = 0.4 + this.rng.next() * 0.5;
        this.carryDir(p);
      }
    }
  }

  private spaceAhead(p: RP): number {
    const opp = (1 - p.team) as 0 | 1;
    const dir = this.dir(p.team);
    let minD = 20;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      const dx = (q.x - p.x) * dir;
      if (dx < -1) continue;
      const d = hyp(q.x - p.x, (q.y - p.y) * 1.3);
      if (d < minD) minD = d;
    }
    return clamp(minD / 14, 0, 1);
  }
  private carryDir(p: RP) {
    const dir = this.dir(p.team);
    const opp = (1 - p.team) as 0 | 1;
    let dx = dir, dy = (PITCH_W / 2 - p.y) * 0.012;
    const R = roleOf(p, p.role);
    const pax = this.ax(p.team, p.x);
    if (R.b.inside > 0.5) dy += (PITCH_W / 2 - p.y) * 0.02;
    if (R.b.wide > 0.8 && pax < PITCH_L - 22) dy -= (PITCH_W / 2 - p.y) * 0.02;
    // cerca del área, se va hacia dentro (diagonal al área)
    if (pax > PITCH_L - 32) dy += (PITCH_W / 2 - p.y) * (0.035 + R.b.inside * 0.03 - R.b.cross * 0.015);
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      const ex = p.x - q.x, ey = p.y - q.y;
      const d2 = ex * ex + ey * ey;
      if (d2 > 64) continue;
      const w = 2.2 / (d2 + 1);
      dx += ex * w * 0.4;
      dy += ey * w;
    }
    const n = hyp(dx, dy) || 1;
    p.fx = dx / n;
    p.fy = dy / n;
    p.tx = clamp(p.x + p.fx * 8, 1, PITCH_L - 1);
    p.ty = clamp(p.y + p.fy * 8, 1, PITCH_W - 1);
  }


  /** Probabilidad de que un pase llegue: carril, carrera por el balón contra el rival más cercano y control. */
  passProb(p: RP, q: RP, rx: number, ry: number, kind: 'pass' | 'long' | 'through', pressure = 0): { ps: number; rival: RP | null; win: number } {
    const opp = (1 - p.team) as 0 | 1;
    const L = hyp(rx - p.x, ry - p.y);
    const long = kind === 'long' || L > 30;
    const skill = long ? (p.c.long_passing * p.mt) * 0.7 + (p.c.vision * p.mt) * 0.3 : (p.c.short_passing * p.mt) * 0.75 + (p.c.vision * p.mt) * 0.25;
    const ctrl = (q.c.ball_control * q.mt) / 100;
    const speed = long ? 19 + L * 0.06 : 12.5 + L * 0.2;
    const ft = L / speed;
    const tr = Math.max(0, hyp(q.x - rx, q.y - ry) - 0.6) / (q.vmax * 0.92);
    const arrive = Math.max(ft, tr);
    let rival: RP | null = null, best = 99;
    for (const i of this.onPitch[opp]) {
      const o = this.P[i]!;
      if (o.stun > 0.3) continue;
      const reach = o.pos === 'GK' ? 1.8 : 1 + (o.c.interceptions * o.mt) / 120;
      const to = Math.max(0, hyp(o.x - rx, o.y - ry) - reach) / (o.vmax * 0.92) + 0.25 - ((o.c.reactions * o.mt) - 60) / 400;
      if (to < best) {
        best = to;
        rival = o;
      }
    }
    // carrera: si el rival llega antes al punto, se la lleva
    const margin = best - arrive;
    const win = 1 / (1 + Math.exp(margin / 0.28));
    const lane = this.laneThreat(opp, p.x, p.y, rx, ry);
    let ps = 1.0 - L * 0.0035 * (1.25 - skill / 200) - lane * 0.45 - pressure * 0.05 - (1 - ctrl) * 0.04;
    if (kind === 'through') ps -= (1 - (p.c.vision * p.mt) / 100) * 0.1;
    if (long) ps -= 0.04;
    // cerca del área rival todo está más defendido
    const rax = this.ax(p.team, rx);
    if (rax > 72) ps -= ((rax - 72) / 33) * 0.22;
    ps = clamp(ps * (1 - win * 0.9), 0.05, 0.97);
    return { ps, rival, win };
  }

  private laneThreat(opp: 0 | 1, x1: number, y1: number, x2: number, y2: number): number {
    const dx = x2 - x1, dy = y2 - y1;
    const L2 = dx * dx + dy * dy || 1;
    let t = 0;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      const u = ((q.x - x1) * dx + (q.y - y1) * dy) / L2;
      if (u < 0.05 || u > 1.05) continue;
      const px = x1 + u * dx, py = y1 + u * dy;
      const d = hyp(q.x - px, q.y - py);
      const reach = 1.4 + u * Math.sqrt(L2) * 0.07 + (q.c.interceptions * q.mt) / 100 * 0.8;
      if (d < reach) t = Math.max(t, (reach - d) / reach);
    }
    return t;
  }
  private nearestOpp(opp: 0 | 1, x: number, y: number): number {
    let m = 99;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      const d = hyp(q.x - x, q.y - y);
      if (d < m) m = d;
    }
    return m;
  }
  private bestInterceptor(opp: 0 | 1, x1: number, y1: number, x2: number, y2: number): { p: RP; u: number } | null {
    const dx = x2 - x1, dy = y2 - y1;
    const L2 = dx * dx + dy * dy || 1;
    let best: RP | null = null, bu = 1, bd = 99;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      let u = ((q.x - x1) * dx + (q.y - y1) * dy) / L2;
      u = clamp(u, 0.15, 1);
      const px = x1 + u * dx, py = y1 + u * dy;
      const d = hyp(q.x - px, q.y - py) - (q.c.interceptions * q.mt) / 100;
      if (d < bd) {
        bd = d;
        best = q;
        bu = u;
      }
    }
    return best ? { p: best, u: bu } : null;
  }

  private shotXg(p: RP, ax: number, ay: number, header = false): number {
    let xg = baseXg(ax, ay, header);
    // defensores en el cono de tiro
    const opp = (1 - p.team) as 0 | 1;
    let block = 0;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (q.pos === 'GK') continue;
      const qax = this.ax(p.team, q.x), qay = this.ay(p.team, q.y);
      if (qax <= ax) continue;
      const u = (qax - ax) / (PITCH_L - ax);
      const lineY = ay + (PITCH_W / 2 - ay) * u;
      if (Math.abs(qay - lineY) < 1.2 + 2.5 * u) block++;
    }
    xg *= Math.pow(0.8, Math.min(4, block));
    const opp1 = this.nearestOpp(opp, p.x, p.y);
    if (opp1 < 2) xg *= 0.78;
    return xg;
  }

  private shoot(p: RP, header = false, volley = false) {
    const team = p.team;
    const ax = this.ax(team, p.x), ay = this.ay(team, p.y);
    const xg = this.shotXg(p, ax, ay, header);
    const dGoal = hyp(PITCH_L - ax, ay - PITCH_W / 2);
    const skill = header
      ? (p.c.heading * p.mt) * 0.7 + (p.c.jumping * p.mp) * 0.1 + (p.c.strength * p.mp) * 0.2 + p.sb.header + clamp(this.lastDuelMargin, -10, 25) * 0.15
      : dGoal > 20
        ? (p.c.long_shots * p.mt) * 0.6 + (p.c.shot_power * p.mt) * 0.3 + (p.c.curve * p.mt) * 0.1
        : volley ? (p.c.volleys * p.mt) * 0.5 + (p.c.finishing * p.mt) * 0.5 : (p.c.finishing * p.mt) * 0.75 + (p.c.composure * p.mt) * 0.25;
    this.lastDuelMargin = 0;
    const gk = this.gk((1 - team) as 0 | 1);
    const gkq = gk ? (gk.a.gk_diving + gk.a.gk_reflexes + gk.a.gk_positioning + gk.a.gk_handling) / 4 : 30;
    const foot = p.info.weak_foot < 3 && this.rng.chance(0.25) ? 0.88 : 1;
    const mult = clamp(1 + (skill - 72) / 100 * 0.75 - (gkq - 72) / 100 * 0.7, 0.55, 1.45) * foot;
    const pGoal = clamp(xg * mult, 0.004, 0.92);
    const opp = (1 - team) as 0 | 1;
    let nBlock = 0;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (q.pos === 'GK') continue;
      if (hyp(q.x - p.x, q.y - p.y) < 6 && this.ax(team, q.x) > ax) nBlock++;
    }
    const pBlock = header ? 0.03 : clamp(0.04 + nBlock * 0.085, 0, 0.42);
    p.st.shots++;
    p.st.xg += xg;
    this.stats[team].shots++;
    this.stats[team].xg += xg;
    if (xg > 0.3) this.stats[team].bigChances++;
    const assistBy = this.lastPasser >= 0 && this.P[this.lastPasser]!.team === team ? this.lastPasser : -1;
    if (assistBy >= 0) {
      const ap = this.P[assistBy]!;
      ap.st.key_passes++;
      this.addRating(ap, 0.1);
    }
    let outcome: Flight['outcome'];
    const u = this.rng.next();
    if (u < pBlock) outcome = 'block';
    else {
      const v = this.rng.next();
      const pg = pGoal / (1 - pBlock);
      if (v < pg) outcome = 'goal';
      else {
        const pOn = clamp(0.25 + (skill - 65) / 300 + xg * 0.5 - (dGoal > 22 ? 0.05 : 0), 0.15, 0.7);
        const rest = (v - pg) / (1 - pg);
        outcome = rest < pOn ? (this.rng.chance(0.55) ? 'save' : 'parry') : this.rng.chance(0.06) ? 'post' : 'wide';
      }
    }
    // destino del balón (con altura de verdad: por bajo, a media altura o a la escuadra)
    let gx = this.absX(team, PITCH_L + 1.5);
    let gy = PITCH_W / 2 + (this.rng.next() - 0.5) * 2 * (GOAL_HALF - 0.35);
    let ez = 0.12 + Math.pow(this.rng.next(), 1.5) * 2.05;
    if (outcome === 'wide') {
      gx = this.absX(team, PITCH_L + 3.5);
      if (this.rng.chance(0.45)) {
        gy = PITCH_W / 2 + (this.rng.next() - 0.5) * 10;
        ez = 3 + this.rng.next() * 3.5;
      } else gy = PITCH_W / 2 + (this.rng.chance(0.5) ? 1 : -1) * (GOAL_HALF + 0.6 + this.rng.next() * 4);
    }
    if (outcome === 'post') {
      gx = this.absX(team, PITCH_L);
      if (this.rng.chance(0.3)) ez = 2.44;
      else gy = PITCH_W / 2 + (this.rng.chance(0.5) ? 1 : -1) * GOAL_HALF;
    }
    if (outcome === 'block') {
      const d = this.closestOf(opp, p.x + this.dir(team) * 2.5, p.y, true);
      const L0 = d ? hyp(d.x - p.x, d.y - p.y) : 9;
      gx = d && L0 < 6 ? d.x : p.x + this.dir(team) * 2.5;
      gy = d && L0 < 6 ? d.y : p.y + (this.rng.next() - 0.5) * 3;
      ez = 0.3 + this.rng.next() * 0.8;
    }
    if (outcome === 'save' || outcome === 'parry') gx = this.absX(team, PITCH_L - 0.7);
    const speed = header ? 14 : 23 + (p.c.shot_power * p.mt) / 100 * 9;
    this.fly({ kind: 'shot', from: p.i, to: gk?.i ?? -1, ex: gx, ey: gy, ez, k: 0.1, outcome, xg, shooter: p.i, assistBy, head: header }, speed, 0.4);
    this.diveFor(gk);
    this.lastTouch = p.i;
    this.lastTeam = team;
    p.anim = header ? 'head' : 'kick';
    p.animT = 0.6;
    if (!header) {
      const n = hyp(gx - p.x, gy - p.y) || 1;
      p.fx = (gx - p.x) / n;
      p.fy = (gy - p.y) / n;
    }
  }

  /** Pone el balón en vuelo desde donde está. La altura sale del tiempo de vuelo (gravedad real). */
  private fly(o: Partial<Flight> & Pick<Flight, 'kind' | 'from' | 'to' | 'ex' | 'ey' | 'outcome'>, speed: number, minT = 0.4, flat = false) {
    const L = hyp(o.ex - this.bx, o.ey - this.by);
    const T = Math.max(minT, Math.round(L / speed / this.dt) * this.dt);
    this.flight = { sz: this.bz, ez: 0, k: 0.12, t: 0, sx: this.bx, sy: this.by, T, peak: flat ? 0 : 1.226 * T * T, ...o };
    this.ball = 'flight';
    this.owner = -1;
    this.reserve = -1;
  }

  /** La estirada: llega si la para; si es gol, se queda corto. */
  private diveFor(gk: RP | null) {
    const f = this.flight!;
    if (!gk || f.outcome === 'block') return;
    const line = this.absX(gk.team, 0.7);
    // punto por el que pasa el balón a la altura del portero
    const u = Math.abs(f.ex - f.sx) > 0.1 ? clamp((line - f.sx) / (f.ex - f.sx), 0, 1) : 1;
    const y = f.sy + (f.ey - f.sy) * u;
    const dy = y - gk.y;
    const reach = f.outcome === 'save' || f.outcome === 'parry' ? 1 : f.outcome === 'goal' ? 0.45 + this.rng.next() * 0.25 : 0.5;
    f.gx = gk.x + (line - gk.x) * 0.8;
    f.gy = gk.y + clamp(dy * reach, -3.4, 3.4);
    if (Math.abs(dy) > 0.7 || f.outcome === 'goal') {
      gk.anim = 'dive';
      gk.animT = f.T + 0.7;
    } else {
      gk.anim = 'catch';
      gk.animT = f.T + 0.4;
    }
  }

  /** Rechace que se va por la línea de fondo: córner de verdad, viendo salir el balón. */
  private deflectOut(by: RP, atk: 0 | 1) {
    const side = this.by - PITCH_W / 2;
    const sg = Math.abs(side) > 1.2 ? Math.sign(side) : this.rng.chance(0.5) ? 1 : -1;
    const ey = PITCH_W / 2 + sg * Math.max(GOAL_HALF + 2 + this.rng.next() * 8, Math.abs(side) + 1 + this.rng.next() * 3);
    this.fly({ kind: 'clear', from: by.i, to: -1, ex: this.absX(atk, PITCH_L + 2.5), ey: clamp(ey, 1, PITCH_W - 1), ez: 0.1, k: 0.2, outcome: 'loose' }, 12);
    this.lastTouch = by.i;
    this.lastTeam = by.team;
  }

  private pass(p: RP, q: RP, kind: 'pass' | 'long' | 'through', rx: number, ry: number) {
    const team = p.team;
    const opp = (1 - team) as 0 | 1;
    const L = hyp(rx - p.x, ry - p.y);
    const long = kind === 'long' || L > 30;
    const pp = this.passProb(p, q, rx, ry, kind);
    const ps = pp.ps;
    p.st.passes++;
    this.stats[team].passes++;
    // fuera de juego: el que recibe ya estaba adelantado al salir el pase
    const qax = this.ax(team, q.x);
    const offLine = this.offsideLine(team);
    const posErr = (this.rng.next() - 0.5) * 2.4 * (1.15 - (q.c.positioning * q.mt) / 100) + (this.tactic[opp].instr.offside ? 0.5 : 0);
    const offside = qax > PITCH_L / 2 && qax + posErr > offLine + 0.2 && qax > this.ax(team, this.bx);
    let outcome: Flight['outcome'];
    let ex = rx, ey = ry;
    let to = q.i;
    if (offside) outcome = 'offside';
    else if (this.rng.chance(ps)) {
      outcome = 'rec';
    } else if (pp.rival && this.rng.chance(0.25 + pp.win * 0.7)) {
      // el rival llega antes al punto de destino
      outcome = 'int';
      to = pp.rival.i;
      const k = pp.win > 0.5 ? 1 : 0.85;
      ex = rx * k + pp.rival.x * (1 - k);
      ey = ry * k + pp.rival.y * (1 - k);
    } else if (this.rng.chance(0.55)) {
      const ic = this.bestInterceptor(opp, p.x, p.y, rx, ry);
      if (ic && hyp(ic.p.x - (p.x + (rx - p.x) * ic.u), ic.p.y - (p.y + (ry - p.y) * ic.u)) < 4) {
        outcome = 'int';
        ex = p.x + (rx - p.x) * ic.u;
        ey = p.y + (ry - p.y) * ic.u;
        to = ic.p.i;
      } else outcome = 'loose';
    } else {
      outcome = 'loose';
      const err = 4 + L * 0.18;
      ex = rx + (this.rng.next() - 0.5) * err * 2;
      ey = ry + (this.rng.next() - 0.5) * err * 2;
    }
    const speed = long ? 19 + L * 0.06 : 12.5 + L * 0.2;
    this.fly({ kind: kind === 'through' ? 'through' : long ? 'long' : 'pass', from: p.i, to, ex, ey, ez: long ? 0.35 : 0, k: long ? 0.12 : 0.34, outcome, peak: long ? undefined : L > 20 ? 0.5 : 0.04 }, speed);
    if (long) this.flight!.peak = 1.226 * this.flight!.T * this.flight!.T;
    this.lastTouch = p.i;
    this.lastTeam = team;
    this.lastPasser2 = this.lastPasser;
    this.lastPasser = p.i;
    p.anim = 'kick';
    p.animT = 0.35;
    p.fx = (rx - p.x) / (L || 1);
    p.fy = (ry - p.y) / (L || 1);
    // el receptor va hacia el balón
    const r = this.P[to]!;
    r.tx = ex;
    r.ty = ey;
    r.run = 0;
  }

  private cross(p: RP, kind: 'cross' | 'corner' | 'freekick') {
    const team = p.team;
    const opp = (1 - team) as 0 | 1;
    p.st.crosses++;
    p.st.passes++;
    this.stats[team].passes++;
    const spots: [number, number][] = [[PITCH_L - 5, PITCH_W / 2 - 3], [PITCH_L - 11, PITCH_W / 2], [PITCH_L - 7, PITCH_W / 2 + 4], [PITCH_L - 13, PITCH_W / 2 - 5]];
    const side = this.ay(team, p.y) < PITCH_W / 2 ? 1 : -1;
    let sp = this.rng.pick(spots);
    let tax = sp[0], tay = PITCH_W / 2 + (sp[1] - PITCH_W / 2) * side;
    // el centrador busca al que manda por arriba (más cuanto mejor centra)
    {
      let tgt: RP | null = null, tv = -1e9;
      for (const i of this.onPitch[team]) {
        const q = this.P[i]!;
        if (q.i === p.i || q.pos === 'GK') continue;
        const qax = this.ax(team, q.x), qay = this.ay(team, q.y);
        if (qax < PITCH_L - 20 || Math.abs(qay - PITCH_W / 2) > 13) continue;
        const v = this.reach(q) * 0.6 + (q.c.heading * q.mt) * 0.4 + q.sb.header;
        if (v > tv) { tv = v; tgt = q; }
      }
      const aim = kind === 'cross' ? 0.15 + (p.c.crossing * p.mt) / 500 : 0.3;
      if (tgt && tv > 160 && this.rng.chance(aim)) {
        tax = clamp(this.ax(team, tgt.x) + (this.rng.next() - 0.5) * 3, PITCH_L - 14, PITCH_L - 4);
        tay = clamp(this.ay(team, tgt.y) + (this.rng.next() - 0.5) * 3, PITCH_W / 2 - 9, PITCH_W / 2 + 9);
        sp = [tax, tay];
      }
    }
    const tx = this.absX(team, tax), ty = this.absY(team, tay);
    // atacante con mejor salto cerca del punto y defensor que lo marca
    const aerial = (q: RP) => this.reach(q) * 0.6 + (q.c.heading * q.mt) * 0.4;
    // a quién le cae: el que mejor salta y está cerca (el alto de verdad atrae los balones), pero no siempre el mismo
    let att: RP | null = null;
    const cands: [RP, number][] = [];
    let wsum = 0;
    for (const i of this.onPitch[team]) {
      const q = this.P[i]!;
      if (q.i === p.i || q.pos === 'GK') continue;
      const d = hyp(q.x - tx, q.y - ty);
      if (d > 14) continue;
      const w = Math.exp((aerial(q) - d * 2.2) / 8);
      cands.push([q, w]);
      wsum += w;
    }
    let pick = this.rng.next() * wsum;
    for (const [q, w] of cands) {
      pick -= w;
      if (pick <= 0) {
        att = q;
        break;
      }
    }
    if (!att && cands.length) att = cands[cands.length - 1]![0];
    // defensor que disputa: el más cercano a donde cae, aunque los buenos de cabeza se ofrecen a marcar al rematador
    let def: RP | null = null, dv = 99, dScore = -1e9;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (q.pos === 'GK') continue;
      const d = hyp(q.x - tx, q.y - ty);
      const sc = -d * 1.6 + (d < 9 ? (this.reach(q) - 200) * 0.12 + (q.pos === 'CB' ? 1.5 : 0) : 0);
      if (sc > dScore) {
        dScore = sc;
        dv = d;
        def = q;
      }
    }
    const cq = (kind === 'corner' || kind === 'freekick' ? (p.c.crossing * p.mt) * 0.6 + (p.c.curve * p.mt) * 0.4 : (p.c.crossing * p.mt)) / 100;
    const gk = this.gk(opp);
    let outcome: Flight['outcome'];
    let to = -1;
    const pBad = clamp(0.3 - cq * 0.18, 0.1, 0.3);
    if (!att || this.rng.chance(pBad)) {
      outcome = this.rng.chance(0.5) ? 'clearwin' : 'loose';
      to = def?.i ?? -1;
    } else {
      const pDuel = def && dv < 7.5 ? this.duel(att, def, kind === 'corner' ? 0.25 : 0) : clamp(this.duel(att, def ?? att, 0) + 0.15, 0.45, 0.8);
      this.lastDuelMargin = def ? this.reach(att) - this.reach(def) : 15;
      const pWin = clamp((pDuel * (0.5 + cq * 0.35) + (cq - 0.7) * 0.1) * (0.4 + 0.6 * pDuel), 0.04, 0.82);
      const gkClaim = gk && tax > PITCH_L - 7 ? clamp(0.2 + (gk.a.gk_handling - 70) / 200, 0.05, 0.4) : 0.03;
      if (gk && this.rng.chance(gkClaim)) {
        outcome = 'claim';
        to = gk.i;
      } else if (this.rng.chance(pWin)) {
        outcome = 'header';
        to = att.i;
      } else {
        outcome = 'clearwin';
        to = def?.i ?? -1;
      }
    }
    // el balón cae donde alguien puede llegar de verdad (nadie aparece en el punto de remate)
    let ex = tx, ey = ty;
    const L = hyp(tx - p.x, ty - p.y);
    const speed = kind === 'cross' ? 20 : 19;
    if (to >= 0) {
      const r = this.P[to]!;
      const T = Math.max(0.8, L / speed);
      const can = 0.5 + r.vmax * 0.8 * Math.max(0.2, T - 0.25);
      const dx = r.x - tx, dy = r.y - ty, d = hyp(dx, dy);
      if (d > can) {
        ex = clamp(tx + (dx / d) * (d - can), 1.5, PITCH_L - 1.5);
        ey = clamp(ty + (dy / d) * (d - can), 1, PITCH_W - 1);
      }
    }
    const high = outcome === 'header' || outcome === 'clearwin' ? 1.85 : outcome === 'claim' ? 2.2 : 0.15;
    const duel = outcome === 'header' ? (def && dv < 9 ? def.i : -1) : outcome === 'clearwin' ? (att?.i ?? -1) : -1;
    this.fly({ kind: 'cross', from: p.i, to, ex, ey, ez: high, k: 0.14, outcome, duel }, speed, 0.8);
    this.lastTouch = p.i;
    this.lastTeam = team;
    this.lastPasser2 = this.lastPasser;
    this.lastPasser = p.i;
    p.anim = 'kick';
    p.animT = 0.5;
    const n = hyp(ex - p.x, ey - p.y) || 1;
    p.fx = (ex - p.x) / n;
    p.fy = (ey - p.y) / n;
  }

  private clear(p: RP) {
    const team = p.team;
    this.count(p, 'clearances', 0.3);
    this.addRating(p, 0.02);
    const tx = clamp(p.x + this.dir(team) * (30 + this.rng.next() * 25), 2, PITCH_L - 2);
    const ty = clamp(p.y + (this.rng.next() - 0.5) * 40, -3, PITCH_W + 3);
    const L = hyp(tx - p.x, ty - p.y);
    void L;
    this.fly({ kind: 'clear', from: p.i, to: -1, ex: tx, ey: ty, k: 0.16, outcome: 'loose' }, 18);
    this.lastTouch = p.i;
    this.lastTeam = team;
    p.anim = 'kick';
    p.animT = 0.4;
  }

  private gkDistribute(p: RP) {
    const team = p.team;
    const opp = (1 - team) as 0 | 1;
    const I = this.tactic[team].instr;
    // corto si hay alguien libre de verdad y el estilo lo pide; si no, en largo
    const cands = this.onPitch[team].map((i) => this.P[i]!).filter((q) => q.i !== p.i);
    let best: RP | null = null, bv = -9;
    for (const q of cands) {
      const L = hyp(q.x - p.x, q.y - p.y);
      const short = L < 35;
      let v: number;
      if (short) {
        const ps = this.passProb(p, q, q.x, q.y, 'pass').ps;
        v = ps < 0.86 ? -5 : (ps - 0.86) * 8 + (1 - I.passing / 100) * 1.2 + ((p.c.gk_kicking * p.mt) - 60) / 200;
      } else v = (this.ax(team, q.x) - 50) / 40 + I.passing / 100 * 1.2 - 0.4 + (q.info.height - 180) / 40;
      if (v > bv) {
        bv = v;
        best = q;
      }
    }
    if (!best) return this.clear(p);
    const L = hyp(best.x - p.x, best.y - p.y);
    if (L < 35) this.pass(p, best, 'pass', best.x, best.y);
    else {
      // saque largo: disputa aérea
      p.st.passes++;
      this.stats[team].passes++;
      const kick = (p.c.gk_kicking * p.mt) / 100;
      const tx = best.x + (this.rng.next() - 0.5) * 8, ty = best.y + (this.rng.next() - 0.5) * 8;
      const contest = this.nearestOpp(opp, tx, ty) < 4;
      const outcome: Flight['outcome'] = !contest && this.rng.chance(0.55 + kick * 0.3) ? 'rec' : this.rng.chance(0.42 + kick * 0.1) ? 'rec' : 'loose';
      const LL = hyp(tx - p.x, ty - p.y);
      void LL;
      this.fly({ kind: 'gkkick', from: p.i, to: best.i, ex: tx, ey: ty, ez: 0.4, k: 0.16, outcome }, 21);
      this.lastTouch = p.i;
      this.lastTeam = team;
      this.lastPasser = p.i;
      p.anim = 'kick';
      p.animT = 0.4;
      best.tx = tx;
      best.ty = ty;
    }
  }

  /* ---------------- balón en el aire ---------------- */
  private updateFlight(dt: number) {
    const f = this.flight!;
    f.t += dt;
    const u = clamp((f.t + 1e-6) / f.T, 0, 1);
    [this.bx, this.by, this.bz] = flightAt(f, u);
    if (f.kind === 'cross' && f.ez > 1.2 && f.T - f.t < 0.5) {
      // los dos que van al balón saltan justo antes de que llegue
      for (const i of [f.to, f.duel ?? -1]) {
        if (i < 0) continue;
        const q = this.P[i]!;
        if (q.anim !== 'head' && q.anim !== 'catch' && hyp(q.x - f.ex, q.y - f.ey) < 3.5) {
          q.anim = f.outcome === 'claim' && i === f.to ? 'catch' : 'head';
          q.animT = 0.9;
        }
      }
    }
    if (u < 1) return;
    const from = this.P[f.from]!;
    const team = from.team;
    const opp = (1 - team) as 0 | 1;
    switch (f.kind) {
      case 'shot': return this.endShot(f, from);
      case 'cross': return this.endCross(f, from);
      default:
        break;
    }
    if (f.outcome === 'offside') {
      const r = this.P[f.to]!;
      r.st.offsides++;
      this.stats[team].offsides++;
      this.event('offside', team, `Fuera de juego de ${r.info.short}`, { pid: r.info.id, x: r.x, y: r.y });
      this.setDead('freekick', opp, f.ex, f.ey, 3);
      return;
    }
    if (f.outcome === 'rec' && f.to >= 0) {
      const r = this.P[f.to]!;
      if (r.on && hyp(r.x - f.ex, r.y - f.ey) < 9) {
        if (f.kind !== 'clear') {
          from.st.passes_ok++;
          this.stats[team].passes_ok++;
          this.addRating(from, f.kind === 'through' ? 0.04 : 0.008);
        }
        this.giveBall(r);
        return;
      }
    }
    if (f.outcome === 'int' && f.to >= 0) {
      const r = this.P[f.to]!;
      this.count(r, 'interceptions', 0.2);
      this.addRating(r, 0.04);
      this.addRating(from, -0.03);
      this.giveBall(r);
      return;
    }
    // balón suelto
    const out = this.outOfPlay(f.ex, f.ey);
    if (out) return;
    this.looseBall(f.ex, f.ey, (f.ex - f.sx) / f.T * 0.35, (f.ey - f.sy) / f.T * 0.35, f.peak > 1 ? Math.min(5, f.peak * 0.9) : 0);
  }

  private endShot(f: Flight, p: RP) {
    const team = p.team;
    const opp = (1 - team) as 0 | 1;
    const gk = this.gk(opp);
    const xg = f.xg ?? 0;
    switch (f.outcome) {
      case 'goal': {
        this.score[team]++;
        this.stats[team].sot++;
        this.stats[team].goals++;
        p.st.goals++;
        p.st.sot++;
        this.addRating(p, 1.0);
        let assistText = '';
        if (f.assistBy !== undefined && f.assistBy >= 0) {
          const a = this.P[f.assistBy]!;
          a.st.assists++;
          this.addRating(a, 0.55);
          assistText = ` (asist. ${a.info.short})`;
        }
        if (gk) {
          gk.st.conceded++;
          this.addRating(gk, -0.35);
        }
        for (const i of this.onPitch[opp]) if (this.P[i]!.pos !== 'GK' && ROLE[this.P[i]!.role]!.b.back >= 0.8) this.addRating(this.P[i]!, -0.12);
        this.event('goal', team, `¡GOL de ${p.info.short}${f.head ? ' de cabeza' : ''}!${assistText}`, { head: !!f.head, pid: p.info.id, pid2: f.assistBy !== undefined && f.assistBy >= 0 ? this.P[f.assistBy]!.info.id : undefined, x: f.sx, y: f.sy, xg });
        for (const i of this.onPitch[team]) {
          const q = this.P[i]!;
          if (hyp(q.x - p.x, q.y - p.y) < 25 || q.i === p.i) {
            q.anim = 'celebrate';
            q.animT = 9;
          }
        }
        this.celebrating = p.i;
        this.setDead('kickoff', opp, PITCH_L / 2, PITCH_W / 2, 26);
        return;
      }
      case 'save':
      case 'parry': {
        this.stats[team].sot++;
        p.st.sot++;
        this.addRating(p, 0.08);
        if (gk) {
          gk.st.saves++;
          this.stats[opp].saves++;
          this.addRating(gk, 0.18 + xg * 0.9);
        }
        const big = xg > 0.25;
        this.event(big ? 'save_big' : 'shot_saved', team, big ? `¡Paradón de ${gk?.info.short ?? 'el portero'} a ${p.info.short}!` : `Tiro de ${p.info.short}, para ${gk?.info.short ?? 'el portero'}`, { pid: p.info.id, xg, x: f.sx, y: f.sy });
        if (f.outcome === 'save' && gk) {
          this.giveBall(gk, true);
          this.decideIn = 2.5 + this.rng.next() * 3;
        } else if (this.rng.chance(0.5)) {
          this.deflectOut(gk ?? this.closestOf(opp, f.ex, f.ey)!, team);
        } else {
          // rechace hacia fuera: el balón sale botando de la parada
          const sg = f.ey > PITCH_W / 2 ? 1 : -1;
          const near = this.rng.chance(0.55) ? this.closestOf(opp, f.ex, f.ey, true) : null;
          this.lastTeam = opp;
          if (near) this.giveBall(near);
          else this.looseBall(f.ex, f.ey, -this.dir(team) * (6 + this.rng.next() * 7), sg * this.rng.next() * 9, 2.5);
        }
        return;
      }
      case 'block': {
        this.event('shot_blocked', team, `Tiro de ${p.info.short} bloqueado`, { pid: p.info.id, xg });
        const near = this.closestOf(opp, f.ex, f.ey);
        if (near) this.addRating(near, 0.06);
        if (near) {
          this.lastTouch = near.i;
          this.lastTeam = opp;
        }
        if (near && this.rng.chance(0.22)) this.deflectOut(near, team);
        else if (near && this.rng.chance(0.5)) this.giveBall(near);
        else this.looseBall(f.ex, f.ey, this.dir(team) * -6 + (this.rng.next() - 0.5) * 6, (this.rng.next() - 0.5) * 10, 2);
        return;
      }
      case 'post': {
        this.event('post', team, `¡Al palo! ${p.info.short} lo tuvo`, { pid: p.info.id, xg });
        this.looseBall(this.absX(team, PITCH_L - 0.2), f.ey, -this.dir(team) * (8 + this.rng.next() * 6), (this.rng.next() - 0.5) * 10, 1);
        return;
      }
      default: {
        this.event('shot_wide', team, xg > 0.25 ? `¡Increíble! ${p.info.short} la manda fuera` : `Disparo de ${p.info.short} que se va fuera`, { pid: p.info.id, xg });
        if (xg > 0.25) this.addRating(p, -0.15);
        this.setDead('goalkick', opp, this.absX(opp, 5.5), PITCH_W / 2 + (f.ey > PITCH_W / 2 ? 5 : -5), 5);
      }
    }
  }

  private endCross(f: Flight, p: RP) {
    const team = p.team;
    const opp = (1 - team) as 0 | 1;
    if (f.outcome === 'header' && f.to >= 0) {
      const a = this.P[f.to]!;
      this.lastPasser = p.i;
      this.owner = -1;
      this.shoot(a, true);
      return;
    }
    if (f.outcome === 'claim' && f.to >= 0) {
      const g = this.P[f.to]!;
      this.addRating(g, 0.06);
      this.giveBall(g, hyp(g.x - f.ex, g.y - f.ey) < 3);
      this.decideIn = 2 + this.rng.next() * 2;
      return;
    }
    if (f.outcome === 'clearwin' && f.to >= 0) {
      const d = this.P[f.to]!;
      this.count(d, 'clearances', 0.4);
      this.addRating(d, 0.03);
      if (this.rng.chance(0.15)) {
        this.deflectOut(d, team);
        return;
      }
      const tx = clamp(f.ex + this.dir(opp) * (18 + this.rng.next() * 20), 2, PITCH_L - 2);
      const ty = clamp(f.ey + (this.rng.next() - 0.5) * 30, 2, PITCH_W - 2);
      this.fly({ kind: 'clear', from: d.i, to: -1, ex: tx, ey: ty, k: 0.16, outcome: 'loose' }, 15);
      this.lastTouch = d.i;
      this.lastTeam = opp;
      return;
    }
    if (this.outOfPlay(f.ex, f.ey)) return;
    this.looseBall(f.ex, f.ey, 0, 0);
  }

  /* ---------------- balón suelto y fuera ---------------- */
  private looseBall(x: number, y: number, vx: number, vy: number, vz = 0) {
    this.ball = 'loose';
    this.owner = -1;
    this.flight = null;
    this.reserve = -1;
    this.bx = x;
    this.by = y;
    this.bvx = vx;
    this.bvy = vy;
    this.bvz = vz;
  }
  /** Rueda, bota y se frena. */
  private rollBall(dt: number) {
    for (let k = 0; k < 4; k++) {
      const h = dt / 4;
      this.bx += this.bvx * h;
      this.by += this.bvy * h;
      if (this.bz > 0.02 || this.bvz > 0.3) {
        this.bvz -= 9.81 * h;
        this.bz += this.bvz * h;
        if (this.bz <= 0) {
          this.bz = 0;
          this.bvz = this.bvz < -1.2 ? -this.bvz * 0.52 : 0;
          this.bvx *= 0.86;
          this.bvy *= 0.86;
        }
      } else {
        this.bz = 0;
        this.bvz = 0;
        const fr = Math.pow(0.4, h);
        this.bvx *= fr;
        this.bvy *= fr;
      }
    }
  }
  private updateLoose(dt: number) {
    this.rollBall(dt);
    if (this.reserve >= 0) {
      const p = this.P[this.reserve]!;
      this.reserveT -= dt;
      this.bx = clamp(this.bx, 0.3, PITCH_L - 0.3);
      this.by = clamp(this.by, 0.3, PITCH_W - 0.3);
      if (!p.on) this.reserve = -1;
      else if (hyp(p.x - this.bx, p.y - this.by) < 1.3 || this.reserveT <= 0) this.giveBall(p, true);
      return;
    }
    if (this.outOfPlay(this.bx, this.by)) return;
    // el primero que llega se la queda (si llegan dos, duelo)
    let best: RP | null = null, bd = 99, second: RP | null = null, sd = 99;
    for (const p of this.P) {
      if (!p.on || p.stun > 0) continue;
      const d = hyp(p.x - this.bx, p.y - this.by);
      if (d < bd) {
        second = best;
        sd = bd;
        best = p;
        bd = d;
      } else if (d < sd) {
        second = p;
        sd = d;
      }
    }
    if (best && bd < 1.1 && this.bz < 2.1) {
      if (second && second.team !== best.team && sd < 1.4) {
        const s1 = (best.c.strength * best.mp) + (best.c.reactions * best.mt) + (best.c.balance * best.mp);
        const s2 = (second.c.strength * second.mp) + (second.c.reactions * second.mt) + (second.c.balance * second.mp);
        if (this.rng.chance(s2 / (s1 + s2))) best = second;
      }
      if (best.team !== this.lastTeam && this.lastTouch >= 0) {
        this.addRating(best, 0.01);
      }
      this.giveBall(best);
    }
  }

  /** Si el balón sale, prepara el saque que toque. Devuelve true si ha salido. */
  private outOfPlay(x: number, y: number): boolean {
    if (y < 0 || y > PITCH_W) {
      const team = (1 - this.lastTeam) as 0 | 1;
      this.setDead('throw', team, clamp(x, 1, PITCH_L - 1), y < 0 ? 0 : PITCH_W, 2.5);
      return true;
    }
    if (x < 0 || x > PITCH_L) {
      // defiende esa portería el equipo que ataca hacia el otro lado
      const defending: 0 | 1 = (this.dir(0) > 0) === (x <= 0) ? 0 : 1;
      if (this.lastTeam === defending) this.corner((1 - defending) as 0 | 1, y);
      else this.setDead('goalkick', defending as 0 | 1, this.absX(defending as 0 | 1, 5.5), PITCH_W / 2 + (y > PITCH_W / 2 ? 5 : -5), 5);
      return true;
    }
    return false;
  }

  private corner(team: 0 | 1, y?: number) {
    this.stats[team].corners++;
    const cy = y === undefined ? (this.rng.chance(0.5) ? 0 : PITCH_W) : y > PITCH_W / 2 ? PITCH_W : 0;
    this.event('corner', team, `Córner para ${this.teams[team].short}`);
    this.setDead('corner', team, this.absX(team, PITCH_L), cy, 7);
  }

  private setDead(kind: Restart, team: 0 | 1, x: number, y: number, wait: number) {
    // el balón no desaparece: sigue rodando (o se queda en la red) hasta que lo colocan
    if (this.flight) {
      const f = this.flight;
      const g = kind === 'kickoff' ? 0.12 : 0.5;
      this.bvx = ((f.ex - f.sx) / f.T) * g;
      this.bvy = ((f.ey - f.sy) / f.T) * g;
      this.bvz = 0;
    } else if (this.ball === 'owned') this.bvx = this.bvy = this.bvz = 0;
    this.ball = 'dead';
    this.owner = -1;
    this.reserve = -1;
    this.flight = null;
    x = clamp(x, 0, PITCH_L);
    y = clamp(y, 0, PITCH_W);
    let taker: RP | null = null;
    const tac = this.tactic[team];
    const byId = (id: number | null) => (id === null ? null : this.onPitch[team].map((i) => this.P[i]!).find((p) => p.info.id === id) ?? null);
    if (kind === 'penalty') taker = byId(tac.takers.pk);
    if (kind === 'corner') taker = byId(tac.takers.ck);
    if (kind === 'freekick' && this.ax(team, x) > PITCH_L - 32) taker = byId(tac.takers.fk);
    if (kind === 'goalkick') taker = this.gk(team);
    if (!taker || !taker.on) taker = this.closestOf(team, x, y, true);
    if (kind === 'kickoff') {
      // tras un gol cada uno vuelve andando a su campo
      taker = this.onPitch[team].map((i) => this.P[i]!).filter((p) => p.pos !== 'GK').sort((a, b) => tac.slots[b.slot]!.row - tac.slots[a.slot]!.row)[0] ?? taker;
    }
    // barrera en las faltas peligrosas
    const wall: number[] = [];
    if (kind === 'freekick' && this.ax(team, x) > PITCH_L - 32 && Math.abs(y - PITCH_W / 2) < 20) {
      const n = hyp(PITCH_L - this.ax(team, x), y - PITCH_W / 2) < 24 ? 4 : 3;
      for (const p of this.closestN((1 - team) as 0 | 1, x, y, n, true)) wall.push(p.i);
    }
    const spotFar = hyp(this.bx - x, this.by - y) > 3;
    this.dead = { kind, team, x, y, t: wait, taker: taker?.i ?? this.onPitch[team][0]!, place: spotFar ? wait * 0.4 : wait * 0.75, wall };
  }

  private closestOf(team: 0 | 1, x: number, y: number, noGk = false): RP | null {
    let best: RP | null = null, bd = 1e9;
    for (const i of this.onPitch[team]) {
      const p = this.P[i]!;
      if (noGk && p.pos === 'GK') continue;
      const d = hyp(p.x - x, p.y - y);
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    return best;
  }

  private updateDead(dt: number) {
    const d = this.dead!;
    d.t -= dt;
    const tk = this.P[d.taker];
    if (d.t > d.place) {
      this.rollBall(dt);
      // vallas publicitarias y red
      const inGoal = Math.abs(this.by - PITCH_W / 2) < GOAL_HALF && this.bz < 2.44 && (this.bx < 0 || this.bx > PITCH_L);
      const m = inGoal ? 1.7 : 6;
      if (this.bx < -m || this.bx > PITCH_L + m) this.bvx *= -0.15;
      if (this.by < -5.5 || this.by > PITCH_W + 5.5) this.bvy *= -0.15;
      this.bx = clamp(this.bx, -m, PITCH_L + m);
      this.by = clamp(this.by, -5.5, PITCH_W + 5.5);
    } else {
      this.bx = d.x;
      this.by = d.y;
      this.bz = d.kind === 'throw' && tk && tk.on && hyp(tk.x - d.x, tk.y - d.y) < 2 ? 2 : 0;
      this.bvx = this.bvy = this.bvz = 0;
    }
    if (!tk || !tk.on) {
      d.taker = this.closestOf(d.team, d.x, d.y)?.i ?? d.taker;
      return;
    }
    if (d.t > 0) return;
    // el que saca tiene que estar en su sitio
    if (hyp(tk.x - d.x, tk.y - d.y) > 2.5) {
      d.t = 0.2;
      return;
    }
    this.bx = d.x;
    this.by = d.y;
    this.dead = null;
    const team = d.team;
    switch (d.kind) {
      case 'kickoff': {
        this.giveBall(tk, true);
        const mate = this.onPitch[team].map((i) => this.P[i]!).filter((q) => q.i !== tk.i && q.pos !== 'GK').sort((a, b) => hyp(a.x - tk.x, a.y - tk.y) - hyp(b.x - tk.x, b.y - tk.y))[0];
        if (mate) this.pass(tk, mate, 'pass', mate.x, mate.y);
        return;
      }
      case 'corner':
        this.giveBall(tk, true);
        if (this.rng.chance(0.12)) {
          const mate = this.closestOf(team, d.x, d.y + (d.y < 1 ? 8 : -8), true);
          if (mate && mate.i !== tk.i) return this.pass(tk, mate, 'pass', mate.x, mate.y);
        }
        return this.cross(tk, 'corner');
      case 'penalty': {
        const gk = this.gk((1 - team) as 0 | 1);
        const conv = clamp(0.76 + ((tk.c.penalties * tk.mt) - 75) / 220 + ((tk.c.composure * tk.mt) - 75) / 400 - ((gk?.a.gk_reflexes ?? 60) - 75) / 300, 0.5, 0.93);
        this.giveBall(tk, true);
        this.stats[team].shots++;
        this.stats[team].xg += 0.76;
        tk.st.shots++;
        tk.st.xg += 0.76;
        const goal = this.rng.chance(conv);
        const gy = PITCH_W / 2 + (this.rng.chance(0.5) ? 1 : -1) * (1 + this.rng.next() * 2.4);
        const outcome: Flight['outcome'] = goal ? 'goal' : this.rng.chance(0.7) ? 'save' : 'wide';
        if (!goal) this.event('pen_miss', team, outcome === 'save' ? `¡${gk?.info.short ?? 'El portero'} para el penalti!` : `${tk.info.short} falla el penalti`, { pid: tk.info.id });
        const gx = this.absX(team, PITCH_L + (goal ? 1.5 : outcome === 'wide' ? 3.5 : -0.7));
        this.fly({ kind: 'shot', from: tk.i, to: gk?.i ?? -1, ex: gx, ey: outcome === 'wide' ? PITCH_W / 2 + 5 : gy, ez: 0.2 + this.rng.next() * 1.7, k: 0.1, outcome, xg: 0.76, shooter: tk.i, assistBy: -1 }, 23);
        tk.anim = 'kick';
        tk.animT = 0.6;
        if (goal && gk && this.rng.chance(0.55)) {
          // engañado: se tira al otro lado
          this.diveFor(gk);
          this.flight!.gy = PITCH_W - this.flight!.gy!;
          gk.anim = 'dive';
          gk.animT = 1.3;
        } else this.diveFor(gk);
        return;
      }
      case 'freekick': {
        this.giveBall(tk, true);
        const ax = this.ax(team, d.x), ay = this.ay(team, d.y);
        const dist = hyp(PITCH_L - ax, ay - PITCH_W / 2);
        if (dist < 30 && Math.abs(ay - PITCH_W / 2) < 16 && this.rng.chance(0.55)) {
          // tiro directo
          const fk = (tk.c.fk_accuracy * tk.mt) * 0.7 + (tk.c.curve * tk.mt) * 0.3;
          const xg = clamp(0.06 * Math.pow(fk / 78, 2.2) * (dist < 22 ? 1.2 : 0.85), 0.015, 0.16);
          this.stats[team].shots++;
          this.stats[team].xg += xg;
          tk.st.shots++;
          tk.st.xg += xg;
          const gk = this.gk((1 - team) as 0 | 1);
          const u = this.rng.next();
          const outcome: Flight['outcome'] = u < xg ? 'goal' : u < xg + 0.3 ? 'save' : u < xg + 0.5 ? 'block' : 'wide';
          const gy = PITCH_W / 2 + (this.rng.next() - 0.5) * 6;
          this.fly({ kind: 'shot', from: tk.i, to: gk?.i ?? -1, ex: outcome === 'block' ? d.x + this.dir(team) * 9 : this.absX(team, PITCH_L + (outcome === 'goal' ? 1.5 : outcome === 'wide' ? 3.5 : -0.7)), ey: outcome === 'wide' ? PITCH_W / 2 + (this.rng.chance(0.5) ? 5 : -5) : gy, ez: outcome === 'block' ? 1.4 : 0.4 + this.rng.next() * 1.8, k: 0.12, outcome, xg, shooter: tk.i, assistBy: -1 }, 22);
          this.diveFor(gk);
          this.lastPasser = -1;
          tk.anim = 'kick';
          tk.animT = 0.6;
          this.event('freekick', team, `Falta directa de ${tk.info.short}`, { pid: tk.info.id });
          return;
        }
        if (ax > PITCH_L - 40 && Math.abs(ay - PITCH_W / 2) > 10) return this.cross(tk, 'freekick');
        this.decideIn = 0.2;
        return;
      }
      case 'goalkick':
        this.giveBall(tk, true);
        this.decideIn = 0.2;
        return;
      case 'throw': {
        this.giveBall(tk, true);
        tk.anim = 'throw';
        tk.animT = 0.5;
        const mates = this.onPitch[team].map((i) => this.P[i]!).filter((q) => q.i !== tk.i && q.pos !== 'GK');
        const opp = (1 - team) as 0 | 1;
        let best: RP | null = null, bv = -99;
        for (const q of mates) {
          const L = hyp(q.x - tk.x, q.y - tk.y);
          if (L > 25) continue;
          const v = this.nearestOpp(opp, q.x, q.y) - L * 0.15 + (this.ax(team, q.x) - this.ax(team, tk.x)) * 0.05;
          if (v > bv) {
            bv = v;
            best = q;
          }
        }
        if (best) {
          this.pass(tk, best, 'pass', best.x, best.y);
          if (this.flight) {
            this.flight.kind = 'throw';
            this.flight.sz = 2;
            this.flight.peak = 1.226 * this.flight.T * this.flight.T;
            this.flight.k = 0.1;
          }
        }
        return;
      }
      default:
        this.giveBall(tk, true);
    }
  }

  /* ---------------- movimiento ---------------- */
  private movePlayers(dt: number) {
    const ownerTeam: 0 | 1 | -1 = this.ball === 'owned' && this.owner >= 0 ? this.P[this.owner]!.team : this.ball === 'flight' && this.flight ? this.P[this.flight.from]!.team : this.dead ? this.dead.team : -1;
    // perseguidores del balón suelto / presionadores
    const chasers = this.chasers;
    chasers.fill(0);
    for (const tm of [0, 1] as const) {
      const attacking = ownerTeam === tm;
      if (this.ball === 'loose' && this.reserve >= 0) {
        if (this.P[this.reserve]!.team === tm) chasers[this.reserve] = 1;
        else for (const p of this.closestN(tm, this.bx, this.by, 1, true)) chasers[p.i] = 1;
      } else if (this.ball === 'loose') {
        const n = this.closestN(tm, this.bx, this.by, 2);
        for (const p of n) chasers[p.i] = 1;
      } else if (!attacking && this.ball !== 'dead') {
        const I = this.tactic[tm].instr;
        const bax = this.ax(tm, this.bx);
        // la presión depende de la instrucción y de dónde está el balón
        const zoneOk = I.press >= 70 || (I.press >= 45 && bax < 70) || bax < 40;
        const n = zoneOk ? (I.press >= 75 ? 2 : 1) + (bax < 35 ? 1 : 0) : bax < 35 ? 2 : 1;
        const pressers = this.closestN(tm, this.bx, this.by, n + 3, true).filter((p) => this.tactic[tm].slots[p.slot]!.row !== 1 || bax < 30 || hyp(p.x - this.bx, p.y - this.by) < 6)
          // quien ya iba a por él sigue, salvo que otro esté claramente más cerca
          // y sale antes quien está entre el balón y su portería que quien lo persigue por detrás
          .map((p) => ({ p, d: hyp(p.x - this.bx, p.y - this.by) - (p.ch ? 3 : 0) + (this.ax(tm, p.x) > bax + 1 ? MOVE.behind : 0) }))
          .sort((x, y) => x.d - y.d).slice(0, n).map((x) => x.p);
        for (const p of pressers) chasers[p.i] = 1;
      }
    }
    for (const tm of [0, 1] as const) {
      const attacking = ownerTeam === tm;
      const I = this.tactic[tm].instr;
      for (const i of this.onPitch[tm]) {
        const p = this.P[i]!;
        p.stun = Math.max(0, p.stun - dt);
        if (p.animT > 0) {
          p.animT -= dt;
          if (p.animT <= 0) p.anim = null;
        }
        let urgency = 0.5;
        let shape = false;
        p.ch = !!chasers[p.i];
        if (this.dead) {
          shape = this.dead.kind !== 'kickoff' || p.anim !== 'celebrate';
          this.deadTarget(p, attacking);
          urgency = 0.55;
        } else if (this.ball === 'owned' && this.owner === p.i) {
          // ya tiene destino (conducción)
          if (hyp(p.tx - p.x, p.ty - p.y) < 1.5) this.carryDir(p);
          urgency = 0.85;
        } else if (this.ball === 'flight' && this.flight && this.flight.to === p.i && this.flight.kind !== 'shot') {
          p.tx = this.flight.ex;
          p.ty = this.flight.ey;
          urgency = 1;
        } else if (this.ball === 'flight' && this.flight && this.flight.duel === p.i) {
          p.tx = this.flight.ex + this.dir(p.team) * -0.5;
          p.ty = this.flight.ey;
          urgency = 1;
        } else if (chasers[p.i]) {
          const op = this.ball === 'owned' && this.owner >= 0 ? this.P[this.owner]! : null;
          if (op && p.team !== op.team) {
            // presionar por el lado de la portería propia
            const g = this.absX(p.team, 0);
            const press = I.press / 100;
            const danger = this.ax(op.team, op.x) > PITCH_L - 35;
            const gap = danger ? 0.5 : 0.7 + (1 - press) * 1.3;
            const vx = g - op.x, vy = PITCH_W / 2 - op.y;
            const n = hyp(vx, vy) || 1;
            p.tx = op.x + (vx / n) * gap;
            p.ty = op.y + (vy / n) * gap;
            urgency = 0.75 + press * 0.25;
          } else {
            p.tx = this.bx + this.bvx * 0.4;
            p.ty = this.by + this.bvy * 0.4;
            urgency = 1;
          }
        } else {
          if ((p.i + this.stepN) % 2 === 0 || p.run > 0) this.offBall(p, attacking);
          shape = p.run <= 0;
          urgency = attacking ? (p.run > 0 ? 0.95 : 0.6) : 0.7;
          if (this.t - this.possSince < 5) urgency += 0.15;
        }
        if (p.anim === 'fall') urgency = 0;
        else if (p.anim === 'celebrate') urgency = 0.75;
        this.urg[p.i] = shape ? -urgency : urgency;
      }
    }
    // primero se deciden todos los destinos y luego se mueven todos (así ningún equipo ve antes al otro)
    const f = this.flight;
    const keeper = this.ball === 'flight' && f && f.kind === 'shot' && f.gy !== undefined ? this.gk((1 - this.P[f.from]!.team) as 0 | 1) : null;
    for (const tm of [0, 1] as const)
      for (const i of this.onPitch[tm]) {
        const p = this.P[i]!;
        if (p === keeper) this.moveKeeper(p, f!, dt);
        else this.moveOne(p, dt, this.urg[i] ?? 0.5);
      }
    this.separate();
  }
  /** Estirada: impulso hacia el punto de parada, para llegar justo con el balón. */
  private moveKeeper(p: RP, f: Flight, dt: number) {
    const left = Math.max(dt, f.T - f.t);
    const dx = f.gx! - p.x, dy = f.gy! - p.y, d = hyp(dx, dy);
    const v = d > 0.01 ? Math.min(d / left, 9) : 0;
    p.vx = d > 0.01 ? (dx / d) * v : 0;
    p.vy = d > 0.01 ? (dy / d) * v : 0;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const bx = f.sx - p.x, by = f.sy - p.y, n = hyp(bx, by) || 1;
    p.fx = bx / n;
    p.fy = by / n;
  }
  /** Dos jugadores no ocupan el mismo sitio. */
  private separate() {
    const a = this.sepBuf, X = SEP_X, Y = SEP_Y;
    let n = 0;
    for (const tm of this.onPitch)
      for (const i of tm) {
        const p = this.P[i]!;
        X[n] = p.x;
        Y[n] = p.y;
        a[n++] = p;
      }
    for (let i = 0; i < n; i++) {
      const px = X[i]!, py = Y[i]!;
      for (let j = i + 1; j < n; j++) {
        if (X[j]! - px > 0.8 || px - X[j]! > 0.8 || Y[j]! - py > 0.8 || py - Y[j]! > 0.8) continue;
        const p = a[i]!, q = a[j]!;
        const dx = q.x - p.x, dy = q.y - p.y;
        const d = hyp(dx, dy);
        if (d >= 0.75) continue;
        const m = (0.75 - d) * 0.5 * 0.6;
        const nx = d > 0.01 ? dx / d : 0, ny = d > 0.01 ? dy / d : 1;
        p.x -= nx * m;
        p.y -= ny * m;
        q.x += nx * m;
        q.y += ny * m;
      }
    }
  }
  private urg: number[] = [];
  private chasers = new Uint8Array(64);
  private sepBuf: RP[] = [];

  private closestN(team: 0 | 1, x: number, y: number, n: number, noGk = false): RP[] {
    // selección parcial sin ordenar todo (se llama muchas veces por segundo)
    const out: RP[] = [];
    const dist: number[] = [];
    for (const i of this.onPitch[team]) {
      const p = this.P[i]!;
      if (noGk && p.pos === 'GK') continue;
      const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
      let k = out.length;
      if (k < n) {
        out.push(p);
        dist.push(d);
      } else if (d >= dist[n - 1]!) continue;
      else {
        k = n - 1;
        out[k] = p;
        dist[k] = d;
      }
      while (k > 0 && dist[k - 1]! > dist[k]!) {
        const td = dist[k - 1]!;
        dist[k - 1] = dist[k]!;
        dist[k] = td;
        const tp = out[k - 1]!;
        out[k - 1] = out[k]!;
        out[k] = tp;
        k--;
      }
    }
    return out;
  }

  private offBall(p: RP, attacking: boolean) {
    let [sx, sy] = this.shapeTarget(p, attacking);
    const team = p.team;
    const R = roleOf(p, p.role);
    // los que no son delanteros esperan en la frontal: el área es de los que la atacan
    if (attacking && this.tactic[team].slots[p.slot]!.row <= 4 && R.b.up < 0.85) {
      const lim = PITCH_L - (R.b.runs >= 0.7 ? 13 : 17);
      if (this.ax(team, sx) > lim) sx = this.absX(team, lim);
    }
    p.tx = sx;
    p.ty = sy;
    if (attacking) {
      // desmarques al espacio
      if (p.run > 0) {
        p.run -= this.dt;
        p.tx = p.runX;
        p.ty = p.runY;
      } else if (this.ball === 'owned' && this.owner >= 0 && p.pos !== 'GK') {
        const off = this.offsideLine(team);
        const pax = this.ax(team, p.x);
        const room = PITCH_L - off;
        const rate = R.b.runs * MOVE.runs * (0.5 + (p.c.positioning * p.mt) / 100) * (this.tactic[team].instr.mentality / 3);
        if (pax > off - 8 && room > 6 && this.rng.chance(rate)) {
          p.run = 2.2 + this.rng.next() * 1.5;
          const depth = Math.min(PITCH_L - 6, off + 6 + this.rng.next() * 10);
          p.runX = this.absX(team, depth);
          p.runY = clamp(p.y + (PITCH_W / 2 - p.y) * 0.3 + (this.rng.next() - 0.5) * 8, 4, PITCH_W - 4);
        }
        const bax = this.ax(team, this.bx);
        const slot = this.tactic[team].slots[p.slot]!;
        if (bax > PITCH_L - 38 && p.run <= 0) {
          const bay = this.ay(team, this.by);
          const myLat = COL_LAT[slot.col]!;
          if ((slot.col === 0 || slot.col === 4) && R.b.inside >= 0.6 && bax > PITCH_L - 34 && Math.abs(bay / PITCH_W - myLat) <= 0.45 && (Math.floor(this.t / 7) + p.i) % 2 === 0) {
            // el extremo a pierna cambiada / delantero de banda ataca el canal interior del área
            p.tx = this.absX(team, PITCH_L - 11 - (p.i % 3) * 2);
            p.ty = this.absY(team, PITCH_W / 2 + (myLat < 0.5 ? -8 : 8));
          } else if ((slot.col === 0 || slot.col === 4) && R.b.up >= 0.7 && Math.abs(bay / PITCH_W - myLat) > 0.45) {
            // el extremo del lado contrario entra al segundo palo
            p.tx = this.absX(team, PITCH_L - 7 - (p.i % 3) * 2);
            p.ty = this.absY(team, PITCH_W / 2 + (myLat < 0.5 ? -6 : 6));
          } else if (slot.row >= 3 && slot.col >= 1 && slot.col <= 3 && R.b.runs >= 0.5) {
            // los medios llegadores, a la frontal (los que llegan de verdad pisan más el área)
            p.tx = this.absX(team, PITCH_L - (R.b.runs >= 0.7 ? 17 : 22) - (p.i % 3) * 2);
            p.ty = this.absY(team, PITCH_W / 2 + (slot.col - 2) * 7);
          }
        }
        // en el área cuando el balón está en banda
        const tower = p.air > 12 && R.b.up >= 0.5;
        if (bax > PITCH_L - (tower ? 40 : 32) && Math.abs(this.ay(team, this.by) - PITCH_W / 2) > 14 && (R.b.up >= 0.75 || R.b.runs >= 0.75 || tower)) {
          p.run = 0;
          p.tx = this.absX(team, PITCH_L - (tower ? 9 : 8) - (((p.i * 7 + Math.floor(this.t / 6)) % 5) / 5) * (tower ? 3 : 6));
          p.ty = this.absY(team, PITCH_W / 2 + (this.ay(team, p.y) - PITCH_W / 2) * 0.4);
        }
      }
    } else if (p.pos !== 'GK') {
      // marcaje: si un rival entra en su zona, se pone entre él y la portería
      p.run = 0;
      const opp = (1 - team) as 0 | 1;
      let m: RP | null = null, md = 9;
      for (const i of this.onPitch[opp]) {
        const q = this.P[i]!;
        if (q.i === this.owner) continue;
        const d = hyp(q.x - sx, q.y - sy);
        if (d < md) {
          md = d;
          m = q;
        }
      }
      if (m && this.ax(team, m.x) < 60) {
        const row = this.tactic[team].slots[p.slot]!.row;
        const ballClose = this.ax(team, this.bx) < 40;
        if (row === 1 && !ballClose) {
          // la línea defensiva se mantiene junta: solo se ajusta hacia el rival en lateral
          p.ty = sy * 0.45 + m.y * 0.55;
          // si el rival está por detrás de la línea, se cae con él
          if (this.ax(team, m.x) < this.ax(team, sx) - 1) p.tx = this.absX(team, Math.max(5, this.ax(team, m.x) - 1.2));
        } else {
          const g = this.absX(team, 0);
          const vx = g - m.x, vy = PITCH_W / 2 - m.y;
          const n = hyp(vx, vy) || 1;
          const mk = 1.2 + (1 - (p.c.def_awareness * p.mt) / 100) * 2;
          p.tx = m.x + (vx / n) * mk;
          p.ty = m.y + (vy / n) * mk;
        }
      }
    }
  }

  /** Colocación en las jugadas a balón parado. */
  private deadTarget(p: RP, attacking: boolean) {
    const d = this.dead!;
    if (d.taker === p.i && p.anim !== 'celebrate') {
      p.tx = d.x - this.dir(p.team) * (d.kind === 'penalty' ? 1.5 : 0.6);
      p.ty = d.y;
      if (d.kind === 'corner' || d.kind === 'throw') p.ty = d.y + (d.y < 1 ? -0.5 : 0.5);
      return;
    }
    if (d.kind === 'kickoff') {
      if (p.anim === 'celebrate' && this.celebrating >= 0) {
        // el goleador corre al córner y los demás van a abrazarle
        const g = this.P[this.celebrating]!;
        if (p.i === g.i) {
          p.tx = this.absX(p.team, PITCH_L - 3);
          p.ty = p.y > PITCH_W / 2 ? PITCH_W - 4 : 4;
        } else {
          const a = p.i * 1.3;
          p.tx = g.x + Math.cos(a) * 1.3;
          p.ty = g.y + Math.sin(a) * 1.3;
        }
        return;
      }
      const s = this.tactic[p.team].slots[p.slot]!;
      p.tx = this.absX(p.team, Math.min(0.47, ROW_DEPTH[s.row]! * 1.5) * PITCH_L);
      p.ty = this.absY(p.team, COL_LAT[s.col]! * PITCH_W);
      return;
    }
    if (d.kind === 'penalty') {
      if (p.pos === 'GK' && !attacking) {
        p.tx = this.absX(d.team, PITCH_L - 0.3);
        p.ty = PITCH_W / 2;
        return;
      }
      // todos fuera del área y de la media luna, alternados; dos defensas del que lanza se quedan atrás
      const k = this.onPitch[p.team].indexOf(p.i);
      if (attacking && this.tactic[p.team].slots[p.slot]!.row <= 1 && p.pos !== 'GK') {
        p.tx = this.absX(d.team, 58);
        p.ty = PITCH_W / 2 + (k % 2 ? 9 : -9);
        return;
      }
      if (p.pos === 'GK') { p.tx = this.absX(p.team, 12); p.ty = PITCH_W / 2; return; }
      const off = (k - 5.2) * 4 + (attacking ? 1 : -1);
      p.tx = this.absX(d.team, PITCH_L - (Math.abs(off) < 8 ? 21 : 17.6) - (k % 2) * 1.2);
      p.ty = PITCH_W / 2 + clamp(off, -21, 21);
      return;
    }
    const wi = d.wall.indexOf(p.i);
    if (wi >= 0) {
      const gx = this.absX(d.team, PITCH_L) - d.x, gy = PITCH_W / 2 - d.y, n = hyp(gx, gy) || 1;
      const o = (wi - (d.wall.length - 1) / 2) * 0.62;
      p.tx = d.x + (gx / n) * 9.15 - (gy / n) * o;
      p.ty = d.y + (gy / n) * 9.15 + (gx / n) * o;
      return;
    }
    if (d.kind === 'corner' || (d.kind === 'freekick' && this.ax(d.team, d.x) > PITCH_L - 35)) {
      const tall = p.info.height >= 183 || p.a.heading >= 70;
      const s = this.tactic[p.team].slots[p.slot]!;
      if (attacking) {
        if (p.pos === 'GK') {
          p.tx = this.absX(p.team, 12);
          p.ty = PITCH_W / 2;
        } else if (tall || s.row >= 4) {
          p.tx = this.absX(d.team, PITCH_L - 6 - (p.i % 5) * 2);
          p.ty = PITCH_W / 2 + ((p.i % 6) - 2.5) * 2.4;
        } else {
          this.offBall(p, true);
          const t = this.absX(p.team, Math.max(this.ax(p.team, p.tx), PITCH_L - 34));
          p.tx = t;
        }
      } else {
        if (p.pos === 'GK') {
          p.tx = this.absX(d.team, PITCH_L - 0.8);
          p.ty = PITCH_W / 2;
        } else if (s.row <= 3 || tall) {
          p.tx = this.absX(d.team, PITCH_L - 5 - (p.i % 4) * 2.5);
          p.ty = PITCH_W / 2 + ((p.i % 7) - 3) * 2.6;
        } else {
          p.tx = this.absX(d.team, PITCH_L - 24);
          p.ty = PITCH_W / 2 + ((p.i % 3) - 1) * 10;
        }
      }
      return;
    }
    this.offBall(p, attacking);
  }

  /** `urg` negativo: solo se está colocando (anda o trota hacia su sitio, sin tirones); positivo: jugada activa. */
  private moveOne(p: RP, dt: number, urg: number) {
    const shape = urg < 0, urgency = Math.abs(urg);
    const e = p.energy / 100;
    let vmax = p.vk * (0.78 + 0.22 * Math.sqrt(e)) * (p.injured ? 0.6 : 1) * (this.owner === p.i ? 0.86 : 1);
    if (this.owner === p.i && p.stun <= 0) {
      // un defensor encima frena la conducción
      const opp = (1 - p.team) as 0 | 1;
      const dir = this.dir(p.team);
      for (const i of this.onPitch[opp]) {
        const q = this.P[i]!;
        const dx = (q.x - p.x) * dir;
        if (dx > -0.5 && dx < 3 && Math.abs(q.y - p.y) < 2.2 && q.stun <= 0) {
          vmax *= 0.55;
          break;
        }
      }
    }
    p.vmax = vmax;
    // el sitio al que va se suaviza: nadie cambia de idea cinco veces por segundo
    const near = MOVE.near && !this.dead && this.ax(p.team, this.bx) < 38 && p.team !== this.possTeam;
    if (p.gx < 0 || !shape) { p.gx = p.tx; p.gy = p.ty; }
    else {
      const k = Math.min(1, dt / (near ? MOVE.tauNear : MOVE.tau));
      p.gx += (p.tx - p.gx) * k;
      p.gy += (p.ty - p.gy) * k;
    }
    let dx = p.gx - p.x, dy = p.gy - p.y;
    const d = hyp(dx, dy);
    const v0 = hyp(p.vx, p.vy);
    let want: number;
    if (shape) {
      const lo = near ? 0.4 : MOVE.lo, hi = near ? 0.9 : MOVE.hi;
      if (p.idle ? d < hi : d < lo) { p.idle = true; want = 0; }
      else { p.idle = false; want = Math.min(vmax * urgency, 0.5 + d * (near ? MOVE.gainNear : MOVE.gain)); }
    } else {
      p.idle = false;
      want = d < 0.4 ? 0 : Math.min(vmax * urgency, d * 1.6);
    }
    // arrancar cuesta más cuanto más rápido se va; frenar o girar, menos
    const acc = shape && !near ? MOVE.acc : p.ak * (want > v0 ? 1 - MOVE.fade * Math.min(1, v0 / vmax) : 1);
    if (p.stun > 0 && p.anim === 'fall') want = 0;
    if (d > 0) {
      dx /= d;
      dy /= d;
    }
    const tvx = dx * want, tvy = dy * want;
    let ax = tvx - p.vx, ay = tvy - p.vy;
    const an = hyp(ax, ay);
    const maxA = acc * dt;
    if (an > maxA) {
      ax = (ax / an) * maxA;
      ay = (ay / an) * maxA;
    }
    p.vx += ax;
    p.vy += ay;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.x = clamp(p.x, -3, PITCH_L + 3);
    p.y = clamp(p.y, -3, PITCH_W + 3);
    const sp = hyp(p.vx, p.vy);
    if (sp > 0.5 && this.owner !== p.i) {
      p.fx = p.vx / sp;
      p.fy = p.vy / sp;
    } else if (sp <= 0.5 && this.owner !== p.i) {
      // mira al balón
      const bx = this.bx - p.x, by = this.by - p.y;
      const bn = hyp(bx, by) || 1;
      p.fx = p.fx * 0.8 + (bx / bn) * 0.2;
      p.fy = p.fy * 0.8 + (by / bn) * 0.2;
    }
    // cansancio: correr gasta, andar recupera un poco
    const intensity = sp / 8;
    p.energy -= dt * (0.0045 + intensity * intensity * 0.0125) * p.ek * (p.pos === 'GK' ? 0.25 : 1);
    p.energy = clamp(p.energy, 10, 100);
    if ((this.stepN + p.i) % 5 === 0) this.tune(p);
    if ((this.stepN + p.i) % 25 === 0 && !p.injured && this.rng.chance(25 * dt * 0.0000012 * (1 + (1 - e) * 4) * (intensity + 0.2))) this.injure(p);
  }

  /* ---------------- peligro (para el modo resumen) ---------------- */
  private updateDanger() {
    let dg = 0, team: 0 | 1 | -1 = -1;
    if (this.ball === 'dead' && this.dead) {
      const d = this.dead;
      const ax = this.ax(d.team, d.x);
      if (d.kind === 'penalty') dg = 1;
      else if (d.kind === 'corner') dg = 0.85;
      else if (d.kind === 'freekick' && ax > PITCH_L - 32) dg = 0.8;
      team = d.team;
    } else if (this.ball === 'flight' && this.flight) {
      const f = this.flight;
      const tm = this.P[f.from]!.team;
      const ax = this.ax(tm, f.ex);
      if (f.kind === 'shot') dg = 1;
      else if (f.kind === 'cross') dg = 0.9;
      else if (f.kind === 'through' && ax > PITCH_L - 35) dg = 0.85;
      else if (ax > PITCH_L - 25) dg = 0.6;
      team = tm;
    } else if (this.ball === 'owned' && this.owner >= 0) {
      const p = this.P[this.owner]!;
      const ax = this.ax(p.team, p.x), ay = this.ay(p.team, p.y);
      const dGoal = hyp(PITCH_L - ax, ay - PITCH_W / 2);
      dg = dGoal < 22 ? 0.95 : dGoal < 32 ? 0.7 : ax > 70 ? 0.4 : 0;
      // contragolpe: pocos defensores por delante
      if (ax > 52 && this.t - this.possSince < 8 && this.defendersBehind(p.team, ax) <= 3) dg = Math.max(dg, 0.8);
      team = p.team;
    }
    // suavizado: sube rápido, baja despacio
    this.danger = dg > this.danger ? dg : this.danger * 0.96 + dg * 0.04;
    if (dg > 0.3) this.dangerTeam = team;
  }

  /* ---------------- repetición y mapa de calor ---------------- */
  private sampleHeat() {
    for (const tm of [0, 1] as const)
      for (const i of this.onPitch[tm]) {
        const p = this.P[i]!;
        const ax = this.ax(tm, p.x), ay = this.ay(tm, p.y);
        const cx = clamp(Math.floor((ax / PITCH_L) * 12), 0, 11), cy = clamp(Math.floor((ay / PITCH_W) * 8), 0, 7);
        p.st.heat[cy * 12 + cx]!++;
      }
  }

  /**
   * El motor corta muchos más balones de los que una web de estadísticas apuntaría como intercepción o despeje
   * (cada toque cuenta): aquí se apunta la parte que sería «de las que se cuentan», unas 10 y 20 por equipo.
   */
  private count(p: RP, k: 'interceptions' | 'clearances', w: number) {
    const f = k === 'interceptions' ? 'ci' : 'cc';
    p[f] += w;
    if (p[f] >= 1) {
      p[f] -= 1;
      p.st[k]++;
    }
  }
  private addRating(p: RP, v: number) {
    p.st.rating += v;
  }
  /** Nota (1-10) al estilo de las webs de estadísticas: parte de 6,5 y suma lo que ha hecho por encima de lo normal en su puesto. */
  private rateOf(p: RP): number {
    const s = p.st;
    const gk = p.pos === 'GK';
    const back = gk || (ROLE[p.role]?.b.back ?? 0) >= 0.9;
    const mins = Math.max(1, (p.exitT ?? this.t) - p.enterT) / 60;
    let r = 6.5 - (EXPECTED[p.pos] ?? 0.6) * Math.min(1.1, mins / 90);
    r += s.goals * (gk ? 1.2 : 0.95) + s.assists * 0.6 + s.key_passes * 0.12 + Math.max(0, s.sot - s.goals) * 0.1 - Math.max(0, s.shots - s.sot) * 0.03;
    r += s.dribbles_ok * 0.07 - (s.dribbles - s.dribbles_ok) * 0.04;
    r += s.tackles_ok * 0.05 + s.interceptions * 0.1 + s.clearances * 0.04 - (s.tackles - s.tackles_ok) * 0.02;
    if (s.passes >= 6) r += (s.passes_ok / s.passes - 0.8) * 1.1;
    r += Math.min(0.3, s.passes_ok * 0.005);
    r -= s.fouls * 0.05 + s.yellow * 0.3 + s.red * 1.4 + s.offsides * 0.05;
    if (gk) r += s.saves * 0.2 - s.conceded * 0.35;
    else if (back) r -= s.conceded * 0.1;
    // lo que no cuentan los números: los momentos importantes (paradas en ocasiones claras, fallos)
    r += (s.rating - 6) * 0.25;
    const gd = this.score[p.team] - this.score[1 - p.team]!;
    r += gd > 0 ? 0.25 : gd < 0 ? -0.2 : 0;
    const conceded = this.score[1 - p.team]!;
    if (back && conceded === 0 && mins >= 60) r += gk ? 0.6 : 0.35;
    if (mins < 20) r = 6.5 + (r - 6.5) * 0.7;
    return Math.round(clamp(r, 3, 10) * 10) / 10;
  }
  /** Nota en directo (misma escala que la final). */
  liveRating(p: RP): number {
    return this.rateOf(p);
  }
  private computeRatings() {
    for (const p of this.P) {
      if (!p.st.started && p.exitT === null && !p.on) continue;
      p.st.rating = this.rateOf(p);
    }
  }

  /* ---------------- cambios y tácticas ---------------- */
  apply(iv: Intervention): string | null {
    const team = iv.team;
    if (iv.sub) {
      if (this.subsLeft[team] <= 0) return 'No quedan cambios.';
      const out = this.P.find((p) => p.info.id === iv.sub!.out && p.team === team && p.on);
      const inn = this.P.find((p) => p.info.id === iv.sub!.in && p.team === team && !p.on && !p.usedSub && p.exitT === null && !p.sentOff);
      if (!out || !inn) return 'Cambio no válido.';
      inn.on = true;
      inn.enterT = this.t;
      inn.slot = out.slot;
      inn.pos = out.pos;
      inn.role = out.role;
      inn.x = PITCH_L / 2;
      inn.y = 0;
      inn.st.pos = inn.pos;
      out.on = false;
      out.usedSub = true;
      out.exitT = this.t;
      inn.usedSub = true;
      if (this.owner === out.i) this.looseBall(out.x, out.y, 0, 0);
      this.onPitch[team] = this.onPitch[team].map((i) => (i === out.i ? inn.i : i));
      this.bench[team] = this.bench[team].filter((i) => i !== inn.i);
      this.tactic[team].slots[inn.slot]!.pid = inn.info.id;
      this.subsLeft[team]--;
      this.stats[team].subs++;
      this.event('sub', team, `Cambio: entra ${inn.info.short}, sale ${out.info.short}`, { pid: inn.info.id, pid2: out.info.id });
      return null;
    }
    if (iv.tactic) {
      // cambio de formación: cada jugador se queda en su hueco (mismo índice)
      const t = this.tactic[team];
      const pidBySlot = t.slots.map((s) => s.pid);
      this.tactic[team] = { ...structuredClone(iv.tactic), slots: iv.tactic.slots.map((s, i) => ({ ...s, pid: pidBySlot[i] ?? null })) };
      for (const i of this.onPitch[team]) {
        const p = this.P[i]!;
        const s = this.tactic[team].slots[p.slot]!;
        p.pos = slotPos(s);
        p.role = s.role;
      }
      this.event('tactic', team, `${this.teams[team].short} cambia a ${iv.tactic.formation}`);
    }
    if (iv.instr) {
      this.tactic[team].instr = { ...this.tactic[team].instr, ...iv.instr };
    }
    return null;
  }

  /** Nueva formación con los jugadores ya colocados (por id) en sus huecos. */
  reform(team: 0 | 1, t: Tactic) {
    const nt = structuredClone(t);
    const before = this.tactic[team].formation;
    this.tactic[team] = { ...nt, instr: { ...this.tactic[team].instr, ...nt.instr } };
    for (const i of this.onPitch[team]) {
      const p = this.P[i]!;
      const si = nt.slots.findIndex((s) => s.pid === p.info.id);
      if (si < 0) continue;
      p.slot = si;
      p.pos = slotPos(nt.slots[si]!);
      p.role = nt.slots[si]!.role;
    }
    if (t.formation !== before) this.event('tactic', team, `${this.teams[team].short} cambia a ${t.formation}`);
  }

  /** Recolocar a un jugador en otro hueco (intercambio con quien lo ocupe). */
  swapSlots(team: 0 | 1, a: number, b: number) {
    const pa = this.onPitch[team].map((i) => this.P[i]!).find((p) => p.slot === a);
    const pb = this.onPitch[team].map((i) => this.P[i]!).find((p) => p.slot === b);
    const sl = this.tactic[team].slots;
    if (pa) {
      pa.slot = b;
      pa.pos = slotPos(sl[b]!);
      pa.role = sl[b]!.role;
    }
    if (pb) {
      pb.slot = a;
      pb.pos = slotPos(sl[a]!);
      pb.role = sl[a]!.role;
    }
    const tmp = sl[a]!.pid;
    sl[a]!.pid = sl[b]!.pid;
    sl[b]!.pid = tmp;
  }

  /** Sugerencias del banquillo (las usa la IA y el entrenador). */
  advice(team: 0 | 1): { kind: 'sub' | 'instr' | 'formation' | 'info'; text: string; why: string; iv?: Intervention; prio: number }[] {
    const out: ReturnType<Match['advice']> = [];
    const min = this.t / 60;
    const gd = this.score[team] + this.agg[team] - this.score[1 - team]! - this.agg[1 - team]!;
    const I = this.tactic[team].instr;
    const opp = (1 - team) as 0 | 1;
    const players = this.onPitch[team].map((i) => this.P[i]!);
    const benchP = this.bench[team].map((i) => this.P[i]!).filter((p) => !p.usedSub && p.exitT === null);
    const pickSub = (out: RP) => {
      let best: RP | null = null, bv = -1;
      for (const b of benchP) {
        const fit = out.pos === 'GK' ? (b.info.positions[0] === 'GK' ? 100 : 0) : b.info.positions[0] === 'GK' ? 0 : b.info.ovr - (b.info.positions.includes(out.pos) ? 0 : 6);
        if (fit > bv) {
          bv = fit;
          best = b;
        }
      }
      return best;
    };
    if (this.subsLeft[team] > 0) {
      for (const p of players) {
        if (p.injured) {
          const s = pickSub(p);
          if (s) out.push({ kind: 'sub', text: `Cambiar a ${p.info.short} por ${s.info.short}`, why: `${p.info.short} está lesionado.`, iv: { team, sub: { out: p.info.id, in: s.info.id } }, prio: 10 });
        }
      }
      if (min >= 55) {
        const tired = players.filter((p) => p.pos !== 'GK' && p.energy < 58).sort((a, b) => a.energy - b.energy);
        for (const p of tired.slice(0, 2)) {
          const s = pickSub(p);
          if (s) out.push({ kind: 'sub', text: `Meter a ${s.info.short} por ${p.info.short}`, why: `${p.info.short} va muy cansado (${Math.round(p.energy)} %).`, iv: { team, sub: { out: p.info.id, in: s.info.id } }, prio: 6 + (58 - p.energy) / 10 });
        }
        const risk = players.filter((p) => p.yellow === 1 && p.a.aggression > 60 && ROLE[p.role]!.b.back >= 0.7);
        for (const p of risk.slice(0, 1)) {
          const s = pickSub(p);
          if (s && min < 80) out.push({ kind: 'sub', text: `Quitar a ${p.info.short} (amarilla) por ${s.info.short}`, why: 'Está amonestado y entra mucho: riesgo de roja.', iv: { team, sub: { out: p.info.id, in: s.info.id } }, prio: 5 });
        }
        const poor = players.filter((p) => p.pos !== 'GK' && this.liveRating(p) < 5.9).sort((a, b) => this.liveRating(a) - this.liveRating(b));
        for (const p of poor.slice(0, 1)) {
          const s = pickSub(p);
          if (s) out.push({ kind: 'sub', text: `Cambiar a ${p.info.short} por ${s.info.short}`, why: `No está en el partido (nota ${this.liveRating(p).toFixed(1)}).`, iv: { team, sub: { out: p.info.id, in: s.info.id } }, prio: 4 });
        }
        if (gd < 0 && min >= 65) {
          const def = players.filter((p) => p.pos !== 'GK' && ROLE[p.role]!.b.back >= 0.9 && this.tactic[team].slots[p.slot]!.row >= 2)[0];
          const att = benchP.filter((b) => ['ST', 'CF', 'LW', 'RW', 'CAM'].includes(b.info.positions[0]!)).sort((a, b) => b.info.ovr - a.info.ovr)[0];
          if (def && att) out.push({ kind: 'sub', text: `Más pólvora: ${att.info.short} por ${def.info.short}`, why: 'Vamos perdiendo: un atacante más.', iv: { team, sub: { out: def.info.id, in: att.info.id } }, prio: 5 + (min - 65) / 10 });
        }
      }
    }
    // instrucciones según el marcador
    if (gd < 0 && min >= 60 && I.mentality < 4) out.push({ kind: 'instr', text: 'Subir la mentalidad a ofensiva', why: 'Hay que ir a por el partido.', iv: { team, instr: { mentality: Math.min(5, I.mentality + 1), tempo: Math.max(I.tempo, 60) } }, prio: 5 });
    if (gd > 0 && min >= 75 && I.mentality > 2) out.push({ kind: 'instr', text: 'Bajar la mentalidad y la línea', why: 'Toca proteger el resultado.', iv: { team, instr: { mentality: Math.max(1, I.mentality - 1), line: Math.min(I.line, 40), timeWasting: true } }, prio: 4 });
    // por dónde nos hacen daño
    const oppXg = this.stats[opp].xg, ourXg = this.stats[team].xg;
    if (min >= 25 && oppXg > ourXg + 0.8 && I.press > 45) out.push({ kind: 'instr', text: 'Juntar líneas y bajar la presión', why: `Nos están generando mucho (xG ${oppXg.toFixed(1)} a ${ourXg.toFixed(1)}).`, iv: { team, instr: { press: Math.max(30, I.press - 20), compact: Math.min(80, I.compact + 20) } }, prio: 3.5 });
    if (min >= 25 && this.stats[team].poss < this.stats[opp].poss * 0.6 && I.passing < 60) out.push({ kind: 'instr', text: 'Jugar más directo y al contragolpe', why: 'No tenemos el balón: aprovechar las transiciones.', iv: { team, instr: { passing: 70, counter: true } }, prio: 2.5 });
    const offs = this.stats[team].offsides;
    if (offs >= 4) out.push({ kind: 'info', text: 'Cuidado con los fueras de juego', why: `Llevamos ${offs}: el rival tira bien la línea.`, prio: 1.5 });
    return out.sort((a, b) => b.prio - a.prio);
  }

  /** La IA (y el entrenador si le delegas) aplica la mejor sugerencia. */
  aiManage(team: 0 | 1) {
    const min = this.t / 60;
    // un entrenador flojo tarda más en darse cuenta de las cosas
    if (!this.rng.chance(clamp(0.35 + (this.teams[team].coach ?? 65) / 130, 0.4, 1))) return;
    const adv = this.advice(team);
    let applied = 0;
    for (const a of adv) {
      if (!a.iv) continue;
      if (a.kind === 'sub' && (a.prio >= 9 || (min >= 58 && a.prio >= 4.5 && applied === 0))) {
        if (!this.apply(a.iv)) applied++;
      } else if (a.kind === 'instr' && a.prio >= 3.5 && this.rng.chance(0.5)) {
        this.apply(a.iv);
        applied++;
      }
      if (applied >= 1) break;
    }
  }

  /** Simula el partido entero de golpe. */
  runToEnd(): MatchResult {
    let guard = 0;
    while (!this.finished && guard++ < 60000) this.step();
    return this.result();
  }

  result(): MatchResult {
    let motm: number | null = null, best = -1;
    for (const p of this.P) if (p.st.minutes > 0 && p.st.rating > best) {
      best = p.st.rating + (this.score[p.team] > this.score[1 - p.team]! ? 0.3 : 0);
      motm = p.info.id;
    }
    const total = this.stats[0].poss + this.stats[1].poss || 1;
    const st: [TeamStats, TeamStats] = [{ ...this.stats[0], poss: Math.round((this.stats[0].poss / total) * 100) }, { ...this.stats[1], poss: Math.round((this.stats[1].poss / total) * 100) }];
    st[0].xg = Math.round(st[0].xg * 100) / 100;
    st[1].xg = Math.round(st[1].xg * 100) / 100;
    return {
      hg: this.score[0], ag: this.score[1], hp: this.pens?.[0] ?? null, ap: this.pens?.[1] ?? null, stats: st,
      players: this.P.filter((p) => p.st.started || p.exitT !== null || p.on).map((p) => ({ id: p.info.id, team: p.team, st: p.st })),
      events: this.events, motm, xgFlow: this.xgFlow,
    };
  }
}

export function simulateMatch(home: MTeamIn, away: MTeamIn, seed: number, knockout = false, agg?: [number, number], neutral = false): MatchResult {
  const m = new Match(home, away, seed, { knockout, agg, neutral });
  return m.runToEnd();
}
