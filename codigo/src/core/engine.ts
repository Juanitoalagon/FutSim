/**
 * Motor de partido posicional. 22 jugadores se mueven por un campo de 105 x 68 m según su formación,
 * su rol y las instrucciones de su equipo. Quien lleva el balón decide (pase, regate, centro, tiro)
 * según sus atributos y lo que ve; los duelos y los tiros se resuelven con sus atributos.
 * El mismo motor sirve para el directo (se ve en el campo) y para simular el resto de partidos.
 */
import { type Attrs, type Foot, POS_ES, type Pos } from './attributes';
import { Rng } from './rng';
import { FORMATION_NAMES, PLANS, type PlanKey, emptySlots, phaseSlots, ROLE, type Instructions, type RoleDef, type Slot, type Tactic, bestAssignment, bestRole, guessFormation, knowsPos, placeValue, slotPos } from './tactics';
import type { Kit } from './clubs';
import { BRAIN, keeper, pickHelp, pickMan, setPiece, think } from './brain';
import { type Prof, fitFor, profile } from './fit';
import { type StyleBonus, styleBonus } from './styles';
import { CLIMA, CLIMA_FX, type Clima } from './weather';

export const PITCH_L = 105;
export const PITCH_W = 68;
const GOAL_HALF = 3.66;
export const DT = 0.2;
const HALF_SECONDS = 45 * 60;
/** Lo que suma de media en 90 minutos un jugador normal de cada puesto: así un 6,8 vale lo mismo de central que de extremo. */
const EXPECTED: Record<string, number> = { GK: 0.8, CB: 0.74, LB: 0.9, RB: 0.83, LWB: 0.74, RWB: 0.85, CDM: 1.18, CM: 1.2, CAM: 1.77, LM: 0.74, RM: 0.73, LW: 0.86, RW: 0.97, ST: 1.04, CF: 1.04 };
export let XG_SCALE = 1.4;
export let HOME_BOOST = 1.035;
/** Peso del encaje táctico (por punto). */
export let FIT_K = 0.012;
export function setFitK(v: number) {
  FIT_K = v;
}
/** Mandos del partido (se afinan con `scripts/ia.ts` y `scripts/realcalib.ts`). */
export const TUNE = {
  /** Entradas por segundo de quien está encima, probabilidad base de ganarlas y de que sean falta. */
  tackle: 0.5, win: 0.6, foul: 0.68,
  /** Peso de los cortes al valorar un pase, imprecisión, controles malos, ganas de tirar y de centrar. */
  cut: 1.1, err: 1.52, touch: 1.3, carry: 0.5, tight: 0.3, pause: 1.5, lose: 0.024, noise: 0.009, lob: 0.4, setup: 0.6, wall: 0.35, back: 0.006, trick: 0.5, take: 0.003, share: 2.7, star: 0.65, shoot: 1.02, cross: 1,
};
/** Ajustes de cómo se mueven (ver `scripts/movimiento.ts`). */
export const MOVE = { tau: 1.3, tauNear: 0.4, lo: 0.9, hi: 2.8, gain: 0.34, gainNear: 0.9, acc: 3, fade: 0.45, near: true };
export let DAY_FORM = 0.02;
export function setHomeBoost(v: number) {
  HOME_BOOST = v;
}
export let ATTR_COMPRESS = 0.38;
/**
 * Calibración según el origen de las plantillas: las de EA FC tienen atributos más altos y más
 * dispersos que las inventadas, así que el motor comprime más y exige más a los tiros.
 */
export type Calibration = 'ficticio' | 'real';
export function setCalibration(c: Calibration) {
  if (c === 'real') {
    XG_SCALE = 1.22;
    ATTR_COMPRESS = 0.21;
    DAY_FORM = 0.05;
  } else {
    DAY_FORM = 0.02;
    ATTR_COMPRESS = 0.38;
    XG_SCALE = 1.4;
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
  /** Cansancio acumulado (0-100): más riesgo de lesión y se funde antes. */
  load?: number;
  ovr: number;
  /** Lo que le queda por crecer (potencial menos media): a los que más, minutos cuando el partido lo permite. */
  grow?: number;
  face?: number;
  nat?: string;
  morale?: number;
  form?: number;
  skin?: number;
  hair?: number;
  /** Filigranas (1-5): qué regates se atreve a hacer. */
  skill?: number;
  /** PlayStyles (EA) del jugador; los «+» van con el sufijo '+'. */
  styles?: string[];
}

/** Con mucha carga encima, más lesiones: a 60 de cansancio, el doble y pico. */
/** Tras irse de uno: lo que tarda en levantar la cabeza (cerca del área, antes: es el momento de tirar o darla). */
const dribbleOut = (ax: number) => (ax > 84 ? 0.35 : 0.6);
const tiredRisk = (p: { info: MPlayerIn; sb: StyleBonus }) => (0.75 + ((p.info.load ?? 0) / 48) ** 2) * (1 + p.sb.injury);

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
  /** Cómo llega de verdad el equipo esta temporada: [ataque, defensa], en tanto por uno. */
  tilt?: [number, number];
  /** El tiempo que hace (solo se mira el del equipo local). */
  clima?: Clima;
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
  /** Lo que decide la cabeza (`brain.ts`): prisa, si solo se coloca, qué está haciendo, a quién marca, su ajuste de sitio y el descanso entre desmarques. */
  urg: number;
  shape: boolean;
  job: string;
  mk: number;
  ox: number;
  oy: number;
  /** Es de los que se ofrecen al que lleva el balón. */
  near: boolean;
  rest: number;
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
  /** Tipo de desmarque (0 a la espalda, 1 amago y ruptura, 2 pared, 3 dobla) y hacia dónde fue el último, para variar. */
  runK: number;
  runD: number;
  /** Movimiento de apoyo: lo que queda, adónde y cuál. */
  mv: number;
  mvX: number;
  mvY: number;
  mvK: string;
  /** Arrancada tras irse de uno: acelera más un instante. */
  burst: number;
  /** Último regate que hizo (para no repetirse) y desde cuándo puede volver a encarar. */
  lastTrick: TrickKey | '';
  dare: number;
  /** Veces que se ha ido de alguien hace poco (se va olvidando) y de quién fue la última. */
  hot: number;
  foe: number;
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

/* ---------------- regates ---------------- */
export type TrickKey = 'amago' | 'recorte' | 'bicicleta' | 'ritmo' | 'cano' | 'ruleta' | 'autopase';
/** `T`, lo que dura la finta; `ang`, por dónde sale; `min`, filigranas que hacen falta; `mod`, lo difícil que es; `out`, cuánto deja sentado al defensa. */
export const TRICKS: Record<TrickKey, { name: string; T: number; ang: number; min: number; mod: number; out: number; fast?: boolean }> = {
  amago: { name: 'Amago', T: 0.6, ang: 48, min: 1, mod: 0, out: 0.8 },
  recorte: { name: 'Recorte', T: 0.4, ang: 62, min: 1, mod: 0, out: 0.7 },
  bicicleta: { name: 'Bicicleta', T: 0.8, ang: 34, min: 3, mod: 0.02, out: 0.75 },
  ritmo: { name: 'Arrancada', T: 0.6, ang: 20, min: 1, mod: 0, out: 0.55, fast: true },
  cano: { name: '¡Caño!', T: 0.4, ang: 10, min: 2, mod: -0.12, out: 1.2 },
  ruleta: { name: 'Ruleta', T: 0.6, ang: 42, min: 4, mod: 0, out: 0.8 },
  autopase: { name: 'Autopase', T: 0.2, ang: 14, min: 1, mod: -0.02, out: 0.5, fast: true },
};
/** Regate en marcha: primero la finta (`go` falso) y, si pica, la salida por el otro lado. */
interface Trick { by: number; to: number; k: TrickKey; t: number; side: number; go: boolean; gx: number; gy: number }

/** Lo que se ve del rival desde el banquillo. */
export interface Read { f: string; up: number; back: number; mid: number; ment: number; press: number; line: number; focus: string }
/** Cambios pedidos desde el banquillo: parejas [sale, entra] y cómo queda el equipo. */
export interface Order { subs: [number, number][]; t: Tactic | null }
export interface Double { help: number; par: number; to: number }

export type EvKind =
  | 'goal' | 'shot_saved' | 'shot_wide' | 'shot_blocked' | 'post' | 'corner' | 'foul' | 'yellow' | 'red' | 'sub' | 'offside'
  | 'injury' | 'half' | 'full' | 'kickoff' | 'penalty' | 'pen_miss' | 'chance' | 'freekick' | 'tactic' | 'save_big' | 'info' | 'skill';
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
  /** Efecto: metros que se separa de la recta a mitad de camino (+ rosca de derecha, − de izquierda). */
  curl?: number;
  /** Cómo le ha pegado, para contarlo. */
  how?: string;
  /** Rozamiento: 0 = velocidad constante; más = sale fuerte y llega frenado. */
  k: number;
  /** Quien disputa el balón por arriba con el receptor. */
  duel?: number;
  /** Hasta dónde llega la estirada del portero. */
  gx?: number;
  gy?: number;
  /** Rivales que ya han intentado cortarlo, y quién tapa el tiro. */
  tried?: number[];
  by?: number;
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
  /** Sitio de cada uno en córners y faltas laterales. */
  spots?: Record<number, [number, number]>;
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
  /** Cómo quedan todos después del cambio (puestos con su jugador). */
  slots?: Slot[];
  /** Plan rápido que se pone (para saber cuál está puesto). */
  plan?: PlanKey;
}

/** Cuánto se nota la velocidad punta: con el juego resuelto a carreras, poco ya es mucho. */
const SPEED = 0.31;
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
const OX = new Float64Array(16), OY = new Float64Array(16), OV = new Float64Array(16);
/** Saque de centro: profundidad de cada línea en su campo. */
const KICK = [0.03, 0.22, 0.31, 0.375, 0.44, 0.485];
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

/** Lo que vale tener el balón en un punto (goles esperados de aquí a unos segundos): con esto se comparan pase, conducción y tiro. */
export function worth(ax: number, ay: number): number {
  const d = hyp(PITCH_L - ax, Math.abs(ay - PITCH_W / 2) * 1.3);
  return 0.003 + 0.013 * Math.pow(clamp(ax, 0, PITCH_L) / PITCH_L, 1.5) + 0.33 * Math.exp(-d / 9);
}
/** Con sitio se puede pensar y girarse; con uno encima, la misma posición vale mucho menos. */
const room = (d: number) => TUNE.tight + (1 - TUNE.tight) * clamp(d / 5.5, 0, 1);
const passSpeed = (L: number, long: boolean) => (long ? 18 + L * 0.08 : 12.5 + L * 0.2);
/** Desviación de un pase por metro recorrido. */
/** `direct`: jugar muy directo se paga en precisión; en corto se afina. */
const passSigma = (skill: number, pressure: number, long: boolean, direct = 0.5) => (1 + (direct - 0.5) * 0.5) * TUNE.err * (0.01 + clamp(1 - skill / 100, 0, 0.6) * 0.085) * (1 + pressure * 0.7) * (long ? 1.35 : 1);

/** Probabilidad de gol de un tiro (sin contar la calidad del tirador ni del portero). */
export function baseXg(ax: number, ay: number, header = false): number {
  const dx = Math.max(0.5, PITCH_L - ax);
  const dy = ay - PITCH_W / 2;
  const a1 = Math.atan2(dy - GOAL_HALF, dx), a2 = Math.atan2(dy + GOAL_HALF, dx);
  const theta = Math.abs(a2 - a1);
  let xg = 0.62 * Math.pow(theta, 2.3) * XG_SCALE * (header ? 0.31 : 1 - 0.3 * clamp((hyp(dx, dy) - 15) / 6, 0, 1));
  return clamp(xg, 0.008, 0.72);
}

/** Posición del balón en un vuelo (u: 0 a 1). La usa también la vista para dibujar entre pasos. */
/** Lo que se desvía de la recta un balón con efecto: sale abierto y vuelve. */
export function bend(f: { sx: number; sy: number; ex: number; ey: number; curl?: number }, w: number): [number, number] {
  if (!f.curl) return [0, 0];
  const dx = f.ex - f.sx, dy = f.ey - f.sy, k = (f.curl * 4 * w * (1 - w)) / (Math.hypot(dx, dy) || 1);
  return [-dy * k, dx * k];
}
export function flightAt(f: { sx: number; sy: number; sz: number; ex: number; ey: number; ez: number; peak: number; k: number; curl?: number }, u: number): [number, number, number] {
  const w = u + f.k * u * (1 - u), [cx, cy] = bend(f, w);
  return [f.sx + (f.ex - f.sx) * w + cx, f.sy + (f.ey - f.sy) * w + cy, Math.max(0, f.sz + (f.ez - f.sz) * u + f.peak * 4 * u * (1 - u))];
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
  /** Desde cuándo la lleva el que la lleva, si la está aguantando y a qué ritmo conduce. */
  ownSince = 0;
  private hold = false;
  private carryU = 0.8;
  bvz = 0;
  private nextAi = 0;
  private heatTick = 0;
  /** Qué tiempo hace y lo que cambia en el juego. */
  clima: Clima = 'sol';
  private fxC = CLIMA_FX.sol;
  private pendingCard: number | null = null;
  messages: string[] = [];

  constructor(home: MTeamIn, away: MTeamIn, seed: number, opts?: { knockout?: boolean; dt?: number; agg?: [number, number]; neutral?: boolean }) {
    this.teams = [home, away];
    this.clima = home.clima ?? 'sol';
    this.fxC = CLIMA_FX[this.clima];
    if (CLIMA[this.clima].what) this.event('info', -1, `${CLIMA[this.clima].name}. ${CLIMA[this.clima].what}`);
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
    this.refit();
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
    const sb = styleBonus(info.styles);
    const p: RP = {
      i: this.P.length, ci: 0.5, cc: 0.5, gx: -1, gy: -1, ch: false, idle: true, team, info, a: info.attrs, x: PITCH_L / 2, y: PITCH_W / 2, vx: 0, vy: 0, tx: 0, ty: 0, fx: team === 0 ? 1 : -1, fy: 0,
      on, slot: -1, pos: info.positions[0] ?? 'CM', role: 'cm', energy: clamp(info.condition, 40, 100), stun: 0, run: 0, runX: 0, runY: 0, runK: 0, runD: 99, mv: 0, mvX: 0, mvY: 0, mvK: '', burst: 0, lastTrick: '', dare: 0, hot: 0, foe: -1,
      yellow: 0, sentOff: false, injured: false, usedSub: false, anim: null, animT: 0, st: newStats(), enterT: on ? 0 : -1, exitT: null,
      vmax: 7,
      urg: 0.5, shape: true, job: '', mk: -1, ox: 0, oy: 0, rest: 0, near: false,
      c: compress(info.attrs), mt: 1, mp: 1, mood: moodOf(info),
      vk: 5.2 + ((70 + (info.attrs.sprint_speed - 70) * SPEED) / 99) * 3.8,
      ak: 3 + ((70 + (info.attrs.acceleration + sb.accel - 70) * SPEED * 1.2) / 99) * 4.5,
      ek: (1.55 - (info.attrs.stamina + sb.stamina) / 100) * 1.15 * (1 + Math.max(0, (info.load ?? 0) - 25) * 0.004),
      rk: '', R: ROLE.cm!,
      sb,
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
    const k = (p.injured ? 0.8 : 1) * (p.team === 0 && !this.neutral ? HOME_BOOST : 1) * this.dayForm[p.team] * p.mood * (1 + this.edge[p.team][this.possTeam === p.team ? 0 : 1]);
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
  /** Lo que da o quita el encaje de las dos tácticas: [ataque, defensa] de cada equipo, en tanto por uno. */
  edge: [[number, number], [number, number]] = [[0, 0], [0, 0]];
  /** Cómo encaja lo que hace cada uno contra lo que hace el otro. Se rehace cada minuto: cambios, expulsados, órdenes… */
  private refit() {
    const pr = ([0, 1] as const).map((tm) => profile(this.tactic[tm], this.onPitch[tm].map((i) => this.P[i]!.info))) as [Prof, Prof];
    for (const tm of [0, 1] as const) {
      const f = fitFor(pr[tm], pr[(1 - tm) as 0 | 1]);
      const k = this.teams[tm].tilt ?? [0, 0];
      this.edge[tm] = [clamp(f.att, -6, 6) * FIT_K + k[0], clamp(f.def, -6, 6) * FIT_K + k[1]];
    }
  }

  /* ---------------- colocación ---------------- */
  private placeForKickoff(team: 0 | 1) {
    for (const tm of [0, 1] as const)
      for (const i of this.onPitch[tm]) {
        const p = this.P[i]!;
        const s = this.tactic[tm].slots[p.slot]!;
        const depth = KICK[s.row]! - (tm !== team && s.row >= 4 && s.col === 2 ? 0.088 : 0);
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
      this.refit();
      this.cool();
      for (const tm of [0, 1] as const) this.read[tm] ??= this.look((1 - tm) as 0 | 1);
      for (const tm of [0, 1] as const) { const w = this.man[tm]; if (Math.floor(this.t / 60) % 6 === 0 || (w && (!this.P[w.by]!.on || !this.P[w.to]!.on))) this.remark(tm); }
      // mira el banquillo cada tres minutos (o si hay un lesionado)
      for (const tm of [0, 1] as const) if (this.teams[tm].ai && ((Math.floor(this.t / 60) + tm) % 3 === 0 || this.onPitch[tm].some((i) => this.P[i]!.injured))) this.aiDue[tm] = this.aiDue[tm] || this.t;
      this.waves.push([this.t, this.stats[0].xg, this.stats[1].xg, this.stats[0].shots, this.stats[1].shots, this.stats[0].poss, this.stats[1].poss]);
      if (this.waves.length > 16) this.waves.shift();
      if (Math.floor(this.t / 60) % 5 === 0) this.xgFlow.push([Math.round(this.t / 60), this.stats[0].xg, this.stats[1].xg]);
    }
    // los cambios (los de cada entrenador y los que pides tú) se hacen siempre con el juego parado
    if (this.dead) for (const tm of [0, 1] as const) if (this.orders[tm]) this.runOrder(tm);
    for (const tm of [0, 1] as const) if (this.aiDue[tm] && this.dead) {
      this.aiDue[tm] = 0;
      if (this.teams[tm].ai && !this.finished) this.aiManage(tm);
    }
    this.checkClock();
  }
  /** El entrenador repasa si hay que poner (o quitar) una marca al hombre. */
  private remark(tm: 0 | 1) {
    const old = this.man[tm], w = pickMan(this, tm);
    this.man[tm] = w;
    if (w && (!old || old.to !== w.to || old.by !== w.by)) this.event('tactic', tm, `${this.P[w.by]!.info.short}, al hombre con ${this.P[w.to]!.info.short}`, { pid: this.P[w.by]!.info.id, pid2: this.P[w.to]!.info.id });
  }
  /** Minuto a minuto, el último cuarto de hora: quién genera, quién tira y quién la tiene. */
  private waves: number[][] = [];
  /** Cómo va el último cuarto de hora para este equipo: diferencia de peligro y de tiros, y su parte de balón. */
  recent(team: 0 | 1): { xg: number; shots: number; poss: number; min: number } {
    const a = this.waves[0];
    if (!a) return { xg: 0, shots: 0, poss: 0.5, min: 0 };
    const o = 1 - team, s = this.stats, d = (k: number, now: number) => now - a[k]!;
    const mine = d(5 + team, s[team].poss), his = d(5 + o, s[o as 0 | 1].poss);
    return { xg: d(1 + team, s[team].xg) - d(1 + o, s[o as 0 | 1].xg), shots: d(3 + team, s[team].shots) - d(3 + o, s[o as 0 | 1].shots), poss: mine / (mine + his || 1), min: (this.t - a[0]!) / 60 };
  }
  /** Si su entrenador se ha lanzado (o encerrado) por cómo iba el marcador, para deshacerlo cuando cambia. */
  private pushed: [number, number] = [0, 0];
  private tried: [Record<string, number>, Record<string, number>] = [{}, {}];
  /** Desde cuándo quiere tocar algo el entrenador de cada equipo (0: nada). */
  private aiDue: [number, number] = [0, 0];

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
        this.reserveT = 2.4;
        const v = clamp(d * 0.75, 1.5, 9);
        this.bvx = (dx / d) * v;
        this.bvy = (dy / d) * v;
        this.bvz = 0;
        return;
      }
    }
    this.reserve = -1;
    this.ball = 'owned';
    if (this.possTeam !== p.team) {
      this.possTeam = p.team;
      this.possSince = this.t;
      this.lastPasser = -1;
      this.lastPasser2 = -1;
      this.startBreak(p);
    }
    this.owner = p.i;
    this.ownSince = this.t;
    this.lastTouch = p.i;
    this.lastTeam = p.team;
    this.flight = null;
    p.run = 0;
    const I = this.tactic[p.team].instr;
    const ax = this.ax(p.team, p.x), nd = this.nearestOpp((1 - p.team) as 0 | 1, p.x, p.y, true);
    this.decideIn = TUNE.pause * (nd > 7 ? 1.7 : nd > 4 ? 1.2 : 0.8) * (0.75 + this.rng.next()) * (1.2 - I.tempo / 250) * (p.pos === 'GK' ? 2.6 : 1) * (ax > 78 ? 0.75 : 1) * (this.brk[p.team] > this.t ? 0.6 : 1);
    // el de la pared ya está corriendo: hay que devolvérsela pronto
    if (this.lastPasser >= 0 && this.lastPasser !== p.i && this.P[this.lastPasser]!.run > 0) this.decideIn = Math.min(this.decideIn, 0.3);
  }

  /** Regate en marcha y último gesto que se enseña en el campo. */
  trick: Trick | null = null;
  flash: { pid: number; text: string; n: number } | null = null;
  /** Quién ha soltado el balón y sigue corriendo a por la devolución. */
  private wall = -1;
  /** Paredes que han salido, por equipo. */
  walls: [number, number] = [0, 0];

  /** ¿Le están haciendo un dos contra uno ahora mismo? */
  private doubled(p: RP) {
    const w = this.two[(1 - p.team) as 0 | 1];
    if (!w || w.to !== p.i) return false;
    const h = this.P[w.help]!;
    return h.on && hyp(h.x - p.x, h.y - p.y) < 5;
  }

  /** Encara a su par: elige un regate de los suyos, según dónde está, el hueco que hay y quién tiene delante. */
  private startTrick(p: RP, d: RP) {
    const team = p.team, opp = (1 - team) as 0 | 1, ax = this.ax(team, p.x), ay = this.ay(team, p.y), sk = p.info.skill ?? 2;
    const wide = Math.abs(ay - PITCH_W / 2) > 17, base = Math.atan2((PITCH_W / 2 - ay) * clamp((ax - 55) / 45, 0.05, 1), PITCH_L - ax + 2);
    // sitio que hay por cada lado una vez superado
    const gap = (a: number, l: number) => {
      const x = ax + Math.cos(a) * l, y = ay + Math.sin(a) * l;
      if (y < 0.8 || y > PITCH_W - 0.8 || x > PITCH_L - 0.8) return -1;
      let m = 8;
      for (const i of this.onPitch[opp]) { const q = this.P[i]!; if (q !== d && q.pos !== 'GK') m = Math.min(m, hyp(this.ax(team, q.x) - x, this.ay(team, q.y) - y)); }
      return m;
    };
    const dg = hyp(PITCH_L - ax, ay - PITCH_W / 2), dv = hyp(d.vx, d.vy), pace = (p.a.acceleration * 0.6 + p.a.sprint_speed * 0.4) - (d.a.acceleration * 0.5 + d.a.sprint_speed * 0.5);
    let k: TrickKey = 'recorte', side = 1, bv = -9;
    for (const key of Object.keys(TRICKS) as TrickKey[]) {
      const T = TRICKS[key];
      if (sk < T.min) continue;
      const rad = (T.ang * Math.PI) / 180, l = T.fast ? 7 : 4.5, a = gap(base + rad, l), b = gap(base - rad, l), g = Math.max(a, b);
      if (g < 1.6) continue;
      let v = Math.min(g, 6) * 0.13 + this.rng.next() * 1.1 - (p.lastTrick === key ? 0.55 : 0);
      if (key === 'amago') v += dg < 24 ? 0.9 : -2;
      if (key === 'recorte') v += (wide ? 0.25 : 0.1) + (dv > 3 ? 0.3 : 0);
      if (key === 'bicicleta') v += (wide ? 0.25 : 0.05) + (sk - 3) * 0.12;
      if (key === 'ritmo') v += clamp(pace / 22, -0.5, 0.5) + (g > 5 ? 0.15 : -0.3);
      if (key === 'autopase') v += clamp(pace / 16, -0.7, 0.6) + (g > 6.5 && PITCH_L - ax > 14 ? 0.15 : -0.8);
      if (key === 'cano') v += (dv < 2 ? 0.35 : -0.3) + (sk - 3) * 0.12;
      if (key === 'ruleta') v += (sk - 4) * 0.2 + (dv > 2 ? 0.25 : -0.1);
      if (v > bv) { bv = v; k = key; side = a > b ? 1 : -1; }
    }
    const a = base + side * ((TRICKS[k].ang * Math.PI) / 180), dir = this.dir(team);
    this.trick = { by: p.i, to: d.i, k, t: TRICKS[k].T, side, go: false, gx: Math.cos(a) * dir, gy: Math.sin(a) * dir };
    this.hold = false;
    p.lastTrick = k;
    p.dare = this.t + 2.2;
    this.carryDir(p);
  }
  /** Se resuelve la finta: el defensa pica (y se queda atrás), la roba, hace falta o aguanta de pie. */
  private endTrick(p: RP, d: RP, tr: Trick) {
    const T = TRICKS[tr.k], c = p.c, e = d.c, m = p.mt, f = p.mp;
    const A = tr.k === 'amago' ? (c.finishing * 0.35 + c.composure * 0.3 + c.ball_control * 0.35) * m : tr.k === 'recorte' ? c.agility * 0.5 * f + (c.dribbling * 0.35 + c.balance * 0.15) * m
      : tr.k === 'bicicleta' ? c.dribbling * 0.65 * m + c.agility * 0.35 * f : tr.k === 'ritmo' ? (c.acceleration * 0.6 + c.sprint_speed * 0.2) * f + c.dribbling * 0.2 * m
      : tr.k === 'cano' ? (c.dribbling * 0.5 + c.ball_control * 0.5) * m : tr.k === 'ruleta' ? (c.ball_control * 0.55 + c.balance * 0.25) * m + c.agility * 0.2 * f : (c.sprint_speed * 0.6 + c.acceleration * 0.4) * f;
    const D = T.fast ? (e.sprint_speed * 0.4 + e.acceleration * 0.25) * d.mp + e.def_awareness * 0.35 * d.mt : (e.def_awareness * 0.4 + e.standing_tackle * 0.35) * d.mt + (e.agility * 0.1 + e.reactions * 0.15) * d.mp;
    let cover = 0;
    for (const i of this.onPitch[d.team]) { const q = this.P[i]!; if (q !== d && q.pos !== 'GK' && hyp(q.x - p.x - tr.gx * 3, q.y - p.y - tr.gy * 3) < 3.5) cover++; }
    const pd = clamp(TUNE.trick + T.mod + ((A + p.sb.dribble) - (D + d.sb.tackle)) / 100 * 1.25 + ((p.info.skill ?? 2) - 3) * 0.03 - cover * 0.08 - (this.doubled(p) ? 0.12 : 0), 0.12, 0.82);
    if (this.rng.chance(pd)) {
      p.st.dribbles++;
      p.st.dribbles_ok++;
      this.addRating(p, tr.k === 'cano' || tr.k === 'ruleta' ? 0.07 : 0.055);
      this.addRating(d, -0.04);
      this.beaten(p, d);
      // se ha ido con la finta: da un paso hacia el lado que no era
      d.stun = T.out * (0.75 + this.rng.next() * 0.35) * (1.25 - (e.reactions * d.mt) / 200);
      d.vx = d.vx * 0.3 + tr.gy * tr.side * this.dir(p.team) * 1.6;
      d.vy = d.vy * 0.3 - tr.gx * tr.side * this.dir(p.team) * 1.6;
      p.burst = 0.8;
      tr.go = true;
      tr.t = tr.k === 'autopase' ? 1 : 0.8;
      this.decideIn = dribbleOut(this.ax(p.team, p.x));
      this.flash = { pid: p.i, text: T.name, n: this.stepN };
      const ax = this.ax(p.team, p.x), s = p.info.short, o = d.info.short;
      if (tr.k === 'cano') this.event('skill', p.team, `¡Caño de ${s} a ${o}!`, { pid: p.info.id, pid2: d.info.id });
      else if (tr.k === 'ruleta') this.event('skill', p.team, `Ruleta de ${s}, que deja atrás a ${o}`, { pid: p.info.id, pid2: d.info.id });
      else if (ax > 84) this.event('skill', p.team, tr.k === 'amago' ? `${s} amaga el tiro y sienta a ${o}` : tr.k === 'recorte' ? `Recorte de ${s} a ${o} cerca del área` : tr.k === 'bicicleta' ? `Bicicleta de ${s}: se va de ${o}` : `${s} deja atrás a ${o} en velocidad`, { pid: p.info.id, pid2: d.info.id });
      return;
    }
    this.trick = null;
    // le aguanta: sigue delante y hay que buscar otra cosa
    if (this.rng.chance(0.42)) { p.st.dribbles++; this.addRating(p, -0.015); this.decideIn = Math.min(this.decideIn, 0.12); return; }
    this.tackle(d, p, false, 0.16);
  }

  /** Contragolpe en marcha: hasta cuándo dura el de cada equipo (se corta si se pierde, se frena o el rival ya ha vuelto). */
  brk: [number, number] = [-1, -1];
  /** Marcaje al hombre de cada equipo: quién (`by`) a quién (`to`). */
  man: [{ by: number; to: number } | null, { by: number; to: number } | null] = [null, null];
  /** Dos contra uno de cada equipo: quién ayuda (`help`) al que está sufriendo (`par`) con quién (`to`). */
  two: [Double | null, Double | null] = [null, null];
  /** Se ha ido de uno: si ya van unas cuantas, el rival le pone dos encima. */
  private beaten(p: RP, d: RP) {
    p.hot++;
    p.foe = d.i;
    const tm = d.team, w = this.two[tm], slow = clamp((70 - (this.teams[tm].coach ?? 65)) * 0.03, -0.4, 0.9);
    if (w && w.to === p.i) return;
    if (this.t > 88 * 60 || p.hot < BRAIN.two + slow || (w && this.P[w.to]!.hot >= p.hot)) return;
    const n = pickHelp(this, tm, p, d);
    if (!n) return;
    this.two[tm] = n;
    this.event('tactic', tm, `2 contra 1 a ${p.info.short}: ayuda ${this.P[n.help]!.info.short}`, { pid: this.P[n.help]!.info.id, pid2: p.info.id });
  }
  /** Cada minuto se olvida un poco lo que ha pasado; cuando deja de hacer daño, se quita la ayuda. */
  private cool() {
    for (const p of this.P) if (p.hot > 0) p.hot *= 0.95;
    for (const tm of [0, 1] as const) {
      const w = this.two[tm];
      if (!w) continue;
      const p = this.P[w.to]!;
      if (!p.on || !this.P[w.help]!.on || p.hot < 1 || this.tactic[tm].instr.double === 'no') this.two[tm] = p.on && p.hot >= 1 && this.tactic[tm].instr.double !== 'no' ? pickHelp(this, tm, p, this.P[w.par]!) : null;
      else if (!this.P[w.par]!.on && p.foe >= 0) w.par = p.foe;
    }
  }
  /** Rivales de campo entre el balón y su portería. */
  private ahead(tm: 0 | 1, ax: number): number {
    let n = 0;
    for (const i of this.onPitch[(1 - tm) as 0 | 1]) { const q = this.P[i]!; if (q.pos !== 'GK' && this.ax(tm, q.x) > ax + 1) n++; }
    return n;
  }
  private startBreak(p: RP) {
    const tm = p.team, ax = this.ax(tm, p.x);
    this.brk = [-1, -1];
    if (this.dead || p.pos === 'GK' || ax < 14 || ax > 74) return;
    if (this.ahead(tm, ax) <= (this.tactic[tm].instr.counter ? 6 : 5)) this.brk[tm] = this.t + 9;
  }

  private updateOwned(dt: number) {
    const p = this.P[this.owner]!;
    const gkHands = p.pos === 'GK' && this.ax(p.team, p.x) < 16.5;
    const tr = this.trick;
    if (tr) {
      const d = this.P[tr.to]!, l = hyp(d.x - p.x, d.y - p.y);
      tr.t -= dt;
      if (tr.by !== p.i || !d.on) this.trick = null;
      else if (!tr.go && (l > 4.2 || d.stun > 0)) this.trick = null;
      else if (tr.t <= 0) { if (tr.go) this.trick = null; else { this.endTrick(p, d, tr); if (this.ball !== 'owned' || this.owner !== p.i) return; } }
    }
    const feint = this.trick && !this.trick.go ? this.trick : null;
    if (this.brk[p.team] > this.t && this.stepN % 3 === 0) { const ax = this.ax(p.team, p.x); if (ax > 93 || this.ahead(p.team, ax) >= 8) this.brk[p.team] = -1; }
    {
      // el balón va al pie con su propia velocidad (no se pega de golpe)
      // en el caño y el autopase el balón va por delante y se corre a por él
      const t1 = this.trick, far = t1 && t1.go && (t1.k === 'cano' || t1.k === 'autopase') ? Math.sin(Math.PI * clamp(t1.t / 0.9, 0, 1)) * (t1.k === 'cano' ? 1.7 : 2.6) : 0;
      const ex = p.x + p.fx * ((gkHands ? 0.3 : 0.55) + far) - this.bx, ey = p.y + p.fy * ((gkHands ? 0.3 : 0.55) + far) - this.by;
      const d = hyp(ex, ey);
      const m = d > 0 ? Math.min(1, ((p.vmax + 6) * dt) / d) : 1;
      this.bx += ex * m;
      this.by += ey * m;
      const z = gkHands ? 1.05 : 0;
      this.bz += (z - this.bz) * 0.6;
    }
    // presión: solo entra quien está encima
    const opp = (1 - p.team) as 0 | 1;
    let near: RP | null = null, nd = 99, gkd = 99, keeper: RP | null = null;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (q.stun > 0) continue;
      const d = hyp(q.x - p.x, q.y - p.y);
      if (q.pos === 'GK') { gkd = d; keeper = q; continue; }
      if (d < nd) {
        nd = d;
        near = q;
      }
    }
    if (!gkHands) {
      // el portero se le echa encima
      if (keeper && gkd < 1.5 && this.ax(p.team, p.x) > PITCH_L - 20 && this.rng.chance(2.6 * dt)) {
        const w = clamp(0.56 + (keeper.a.gk_reflexes - ((p.c.dribbling * p.mt) + (p.c.composure * p.mt)) / 2) / 140, 0.3, 0.8);
        keeper.anim = 'dive';
        keeper.animT = 0.8;
        if (this.rng.chance(w)) {
          this.addRating(keeper, 0.2);
          keeper.st.saves++;
          this.stats[opp].saves++;
          this.giveBall(keeper, true);
          this.decideIn = 2.5 + this.rng.next() * 2;
        } else {
          keeper.stun = 1.3;
          this.addRating(p, 0.1);
          this.decideIn = 0.2;
        }
        return;
      }
      if (near && nd < 1.55) {
        const I = this.tactic[opp].instr;
        const side = this.ax(opp, near.x) <= this.ax(opp, p.x) + 0.35; // está entre el balón y su portería
        const fresh = this.t - this.ownSince < 0.7 ? 1.3 : 1;
        // cerca de su área se aguanta más antes de entrar
        const calm = this.ax(opp, p.x) < 30 && this.ax(opp, p.x) > 13 ? 0.65 : 1;
        const rate = TUNE.tackle * calm * (side ? 1 : 0.5) * fresh * (0.9 + (I.press / 100) * 0.2 + (I.tackling === 'duro' ? 0.25 : I.tackling === 'suave' ? -0.2 : 0));
        if (!(feint && near.i === feint.to) && this.rng.chance(rate * dt)) {
          this.tackle(near, p, !side);
          return;
        }
      }
    }
    // con la finta a medias no se piensa en otra cosa
    if (feint) return;
    if (!gkHands && this.mustShoot(p, nd)) return this.shoot(p);
    this.decideIn -= dt;
    const pressure = near ? clamp((4.5 - nd) / 3.5, 0, 1) : 0;
    // si ve que se le echan encima, decide ya
    if (near && nd < 5.5 && this.decideIn > 0.45 && !gkHands && hyp(near.vx, near.vy) > 2.2) this.decideIn = Math.min(this.decideIn, 0.3 + (1 - (p.c.vision * p.mt) / 100) * 0.9);
    if (pressure > 0.6) this.decideIn -= dt * 0.8;
    if (this.decideIn <= 0) this.decide(p, pressure, nd);
  }

  /** Entrada: `behind`, cuando se le va por detrás (más falta y menos éxito). */
  private tackle(d: RP, c: RP, behind = false, edge0 = 0) {
    this.trick = null;
    const I = this.tactic[d.team].instr;
    d.st.tackles++;
    this.stats[d.team].tackles++;
    const tk = ((d.c.standing_tackle * d.mt) * 0.45 + (d.c.def_awareness * d.mt) * 0.3 + (d.c.sliding_tackle * d.mt) * 0.1 + (d.c.strength * d.mp) * 0.15) + d.sb.tackle;
    const dr = ((c.c.dribbling * c.mt) * 0.4 + (c.c.ball_control * c.mt) * 0.25 + (c.c.agility * c.mp) * 0.15 + (c.c.balance * c.mp) * 0.1 + (c.c.strength * c.mp) * 0.1) + c.sb.dribble + c.sb.pressed * 0.4;
    const hard = I.tackling === 'duro' ? 1 : I.tackling === 'suave' ? -1 : 0;
    let cover = 0;
    for (const i of this.onPitch[d.team]) {
      const q = this.P[i]!;
      if (q.i !== d.i && q.pos !== 'GK' && hyp(q.x - c.x, q.y - c.y) < 4) cover++;
    }
    const pWin = clamp(TUNE.win + edge0 + (tk - dr) / 100 * 1.1 + hard * 0.04 + Math.min(2, cover) * 0.05 - (behind ? 0.14 : 0) - (d.yellow > 0 ? 0.045 : 0), 0.15, 0.85);
    const won = this.rng.chance(pWin);
    const aggr = d.a.aggression / 100;
    let pFoul = TUNE.foul * this.fxC.falta * (won ? 0.1 : 0.4) * (0.6 + aggr * 0.8) * (hard > 0 ? 1.45 : hard < 0 ? 0.6 : 1) * (behind ? 1.5 : 1);
    if (d.yellow > 0) pFoul *= 0.7;
    // falta táctica: cortar la contra antes de que llegue arriba
    else if (this.brk[c.team] > this.t && this.ax(c.team, c.x) > 32 && this.ax(c.team, c.x) < 80 && this.ahead(c.team, this.ax(c.team, c.x)) <= 4) pFoul *= 1.7;
    {
      // en el área se mide mucho más
      const cax = this.ax(c.team, c.x), cay = this.ay(c.team, c.y);
      if (cax > PITCH_L - 16.5 && Math.abs(cay - PITCH_W / 2) < 20.16) pFoul *= 0.42;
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
      this.addRating(d, 0.07);
      this.addRating(c, -0.05);
      c.stun = 0.6;
      const edge = Math.min(c.y, PITCH_W - c.y);
      if (edge < 13 && this.rng.chance(0.5)) {
        // junto a la banda la manda fuera
        const out = c.y < PITCH_W / 2 ? -1 : 1;
        this.looseBall(c.x, c.y, (this.rng.next() - 0.5) * 6 + this.dir(d.team) * 2, out * (7 + edge * 0.6 + this.rng.next() * 3));
        this.lastTouch = d.i;
        this.lastTeam = d.team;
      } else if (this.rng.chance(0.6)) this.giveBall(d);
      else {
        const a = this.rng.next() * Math.PI * 2;
        this.looseBall(c.x, c.y, d.fx * 3 + Math.cos(a) * 4, d.fy * 3 + Math.sin(a) * 4);
      }
    } else {
      c.st.dribbles++;
      c.st.dribbles_ok++;
      this.addRating(c, 0.055);
      this.addRating(d, -0.04);
      d.stun = 0.8 + (1 - (d.c.reactions * d.mt) / 100) * 1.4;
      d.vx *= 0.3;
      d.vy *= 0.3;
      if (d.anim === 'slide') { d.anim = 'fall'; d.animT = 0.8; }
      this.beaten(c, d);
      // el que regatea sale con ventaja
      c.burst = 0.6;
      this.decideIn = Math.max(this.decideIn, 0.35);
    }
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
    let pY = 0.16 * (0.7 + d.a.aggression / 160) * (hard > 0 ? 1.45 : hard < 0 ? 0.7 : 1) * (d.yellow > 0 ? 0.32 : 1);
    const lastMan = ax > 70 && this.defendersBehind(atk, ax) <= 1;
    if (lastMan) pY += 0.35;
    if (inBox) pY += 0.1;
    if (this.brk[atk] > this.t && ax > 32 && ax < 80) pY += 0.2;
    const pR = (lastMan && inBox ? 0.02 : lastMan ? 0.03 : 0.0008) * (hard > 0 ? 1.5 : 1);
    if (this.rng.chance(pR)) this.card(d, 'red');
    else if (this.rng.chance(pY)) this.card(d, 'yellow');
    if (this.rng.chance(0.004 * (hard > 0 ? 2 : 1) * tiredRisk(c))) this.injure(c);
    if (inBox) {
      this.event('penalty', atk, `¡Penalti! Falta de ${d.info.short} sobre ${c.info.short}`, { pid: c.info.id, pid2: d.info.id, x: c.x, y: c.y });
      this.setDead('penalty', atk, this.absX(atk, PITCH_L - 11), PITCH_W / 2, 45);
    } else {
      this.event('foul', d.team, `Falta de ${d.info.short} sobre ${c.info.short}`, { pid: d.info.id, pid2: c.info.id, x: c.x, y: c.y });
      this.setDead('freekick', atk, c.x, c.y, ax > 66 ? 26 : 15);
    }
    c.anim = 'fall';
    c.animT = 1.2;
  }

  defendersBehind(atk: 0 | 1, ax: number): number {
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
        this.event('red', p.team, `Segunda amarilla: ${p.info.short}, expulsado`, { pid: p.info.id });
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
  /** Con uno menos se tapa atrás moviendo lo mínimo: el hueco que queda es el que menos duele. */
  private reshape(team: 0 | 1) {
    const t = this.tactic[team];
    this.reform(team, { ...t, slots: this.arrange(team, this.onPitch[team].map((i) => this.P[i]!), t.slots) });
  }

  private injure(p: RP) {
    if (p.injured) return;
    p.injured = true;
    p.st.injured = 1;
    this.event('injury', p.team, `${p.info.short} se ha lesionado`, { pid: p.info.id });
  }

  /* ---------------- decisiones ---------------- */
  /** Al que ya ha rematado mucho le vigilan más y sus compañeros buscan también a los demás. */
  watched(q: RP): number {
    return 1 / (1 + TUNE.star * Math.max(0, q.st.shots - 1.5));
  }
  /** ¿Tiene el camino libre hasta la portería? (solo quedaría el portero). */
  private clearRun(p: RP): boolean {
    const ax = this.ax(p.team, p.x), ay = this.ay(p.team, p.y);
    if (ax < 58 || Math.abs(ay - PITCH_W / 2) > 21 + (PITCH_L - ax) * 0.2) return false;
    const left = PITCH_L - ax;
    for (const i of this.onPitch[(1 - p.team) as 0 | 1]) {
      const q = this.P[i]!;
      if (q.pos === 'GK') continue;
      const dx = this.ax(p.team, q.x) - ax;
      if (dx < -0.2) continue;
      const line = ay + (PITCH_W / 2 - ay) * clamp(dx / left, 0, 1);
      if (Math.abs(this.ay(p.team, q.y) - line) < 2.4 + dx * 0.32) return false;
    }
    return true;
  }

  /**
   * Gol casi hecho: a puerta vacía, solo a pocos metros o con una ocasión clarísima se tira, sin pensarlo más.
   * (Una décima para controlarla, y que no esté de espaldas del todo.)
   */
  private mustShoot(p: RP, nd: number): boolean {
    const ax = this.ax(p.team, p.x);
    if (ax < PITCH_L - 24 || this.t - this.ownSince < 0.15) return false;
    const ay = this.ay(p.team, p.y), dGoal = hyp(PITCH_L - ax, ay - PITCH_W / 2);
    if (dGoal > 24) return false;
    const xg = this.shotXg(p, ax, ay), gk = this.gk((1 - p.team) as 0 | 1);
    // portero superado o fuera de sitio: a puerta vacía desde donde sea
    const empty = !gk || gk.stun > 0.3 || this.ax(p.team, gk.x) < ax - 0.3;
    if (empty) return xg > 0.2 || this.clearRun(p);
    if (xg >= 0.34) return true;
    // solo y cerca: cuando llega a su distancia o se le echan encima
    return xg >= 0.22 && dGoal < 13 && this.clearRun(p) && (nd < 2.4 || hyp(gk.x - p.x, gk.y - p.y) < 6 || dGoal < 9);
  }

  private decide(p: RP, pressure: number, nd: number) {
    const team = p.team;
    if (p.pos === 'GK') {
      this.gkDistribute(p);
      return;
    }
    const I = this.tactic[team].instr;
    const R = roleOf(p, p.role);
    const ax = this.ax(team, p.x), ay = this.ay(team, p.y);
    const opp = (1 - team) as 0 | 1;
    const dGoal = hyp(PITCH_L - ax, ay - PITCH_W / 2);
    const held = this.t - this.ownSince;
    // al que ya ha dado muchos pases de gol le tapan más las líneas
    const seer = 1 - 1 / (1 + 0.09 * Math.max(0, p.st.key_passes - 2));
    const vis = ((p.c.vision * p.mt) * 0.5 + (p.c.composure * p.mt) * 0.3 + (p.c.reactions * p.mt) * 0.2) / 100;
    const noise = clamp(1.1 - vis, 0.1, 0.6) * TUNE.noise;
    let best = { v: -1, kind: 'hold' as string, target: -1, tx: 0, ty: 0 };
    const consider = (v: number, kind: string, target = -1, tx = 0, ty = 0) => {
      v += (this.rng.next() + this.rng.next() - 1) * noise;
      if (v > best.v) best = { v, kind, target, tx, ty };
    };
    // lo que cuesta perderla aquí: la posesión y lo que puede hacer el rival desde ese punto
    const lossAt = (x: number, y: number) => TUNE.lose + worth(PITCH_L - x, PITCH_W - y) * 0.55;
    const loss = lossAt(ax, ay);
    const gk = this.gk(opp);

    /* solo ante el portero: a por él; se tira cuando toca o se le regala el gol a un compañero mejor puesto */
    const solo = this.clearRun(p);
    if (solo && dGoal < 45) {
      const gkd = gk ? hyp(gk.x - p.x, gk.y - p.y) : 99;
      const now = dGoal < 9.5 || (dGoal < 16.5 && (gkd < 5.5 || nd < 1.8)) || (dGoal < 20 && nd < 1.3) || (dGoal < 12.5 && this.rng.chance(0.6));
      // solo se la da a otro si ese tiene un gol bastante más claro que el suyo
      const mine = this.shotXg(p, ax, ay);
      if (dGoal < 22 && mine < 0.3) for (const j of this.onPitch[team]) {
        const q = this.P[j]!;
        if (q === p) continue;
        const qax = this.ax(team, q.x), qay = this.ay(team, q.y);
        const qd = hyp(PITCH_L - qax, qay - PITCH_W / 2), l = hyp(q.x - p.x, q.y - p.y);
        if (qd > dGoal + 1 || qax > ax + 0.4 || qax < ax - 6 || (Math.abs(ay - PITCH_W / 2) < 7 && gkd > 7) || l < 4 || l > 18 || this.nearestOpp(opp, q.x, q.y) < 2.5 || this.shotXg(q, qax, qay) < mine * 1.6) continue;
        const ps = this.passProb(p, q, q.x + q.vx * 0.5, q.y + q.vy * 0.5, 'pass', pressure);
        if (ps > 0.86 && this.rng.chance(0.55 * vis + (gkd < 6 ? 0.25 : 0))) return this.pass(p, q, 'pass', q.x + q.vx * 0.5, q.y + q.vy * 0.5);
      }
      if (now) return this.shoot(p);
      this.hold = false;
      this.decideIn = dGoal > 24 ? 0.35 : 0.2;
      this.carryDir(p);
      return;
    }

    /* tiro */
    if (dGoal < 34 && ax > PITCH_L / 2) {
      const xg = this.shotXg(p, ax, ay);
      const leg = this.legSide(p, ay);
      const sk = dGoal > 20 ? (p.c.long_shots * p.mt) : (p.c.finishing * p.mt);
      // recién recibida de espaldas y con uno encima no se puede tirar bien: mejor dejarla de cara
      const lp = this.lastPasser >= 0 && this.lastPasser !== p.i ? this.P[this.lastPasser]! : null;
      const turned = held < 1 && nd < 2.6 && lp && this.ax(team, lp.x) < ax - 4 ? 0.55 : 1;
      const pGoal = xg * turned * clamp(1 + (sk - 74) / 100 * 1.6, 0.55, 1.6) * (leg > 0 ? 1.05 : 1 - this.badLeg(p) * (leg < 0 ? 0.45 : 0.2));
      const longF = dGoal > 19 ? 0.7 + (I.longShots / 100) * 0.6 : 1;
      // con el camino tapado no se tira por tirar; de lejos, solo si nadie sale
      const open = nd > 2.2 ? 1.1 : 0.92;
      // quien ya ha tirado mucho busca más a los compañeros
      const often = 1 / (1 + TUNE.share * Math.max(0, p.st.shots - 1) * clamp(1.25 - xg * 3.5, 0, 1));
      const tend = TUNE.shoot * (0.7 + R.b.shoot * 0.5) * open * often;
      // tirar también es soltar el balón: tiene que compensar
      consider(pGoal * tend * longF - 0.012 * (1 - pGoal) + (dGoal > 17 && dGoal < 29 && nd > 1.8 ? 0.012 * (0.4 + I.longShots / 90) * (sk / 74) * often : 0), 'shoot');
    }

    /* pases */
    const offLine = this.offsideLine(team);
    const style = I.passing / 100;
    const back = held > 0.4 ? 0 : -0.002;
    for (const j of this.onPitch[team]) {
      if (j === p.i) continue;
      const q = this.P[j]!;
      if (q.injured && this.rng.chance(0.7)) continue;
      const qax = this.ax(team, q.x);
      // ve si está adelantado, con algo de error
      const seen = offLine + (this.rng.next() + this.rng.next() - 0.45) * (1.3 - vis) * 3.2 + (q.run > 0 ? 0.7 : 0);
      if (qax > seen && qax > PITCH_L / 2 && qax > ax) continue;
      if (q.run > 0) {
        /* al hueco: el punto donde él llega antes que nadie */
        const rx = q.runX - q.x, ry = q.runY - q.y, rn = hyp(rx, ry) || 1;
        for (let t = 0.7; t < 2.7; t += 0.4) {
          const go = Math.min(q.vmax * 0.93 * t, rn + 5);
          const x = clamp(q.x + (rx / rn) * go, 2, PITCH_L - 2), y = clamp(q.y + (ry / rn) * go, 2, PITCH_W - 2);
          const l = hyp(x - p.x, y - p.y);
          if (l < 6 || l > 48) continue;
          // por el suelo si cabe entre los defensas; por encima solo cuando no hay otra
          for (const kind of l > 32 ? (['long'] as const) : l < 17 ? (['through'] as const) : (['through', 'long'] as const)) {
            const ps = this.passProb(p, q, x, y, kind, pressure);
            const v = ps * (kind === 'long' ? TUNE.lob : 1.08) * worth(this.ax(team, x), this.ay(team, y)) * 1.12 * this.watched(q) - (1 - ps) * lossAt(this.ax(team, x), this.ay(team, y)) * 0.8 + R.b.through * 0.005 + style * (kind === 'long' ? 0.004 : 0.001);
            // la devolución de la pared se da casi sin pensar
            consider(v - Math.abs(v) * seer + (q.i === this.wall && kind === 'through' ? TUNE.back * ps : 0), kind === 'long' ? 'lob' : 'through', j, x, y);
          }
        }
        continue;
      }
      const L0 = hyp(q.x - p.x, q.y - p.y);
      if (L0 < 3.5 || L0 > 60) continue;
      const lead = clamp(L0 / 26, 0.25, 1.1);
      const rx = clamp(q.x + q.vx * lead, 1, PITCH_L - 1), ry = clamp(q.y + q.vy * lead, 1, PITCH_W - 1);
      const rax = this.ax(team, rx), ray = this.ay(team, ry);
      const L = hyp(rx - p.x, ry - p.y);
      const sp = room(this.nearestOpp(opp, rx, ry, true));
      const fwd = (rax - ax) / 40;
      let base = worth(rax, ray) * sp * (rax > 78 ? this.watched(q) : 1);
      // a quien se queda en posición de tirar: pase atrás, pase de la muerte, dejada en la frontal
      const dg = hyp(PITCH_L - rax, ray - PITCH_W / 2);
      if (dg < 21 && rax < PITCH_L - 2) base = Math.max(base, baseXg(rax, ray) * TUNE.setup * clamp(this.nearestOpp(opp, rx, ry, true) / 3.4, 0.2, 1) * this.watched(q));
      let extra = ((style - 0.5) * 0.0036 + 0.0024) * fwd + (q.i === this.lastPasser ? back : 0);
      if (I.focus !== 'mix' && rax > 40) {
        const side = ray < PITCH_W * 0.33 ? 'left' : ray > PITCH_W * 0.67 ? 'right' : 'center';
        extra += side === I.focus ? 0.0035 : -0.0012;
      }
      if (this.brk[team] > this.t) extra += fwd > 0.1 ? 0.004 * Math.min(1, fwd * 1.6) : -0.003;
      if (q.pos === 'GK') extra -= 0.006 * (1 - pressure);
      const cost = lossAt(rax, ray);
      if (L < 32) {
        const ps = this.passProb(p, q, rx, ry, 'pass', pressure);
        consider(ps * base - (1 - ps) * cost + extra, 'pass', j, rx, ry);
      }
      if (L > 19 && q.pos !== 'GK') {
        const ps = this.passProb(p, q, rx, ry, 'long', pressure);
        consider(ps * base * 0.95 - (1 - ps) * cost * 0.85 + extra - (1 - style) * 0.002, 'long', j, rx, ry);
      }
    }

    /* centro */
    if (Math.abs(ay - PITCH_W / 2) > 13 && ax > PITCH_L - 30) {
      let inBox = 0, bestAir = 0;
      for (const j of this.onPitch[team]) {
        const q = this.P[j]!;
        if (q.i === p.i) continue;
        if (this.ax(team, q.x) > PITCH_L - 19 && Math.abs(this.ay(team, q.y) - PITCH_W / 2) < 14) {
          inBox++;
          let mk: RP | null = null, md = 99;
          for (const k of this.onPitch[opp]) {
            const o = this.P[k]!;
            if (o.pos === 'GK') continue;
            const dd = hyp(o.x - q.x, o.y - q.y);
            if (dd < md) { md = dd; mk = o; }
          }
          const pw = mk && md < 4.5 ? this.duel(q, mk) : 0.8;
          bestAir = Math.max(bestAir, pw * (0.5 + ((q.c.heading * q.mt) + q.sb.header) / 100 * 0.7));
        }
      }
      if (inBox) {
        const cq = (((p.c.crossing * p.mt) + p.sb.cross) / 100) * (this.legSide(p, ay) < 0 ? 1.03 : 0.95 - this.badLeg(p) * 0.35);
        const pw = clamp(0.06 + Math.min(4, inBox) * 0.045 + bestAir * 0.5, 0, 0.7) * (0.6 + cq * 0.6) * (1 - pressure * 0.3);
        const v = TUNE.cross * (pw * 0.115 * (0.7 + I.crosses / 100 * 0.6) * (0.75 + R.b.cross * 0.5) + 0.008) - (1 - pw) * 0.006 + Math.max(0, bestAir - 0.4) * 0.05 * (I.crosses / 100);
        consider(v - Math.abs(v) * seer, 'cross');
      }
    }

    /* conducir o encarar */
    const h = this.heading(p);
    const tired = Math.max(0, held - 1.3) * 0.003;
    consider(h.v + (R.b.dribble - 0.5) * 0.002 + (I.dribble - 50) / 100 * 0.002 - tired, 'carry');
    if (nd < 3.4 && nd > 0.8) {
      const d = this.nearestMan(opp, p.x, p.y);
      if (d && this.ax(team, d.x) > ax + 0.2 && d.stun <= 0) {
        const dr = ((p.c.dribbling * p.mt) * 0.5 + (p.c.agility * p.mp) * 0.25 + (p.c.acceleration * p.mp) * 0.25) + p.sb.dribble, tk = ((d.c.standing_tackle * d.mt) * 0.5 + (d.c.def_awareness * d.mt) * 0.5) + d.sb.tackle;
        const pd = clamp(0.5 + (dr - tk) / 100 * 1.1 + ((p.info.skill ?? 2) - 3) * 0.03 - (this.doubled(p) ? 0.2 : 0), 0.15, 0.78);
        if (this.t >= p.dare) consider(pd * worth(Math.min(PITCH_L - 2, ax + 7), ay + (PITCH_W / 2 - ay) * 0.15) * 1.1 - (1 - pd) * loss + (R.b.dribble - 0.5) * 0.012 + (I.dribble - 50) / 100 * 0.008 + ((p.info.skill ?? 2) - 2.6) * 0.0022 * clamp((ax - 40) / 30, 0, 1) - TUNE.take - tired, 'take', d.i);
      }
    }
    /* aguantarla un momento mientras se mueven los demás */
    consider(worth(ax, ay) * 0.95 * room(nd) - pressure * 0.006 - tired * 1.4, 'hold');
    /* despejar con el agua al cuello */
    if (ax < 24 && pressure > 0.45) consider(0.004 + 0.006 * pressure - loss * 0.12, 'clear');

    switch (best.kind) {
      case 'shoot': return this.shoot(p);
      case 'pass': return this.pass(p, this.P[best.target]!, 'pass', best.tx, best.ty);
      case 'long': return this.pass(p, this.P[best.target]!, 'long', best.tx, best.ty);
      case 'through': return this.pass(p, this.P[best.target]!, 'through', best.tx, best.ty);
      case 'lob': return this.pass(p, this.P[best.target]!, 'through', best.tx, best.ty, true);
      case 'cross': return this.cross(p, 'cross');
      case 'clear': return this.clear(p);
      case 'take': {
        // se va a por él: el duelo se juega cuando están encima
        const d = this.P[best.target]!;
        if (hyp(d.x - p.x, d.y - p.y) < 3) return this.startTrick(p, d);
        this.hold = false;
        this.decideIn = 0.25;
        this.carryDir(p);
        return;
      }
      default:
        this.hold = best.kind === 'hold';
        this.decideIn = (this.hold ? 0.35 : 0.3) + this.rng.next() * 0.35;
        this.carryDir(p);
    }
  }

  /** Hacia dónde le conviene llevarla: prueba varias direcciones y mira el hueco y lo que gana. */
  private heading(p: RP): { fx: number; fy: number; v: number } {
    const team = p.team, opp = (1 - team) as 0 | 1;
    const ax = this.ax(team, p.x), ay = this.ay(team, p.y);
    const R = roleOf(p, p.role);
    const base = Math.atan2((PITCH_W / 2 - ay) * clamp((ax - 45) / 45, 0.1, 1), PITCH_L - ax + 2);
    const mx = p.fx * this.dir(team), my = p.fy * this.dir(team);
    const here = worth(ax, ay), loss = TUNE.lose + worth(PITCH_L - ax, PITCH_W - ay) * 0.55;
    const skill = 1.5 - ((p.c.dribbling * p.mt) * 0.6 + (p.c.ball_control * p.mt) * 0.4 + p.sb.dribble) / 140;
    let N = 0;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (q.pos === 'GK' || q.stun > 0.5 || hyp(q.x - p.x, q.y - p.y) > 15) continue;
      OX[N] = this.ax(team, q.x);
      OY[N] = this.ay(team, q.y);
      OV[N++] = q.vmax * 0.9;
    }
    const vc = p.vk * 0.72;
    // con la pierna cambiada tira hacia dentro, a su pie bueno; por su banda, hacia fuera para centrar
    const legIn = this.legSide(p, ay) * 0.0022 * (0.4 + (5 - p.info.weak_foot) * 0.25);
    let bfx = 1, bfy = 0, bv = -9;
    for (let k = -5; k <= 5; k++) {
      const a = base + k * 0.4, c = Math.cos(a), s = Math.sin(a);
      const x1 = ax + c * 3, y1 = ay + s * 3, x2 = ax + c * 7, y2 = ay + s * 7;
      if (x1 > PITCH_L - 0.8 || y1 < 0.8 || y1 > PITCH_W - 0.8) continue;
      // por el camino, ¿llega antes él o el rival? cada uno que llega es una ocasión de perderla
      let safe = 1, o2 = 99;
      for (let j = 0; j < N; j++) {
        const o = OX[j]!, w = OY[j]!;
        let c1 = 0;
        for (let q = 1; q <= 3; q++) {
          const s1 = q * 2.6, d = hyp(o - ax - c * s1, w - ay - s * s1);
          const late = s1 / vc + 0.08 - Math.max(0, d - 0.95) / OV[j]!;
          if (late > c1) c1 = late;
          if (q === 3 && d < o2) o2 = d;
        }
        if (c1 > 0) safe *= 1 - Math.min(0.8, TUNE.carry * skill * Math.min(1, c1 / 0.45));
      }
      const risk = 1 - safe;
      const there = here * 0.4 + worth(Math.min(x2, PITCH_L - 1), clamp(y2, 0, PITCH_W)) * 0.6;
      let v = (1 - risk) * there * room(o2) - risk * loss;
      if (y2 < 1 || y2 > PITCH_W - 1 || x2 > PITCH_L - 0.5) v -= 0.012;
      v += (c * mx + s * my) * 0.0016;
      // el extremo abierto busca línea de fondo; el de pierna cambiada, hacia dentro
      if (ax > 60 && Math.abs(ay - PITCH_W / 2) > 12) { const inn = -Math.sign(ay - PITCH_W / 2) * s; v += inn * (R.b.inside - 0.45) * 0.008 - inn * (R.b.cross - 0.5) * 0.006 + inn * legIn; }
      if (v > bv) { bv = v; bfx = c; bfy = s; }
    }
    return { fx: bfx * this.dir(team), fy: bfy * this.dir(team), v: bv };
  }
  private carryDir(p: RP) {
    if (p.pos === 'GK') {
      // el portero no sale de paseo: la juega o la suelta
      const ax = this.ax(p.team, p.x);
      p.tx = this.absX(p.team, clamp(ax, 1, 13));
      p.ty = p.y;
      this.carryU = 0.35;
      return;
    }
    const team = p.team, tr = this.trick;
    if (tr && tr.by === p.i) {
      if (tr.go) { p.fx = tr.gx; p.fy = tr.gy; this.carryU = 1; } else {
        // la finta: el cuerpo se va hacia un lado (o gira) y el paso se acorta
        const d = this.P[tr.to]!, ex = d.x - p.x, ey = d.y - p.y, n = hyp(ex, ey) || 1, w = 1 - tr.t / TRICKS[tr.k].T, s = -tr.side * this.dir(team);
        const a = tr.k === 'ruleta' ? w * Math.PI * 1.6 * tr.side * this.dir(team) : tr.k === 'bicicleta' ? Math.sin(w * Math.PI * 3) * 1 * s : tr.k === 'recorte' ? 0.75 * s : tr.k === 'amago' ? 0.35 * s : tr.k === 'ritmo' ? 0.2 * s : 0;
        p.fx = (ex * Math.cos(a) - ey * Math.sin(a)) / n;
        p.fy = (ex * Math.sin(a) + ey * Math.cos(a)) / n;
        this.carryU = tr.k === 'recorte' ? 0.5 : tr.k === 'autopase' ? 0.6 : 0.3;
        const l = tr.k === 'ruleta' || tr.k === 'bicicleta' ? 0.9 : 2;
        p.tx = clamp(p.x + (tr.k === 'ruleta' ? ex / n : p.fx) * l, 0.6, PITCH_L - 0.6);
        p.ty = clamp(p.y + (tr.k === 'ruleta' ? ey / n : p.fy) * l, 0.6, PITCH_W - 0.6);
        return;
      }
    } else if (this.clearRun(p)) {
      // derecho a portería, abriéndose un poco del que le persigue
      const gx = this.absX(team, PITCH_L) - p.x, gy = PITCH_W / 2 - p.y, n = hyp(gx, gy) || 1;
      p.fx = gx / n;
      p.fy = gy / n;
      this.carryU = 1;
    } else {
      const h = this.heading(p);
      p.fx = h.fx;
      p.fy = h.fy;
      const nd = this.nearestOpp((1 - team) as 0 | 1, p.x + p.fx * 5, p.y + p.fy * 5, true);
      this.carryU = this.hold ? 0.3 : this.brk[team] > this.t && nd > 2.5 ? 1 : nd > 6 ? 0.88 : nd > 3 ? 0.72 : 0.55;
    }
    const l = this.hold ? 2 : 8;
    p.tx = clamp(p.x + p.fx * l, 0.6, PITCH_L - 0.6);
    p.ty = clamp(p.y + p.fy * l, 0.6, PITCH_W - 0.6);
  }

  /**
   * Probabilidad de que un pase llegue: compara, punto a punto del recorrido, cuándo pasa el balón y cuándo puede
   * estar allí cada rival, y le suma lo que puede fallar el que pasa y el que recibe.
   */
  passProb(p: RP, q: RP, rx: number, ry: number, kind: 'pass' | 'long' | 'through', pressure = 0): number {
    const opp = (1 - p.team) as 0 | 1;
    const dx = rx - p.x, dy = ry - p.y, L = hyp(dx, dy);
    const long = kind === 'long';
    const skill = long ? (p.c.long_passing * p.mt) * 0.7 + (p.c.vision * p.mt) * 0.3 : (p.c.short_passing * p.mt) * 0.75 + (p.c.vision * p.mt) * 0.25;
    const T = L / (passSpeed(L, long) * (long ? 1 : this.fxC.bote));
    // el que recibe: si tiene que correr, también cuenta
    const arrive = Math.max(T, Math.max(0, hyp(q.x - rx, q.y - ry) - 0.8) / (q.vmax * 0.93));
    let keep = 1;
    for (const i of this.onPitch[opp]) {
      const o = this.P[i]!;
      if (o.stun > 0.4) continue;
      const gk = o.pos === 'GK';
      if (gk && this.ax(p.team, rx) < PITCH_L - 20) continue;
      const v = o.vmax * 0.93, react = 0.3 - ((o.c.def_awareness * o.mt) - 60) / 260, reach = gk ? 1.7 : 0.95;
      let mg = 9;
      if (!long) for (let u = 0.15; u < 0.99; u += 0.17) {
        const w = u + 0.34 * u * (1 - u);
        const t = Math.max(0, hyp(o.x - p.x - dx * w, o.y - p.y - dy * w) - reach) / v + react - u * T;
        if (t < mg) mg = t;
      }
      const end = Math.max(0, hyp(o.x - rx, o.y - ry) - (long ? 1.5 : reach)) / v + react * 0.8 - arrive;
      mg = Math.min(mg, end + (long ? 0.12 : 0.05));
      if (mg < 0.6) keep *= 1 - TUNE.cut / (1 + Math.exp((mg + 0.16) / 0.11)) * (long ? 0.72 : 1);
    }
    const sig = passSigma(skill + p.sb.pass + (long ? p.sb.long + p.sb.gkpass : 0) + p.sb.pressed * pressure, pressure, long, this.tactic[p.team].instr.passing / 100) * L * (long ? this.fxC.largo : this.fxC.corto);
    const miss = clamp((sig - 0.45) * 0.17, 0, 0.5);
    const ctrl = clamp(0.985 + ((q.c.ball_control * q.mt) - 75) / 600 - (long ? 0.05 : 0), 0.85, 0.995);
    return clamp(keep * (1 - miss) * ctrl, 0.03, 0.985);
  }

  laneThreat(opp: 0 | 1, x1: number, y1: number, x2: number, y2: number): number {
    const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let t = 0;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!, u = ((q.x - x1) * dx + (q.y - y1) * dy) / L2;
      if (u < 0.05 || u > 1.05) continue;
      const px = q.x - x1 - u * dx, py = q.y - y1 - u * dy, d2 = px * px + py * py;
      const reach = 1.4 + u * L * 0.07 + (q.c.interceptions * q.mt + q.sb.cut) / 100 * 0.8;
      if (d2 < reach * reach) t = Math.max(t, 1 - Math.sqrt(d2) / reach);
    }
    return t;
  }
  nearestOpp(opp: 0 | 1, x: number, y: number, noGk = false): number {
    let m = 9801;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (noGk && q.pos === 'GK') continue;
      const dx = q.x - x, dy = q.y - y, d = dx * dx + dy * dy;
      if (d < m) m = d;
    }
    return Math.sqrt(m);
  }
  private nearestMan(opp: 0 | 1, x: number, y: number): RP | null {
    let m = 99, r: RP | null = null;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (q.pos === 'GK') continue;
      const d = hyp(q.x - x, q.y - y);
      if (d < m) { m = d; r = q; }
    }
    return r;
  }

  /** Quién puede tapar el tiro y con qué probabilidad (defensas entre el balón y la portería). */
  private blockers(p: RP, ax: number, ay: number): { q: RP; w: number }[] {
    const out: { q: RP; w: number }[] = [];
    for (const i of this.onPitch[(1 - p.team) as 0 | 1]) {
      const q = this.P[i]!;
      if (q.pos === 'GK' || q.stun > 0.3) continue;
      const qx = this.ax(p.team, q.x) - ax;
      if (qx < 0.4) continue;
      const line = ay + (PITCH_W / 2 - ay) * (qx / Math.max(0.5, PITCH_L - ax));
      const lat = Math.abs(this.ay(p.team, q.y) - line);
      const w = clamp(0.5 - lat * 0.3, 0, 0.5) * (qx < 1 ? 0.7 : qx > 9 ? 0.6 : 1) * (1 + q.sb.block);
      if (w > 0.02) out.push({ q, w });
    }
    return out;
  }
  private blockProb(p: RP, ax: number, ay: number): number {
    let k = 1;
    for (const b of this.blockers(p, ax, ay)) k *= 1 - b.w;
    return Math.min(0.72, 1 - k);
  }

  private shotXg(p: RP, ax: number, ay: number, header = false): number {
    let xg = baseXg(ax, ay, header);
    const opp = (1 - p.team) as 0 | 1;
    if (header) {
      if (this.nearestOpp(opp, p.x, p.y, true) < 1.2) xg *= 0.8;
      return xg;
    }
    const pb = this.blockProb(p, ax, ay);
    xg *= 1 - pb;
    const near = this.nearestOpp(opp, p.x, p.y, true);
    if (near < 1.2) xg *= 0.72;
    else if (near < 2.2) xg *= 0.87;
    // nadie por medio: mano a mano; y si el portero no está en su sitio, mejor aún
    if (pb < 0.05 && PITCH_L - ax < 19) xg *= 1.3;
    const gk = this.gk(opp);
    if (gk) {
      const gx = this.ax(p.team, gk.x), gy = this.ay(p.team, gk.y);
      if (gx < ax) xg = Math.min(0.85, xg * 2.4); // ya ha dejado atrás al portero
      else {
        const line = ay + (PITCH_W / 2 - ay) * clamp((gx - ax) / Math.max(1, PITCH_L - ax), 0, 1);
        xg *= 1 + clamp((Math.abs(gy - line) - 1.6) * 0.22, 0, 0.9) * clamp((30 - (PITCH_L - ax)) / 18, 0, 1);
        // el portero encima quita portería
        const d = hyp(gx - ax, gy - ay);
        if (d < 5 && PITCH_L - ax > 6) xg *= 0.72 + d * 0.056;
      }
    } else xg = Math.max(xg, 0.6);
    return clamp(xg, 0.004, 0.9);
  }

  /** Lo que pierde con la pierna mala (0 = las usa igual). */
  private badLeg(p: RP) { return (5 - p.info.weak_foot) * 0.06; }
  /** De qué lado está para su pierna: 1 = pierna cambiada (zurdo por la derecha), −1 = su banda natural, 0 = por el centro. */
  private legSide(p: RP, ay: number) {
    const lat = ay - PITCH_W / 2;
    return Math.abs(lat) < 5 ? 0 : (lat > 0) === (p.info.foot === 'I') ? 1 : -1;
  }
  private shoot(p: RP, header = false, volley = false) {
    const team = p.team;
    const ax = this.ax(team, p.x), ay = this.ay(team, p.y);
    const xg = this.shotXg(p, ax, ay, header);
    const dGoal = hyp(PITCH_L - ax, ay - PITCH_W / 2);
    const skill = header
      ? (p.c.heading * p.mt) * 0.7 + (p.c.jumping * p.mp) * 0.1 + (p.c.strength * p.mp) * 0.2 + p.sb.header + clamp(this.lastDuelMargin, -10, 25) * 0.15
      : dGoal > 20
        ? (p.c.long_shots * p.mt) * 0.6 + (p.c.shot_power * p.mt) * 0.3 + (p.c.curve * p.mt) * 0.1 + p.sb.shot + p.sb.power
        : (volley ? (p.c.volleys * p.mt) * 0.5 + (p.c.finishing * p.mt) * 0.5 : (p.c.finishing * p.mt) * 0.75 + (p.c.composure * p.mt) * 0.25) + p.sb.shot + (volley ? p.sb.volley : 0) + (dGoal < 15 ? p.sb.close : 0);
    this.lastDuelMargin = 0;
    const gk = this.gk((1 - team) as 0 | 1);
    // la talla del portero: llega a más balones de lejos y de cabeza; de cerca casi no cuenta (190 cm = lo normal)
    const tall = gk ? clamp(gk.info.height - 190, -14, 14) * (header || dGoal > 16 ? 0.6 : 0.15) : 0;
    const gkq = gk ? (gk.a.gk_diving + gk.a.gk_reflexes + gk.a.gk_positioning + gk.a.gk_handling) / 4 + tall + gk.sb.save : 30;
    /* con qué pierna: el de pierna cambiada se la acomoda para la buena; por su banda, a veces toca la mala */
    const leg = this.legSide(p, ay), weak = !header && this.rng.chance(leg > 0 ? 0.06 : leg < 0 ? 0.3 : 0.2);
    const right = (p.info.foot === 'D') !== weak;
    const curve = (p.c.curve * p.mt) * (weak ? 0.8 : 1);
    // la rosca: hay que saber darla y tener algo de distancia; los que le pegan duro tiran más recto
    const spin = !header && dGoal > 9 && this.rng.chance(clamp((curve + p.sb.finesse - 45) / 45 - (p.c.shot_power - 80) / 90 + (leg > 0 ? 0.2 : 0), 0.05, 0.9));
    const curl = spin ? (right ? 1 : -1) * dGoal * clamp((curve - 30) / 60, 0.15, 1) * (0.07 + this.rng.next() * 0.05) : 0;
    const foot = header ? 1 : (weak ? 1 - this.badLeg(p) : 1.02) * (spin && leg > 0 ? 1 + clamp((curve - 68) / 100, -0.1, 0.3) * 0.5 : 1);
    const mult = clamp(1 + (skill + (spin ? p.sb.finesse : 0) - 72) / 100 * 0.75 - (gkq - 72) / 100 * 0.7, 0.55, 1.45) * foot;
    const pGoal = clamp(xg * mult, 0.004, 0.92);
    const opp = (1 - team) as 0 | 1;
    const wall = header ? [] : this.blockers(p, ax, ay);
    let k = 1;
    for (const b of wall) k *= 1 - b.w;
    const pBlock = header ? 0.03 : Math.min(0.72, 1 - k);
    p.st.shots++;
    p.st.xg += xg;
    this.stats[team].shots++;
    this.stats[team].xg += xg;
    if (xg > 0.3) this.stats[team].bigChances++;
    const assistBy = this.lastPasser >= 0 && this.lastPasser !== p.i && this.P[this.lastPasser]!.team === team ? this.lastPasser : -1;
    if (assistBy >= 0) {
      const ap = this.P[assistBy]!;
      ap.st.key_passes++;
      this.addRating(ap, 0.1);
    }
    let outcome: Flight['outcome'];
    if (this.rng.chance(pBlock)) outcome = 'block';
    else {
      const v = this.rng.next();
      const pg = Math.min(0.94, pGoal / (1 - pBlock));
      if (v < pg) outcome = 'goal';
      else {
        const pOn = clamp(0.3 + (skill - 65) / 300 + xg * 0.55 - (dGoal > 22 ? 0.05 : 0), 0.18, 0.75);
        const rest = (v - pg) / (1 - pg);
        outcome = rest < pOn ? (this.rng.chance(0.55 - this.fxC.rechace) ? 'save' : 'parry') : this.rng.chance(0.06) ? 'post' : 'wide';
      }
    }
    // destino del balón (con altura de verdad: por bajo, a media altura o a la escuadra)
    let gx = this.absX(team, PITCH_L + 1.5);
    let gy = PITCH_W / 2 + (this.rng.next() - 0.5) * 2 * (GOAL_HALF - 0.35);
    let ez = 0.12 + Math.pow(this.rng.next(), 1.5) * 2.05;
    // con rosca se busca el palo largo: sale abierta y vuelve hacia dentro
    const farY = (right ? 1 : -1) * this.dir(team);
    if (spin && leg > 0) { gy = PITCH_W / 2 + farY * (1.6 + this.rng.next() * 1.7); ez = 0.3 + this.rng.next() * 1.9; }
    if (outcome === 'goal' && gk && Math.abs(gy - gk.y) < 1.2) gy = clamp(gk.y + (gy >= gk.y ? 1 : -1) * (1.4 + this.rng.next() * 1.4), PITCH_W / 2 - 3.3, PITCH_W / 2 + 3.3);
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
    let by = -1;
    if (outcome === 'block') {
      // lo tapa uno de los que están delante de verdad
      let u = this.rng.next() * wall.reduce((s, b) => s + b.w, 0);
      let d: RP | null = null;
      for (const b of wall) { d = b.q; u -= b.w; if (u <= 0) break; }
      d ??= this.closestOf(opp, p.x + this.dir(team) * 2.5, p.y, true);
      by = d?.i ?? -1;
      gx = d ? d.x : p.x + this.dir(team) * 2.5;
      gy = d ? d.y : p.y;
      ez = 0.3 + this.rng.next() * 0.8;
      if (d) { d.anim = 'slide'; d.animT = 0.6; }
    }
    if (outcome === 'save' || outcome === 'parry') {
      // se la encuentra donde llega el portero: por la línea del tiro
      const front = gk ? clamp(PITCH_L - this.ax(team, gk.x), 0.7, 9) : 0.7;
      gx = this.absX(team, PITCH_L - Math.max(0.7, front * 0.85));
      if (gk) gy = clamp(gy, gk.y - 3, gk.y + 3);
    }
    const speed = header ? 14 : 22 + (p.c.shot_power * p.mt) / 100 * 9;
    this.fly({ kind: 'shot', from: p.i, to: gk?.i ?? -1, ex: gx, ey: gy, ez, k: 0.1, outcome, xg, shooter: p.i, assistBy, head: header, by, curl: outcome === 'block' ? 0 : curl, how: header ? '' : spin && Math.abs(curl) > 1.1 ? ' con rosca' : weak ? ' con la pierna mala' : '' }, speed * (spin ? 0.93 : 1), outcome === 'block' ? 0.2 : 0.4);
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
    if (f.outcome === 'save' || f.outcome === 'parry') { f.gx = f.ex + this.dir(gk.team) * -0.25; f.gy = f.ey - Math.sign(f.ey - gk.y) * Math.min(0.5, Math.abs(f.ey - gk.y)); }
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

  /**
   * Pase: sale hacia el punto elegido con el error propio del que lo da. Lo que pase luego se juega de verdad: lo corta
   * quien se cruce en su camino, lo controla quien llegue y, si no llega nadie, queda suelto.
   */
  private pass(p: RP, q: RP, kind: 'pass' | 'long' | 'through', rx: number, ry: number, lofted = kind === 'long', free = false) {
    const team = p.team;
    const opp = (1 - team) as 0 | 1;
    p.st.passes++;
    this.stats[team].passes++;
    // fuera de juego: el que recibe ya estaba adelantado al salir el pase
    const qax = this.ax(team, q.x);
    const offside = !free && qax > PITCH_L / 2 && qax > this.offsideLine(team) + 0.35 && qax > this.ax(team, this.bx);
    const near = this.nearestOpp(opp, p.x, p.y, true);
    const skill = lofted ? (p.c.long_passing * p.mt) * 0.7 + (p.c.vision * p.mt) * 0.3 : (p.c.short_passing * p.mt) * 0.75 + (p.c.vision * p.mt) * 0.25;
    let L = hyp(rx - p.x, ry - p.y);
    const g = () => (this.rng.next() + this.rng.next() + this.rng.next() - 1.5) * 1.41;
    let sig = passSigma(skill + p.sb.pass + (lofted ? p.sb.long + p.sb.gkpass : 0) + p.sb.pressed * clamp((4.5 - near) / 3.5, 0, 1), clamp((4.5 - near) / 3.5, 0, 1), lofted, this.tactic[p.team].instr.passing / 100) * L * (lofted && kind === 'through' ? 1.5 : 1) * (lofted ? this.fxC.largo : this.fxC.corto);
    if (this.rng.chance(0.015 + clamp((3 - near) / 3, 0, 1) * 0.02)) sig = sig * 3 + 0.8; // se le va
    const ux = (rx - p.x) / (L || 1), uy = (ry - p.y) / (L || 1);
    const a = g() * sig, c = g() * sig * 0.75;
    const ex = rx + ux * c - uy * a, ey = ry + uy * c + ux * a;
    L = hyp(ex - p.x, ey - p.y);
    this.fly({ kind: kind === 'through' ? 'through' : lofted ? 'long' : 'pass', from: p.i, to: q.i, ex, ey, ez: lofted ? 0.35 : 0, k: lofted ? 0.12 : 0.34, outcome: offside ? 'offside' : 'rec', peak: lofted ? undefined : L > 20 ? 0.4 : 0.04 }, passSpeed(L, lofted) * (lofted ? 1 : this.fxC.bote), 0.4);
    if (lofted) { this.flight!.peak = 1.226 * this.flight!.T * this.flight!.T; this.flight!.curl = (p.info.foot === 'D' ? 1 : -1) * clamp((p.c.curve - 40) / 60, 0, 1) * L * 0.045; }
    this.lastTouch = p.i;
    this.lastTeam = team;
    this.lastPasser2 = this.lastPasser;
    this.lastPasser = p.i;
    p.anim = 'kick';
    p.animT = 0.35;
    p.fx = ux;
    p.fy = uy;
    q.tx = ex;
    q.ty = ey;
    // se la devuelve: pared hecha
    if (q.run > 0 && q.i === this.wall && q.i === this.lastPasser2) { this.walls[team]++; this.wall = -1; this.flash = { pid: q.i, text: 'Pared', n: this.stepN }; }
    q.run = 0;
    q.mv = 0;
    if (free || p.pos === 'GK') return;
    const pax = this.ax(team, p.x), gain = this.ax(team, ex) - pax;
    if (this.brk[team] > this.t && gain < -7) this.brk[team] = -1;
    /* tercer hombre: mientras uno se la da a otro, un tercero ya ha arrancado al hueco que se abre */
    if (!lofted && kind === 'pass' && gain > 1 && pax > 38 && pax < 86 && this.rng.chance(0.1 * TUNE.wall * (0.6 + this.tactic[team].instr.tempo / 125))) {
      const off = this.offsideLine(team), qa = this.ax(team, ex), qy = this.ay(team, ey);
      let best: RP | null = null, bv = 99;
      for (const i of this.onPitch[team]) {
        const o = this.P[i]!, oa = this.ax(team, o.x), oy = this.ay(team, o.y), d = hyp(oa - qa, oy - qy);
        if (o === p || o === q || o.pos === 'GK' || o.run > 0 || o.rest > 1 || roleOf(o, o.role).b.runs < 0.45 || d < 7 || d > 24 || oa < qa - 9 || oa > off - 0.8) continue;
        const v = d + Math.abs(oy - PITCH_W / 2) * 0.2 - o.c.positioning * 0.1;
        if (v < bv) { bv = v; best = o; }
      }
      if (best) { best.run = 1.9 + this.rng.next() * 0.5; best.runK = 4; best.mv = 0; best.runX = this.absX(team, Math.min(99, off + 8)); best.runY = this.absY(team, clamp(this.ay(team, best.y) * 0.7 + qy * 0.3, 6, PITCH_W - 6)); }
    }
    /* pared: la suelta y sigue corriendo al hueco, por si se la devuelven */
    if (!lofted && kind === 'pass' && L < 19 && gain > -7 && pax > 42 && pax < 90 && p.run <= 0) {
      const R = roleOf(p, p.role), I = this.tactic[team].instr;
      if (this.rng.chance(TUNE.wall * (0.05 + 0.24 * R.b.runs) * (this.brk[team] > this.t ? 1.5 : 1) * (0.6 + I.tempo / 125) * (near < 6 ? 1.2 : 0.8))) {
        const pay = this.ay(team, p.y), off = this.offsideLine(team);
        let by = pay, bv = -1;
        for (const dy of [-7, 0, 7]) { const y = clamp(pay + dy + (PITCH_W / 2 - pay) * 0.15, 4, PITCH_W - 4), v = this.nearestOpp(opp, this.absX(team, Math.min(99, pax + 9)), this.absY(team, y), true) + this.rng.next() * 1.5; if (v > bv) { bv = v; by = y; } }
        if (bv > 3.4) { this.wall = p.i; p.run = 1.5 + this.rng.next() * 0.6; p.runK = 2; p.mv = 0; p.runX = this.absX(team, clamp(pax + 10 + this.rng.next() * 5, 45, Math.max(pax + 5, Math.min(99, off + 6)))); p.runY = this.absY(team, by); }
      }
    }
  }

  private cross(p: RP, kind: 'cross' | 'corner' | 'freekick') {
    const team = p.team;
    const opp = (1 - team) as 0 | 1;
    p.st.crosses++;
    if (kind === 'cross') {
      // el que le sale tapa muchos centros: a córner, a banda o rebotado
      const d = this.nearestMan(opp, p.x, p.y);
      const dd = d ? hyp(d.x - p.x, d.y - p.y) : 99;
      if (d && d.stun <= 0 && dd < 2.8 && this.ax(team, d.x) > this.ax(team, p.x) - 1 && this.rng.chance(0.42 - dd * 0.08)) {
        p.st.passes++;
        this.stats[team].passes++;
        p.anim = 'kick';
        p.animT = 0.5;
        this.addRating(d, 0.03);
        this.count(d, 'clearances', 0.3);
        if (this.rng.chance(0.55)) this.deflectOut(d, team);
        else {
          this.lastTouch = d.i;
          this.lastTeam = opp;
          const out = p.y < PITCH_W / 2 ? -1 : 1;
          this.looseBall(d.x, d.y, (this.rng.next() - 0.5) * 8, this.rng.chance(0.6) ? out * 10 : -out * 6);
        }
        return;
      }
    }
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
    /* pierna: por su banda la pone abierta, alejándose del portero; con la cambiada se cierra hacia la portería */
    const set = kind !== 'cross', natural = this.legSide(p, this.ay(team, p.y)) < 0;
    const useWeak = !set && !natural && this.rng.chance(p.info.weak_foot >= 4 ? 0.6 : 0.35);
    const right = (p.info.foot === 'D') !== useWeak, closed = !natural && !useWeak;
    const curl = (right ? 1 : -1) * clamp(((p.c.curve * p.mt) * (useWeak ? 0.75 : 1) - 25) / 60, 0.12, 1.1) * (set ? 4.6 : 3) * (0.8 + this.rng.next() * 0.4);
    const cq = ((set ? (p.c.crossing * p.mt) * 0.6 + (p.c.curve * p.mt) * 0.4 + p.sb.setpiece : (p.c.crossing * p.mt) + p.sb.cross) / 100) * (useWeak ? 1 - this.badLeg(p) * 1.1 : natural && !set ? 1.02 : closed && !set ? 0.97 : 1);
    const gk = this.gk(opp);
    let outcome: Flight['outcome'];
    let to = -1;
    const pBad = clamp(0.3 - cq * 0.18, 0.1, 0.3);
    if (!att || this.rng.chance(pBad)) {
      outcome = this.rng.chance(0.5) ? 'clearwin' : 'loose';
      to = def?.i ?? -1;
    } else {
      const pDuel = def && dv < 7.5 ? this.duel(att, def, kind === 'corner' ? 0.35 : 0.05) : clamp(this.duel(att, def ?? att, 0) + 0.15, 0.45, 0.8);
      this.lastDuelMargin = def ? this.reach(att) - this.reach(def) : 15;
      const pWin = clamp((pDuel * (0.5 + cq * 0.35) + (cq - 0.7) * 0.1) * (0.4 + 0.6 * pDuel) * (closed ? 1.05 : 1), 0.04, 0.82);
      const gkClaim = gk && tax > PITCH_L - 7 ? clamp(0.2 + (gk.a.gk_handling - 70) / 200 + (gk.info.height - 190) * 0.011 + (gk.c.jumping - 65) * 0.001 + gk.sb.claim * 0.007 + (closed ? 0.035 : -0.02), 0.05, 0.5) : 0.03;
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
    this.fly({ kind: 'cross', from: p.i, to, ex, ey, ez: high, k: 0.14, outcome, duel, curl: curl * clamp(hyp(ex - p.x, ey - p.y) / 30, 0.3, 1.2) }, speed, 0.8);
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
    if (this.ax(team, p.x) < 13 && this.nearestOpp((1 - team) as 0 | 1, p.x, p.y) < 3 && this.rng.chance(0.35)) return this.deflectOut(p, (1 - team) as 0 | 1);
    const tx = clamp(p.x + this.dir(team) * (30 + this.rng.next() * 25), 2, PITCH_L - 2);
    const ty = clamp(p.y + (p.y - PITCH_W / 2) * 0.35 + (this.rng.next() - 0.5) * 46, -4, PITCH_W + 4);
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
    const near = this.nearestOpp(opp, p.x, p.y, true);
    const hands = this.ax(team, p.x) < 16.5;
    // corto si hay alguien libre de verdad y el estilo lo pide; si no, en largo
    let best: RP | null = null, bv = -9, long = false;
    for (const i of this.onPitch[team]) {
      const q = this.P[i]!;
      if (q === p) continue;
      const L = hyp(q.x - p.x, q.y - p.y);
      const room = clamp(this.nearestOpp(opp, q.x, q.y, true) / 9, 0, 1);
      if (L > 6 && L < 34) {
        const ps = this.passProb(p, q, q.x + q.vx * 0.5, q.y + q.vy * 0.5, 'pass');
        const v = (ps - 0.9) * 9 + room * 1.1 + (1 - I.passing / 100) * 1.1 + ((p.c.gk_kicking * p.mt) - 70) / 220 - (near < 6 && !hands ? 0.5 : 0);
        if (ps > 0.86 && v > bv) { bv = v; best = q; long = false; }
      }
      if (L > 30 && L < 72) {
        const v = 0.25 + I.passing / 100 * 1.1 + room * 0.5 + clamp(q.air / 40, -0.3, 0.5) + (this.ax(team, q.x) - 50) / 90 + (this.rng.next() - 0.5) * 0.3 + (near < 6 && !hands ? 0.7 : 0);
        if (v > bv) { bv = v; best = q; long = true; }
      }
    }
    if (!best) return this.clear(p);
    if (!long) return this.pass(p, best, 'pass', best.x + best.vx * 0.5, best.y + best.vy * 0.5);
    // saque largo: cae cerca del que lo busca y se disputa por arriba
    this.pass(p, best, 'long', best.x + this.dir(team) * 2, best.y, true, true);
    if (this.flight) this.flight.kind = 'gkkick';
  }

  /* ---------------- balón en el aire ---------------- */
  /** Punto del vuelo en marcha para una fracción `u` del recorrido. */
  flightPoint(u: number): [number, number] {
    const f = this.flight!, w = u + f.k * u * (1 - u), [cx, cy] = bend(f, w);
    return [f.sx + (f.ex - f.sx) * w + cx, f.sy + (f.ey - f.sy) * w + cy];
  }
  private updateFlight(dt: number) {
    const f = this.flight!;
    const px = this.bx, py = this.by;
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
    const from = this.P[f.from]!;
    if (f.kind !== 'shot' && f.kind !== 'cross' && this.contact(f, from, px, py, u)) return;
    if (u < 1) return;
    if (f.kind === 'shot') return this.endShot(f, from);
    if (f.kind === 'cross') return this.endCross(f, from);
    // si sale, saque; si no, el que esté en la caída la disputa y, si no hay nadie, queda suelta
    if (this.outOfPlay(f.ex, f.ey)) return;
    if (f.outcome === 'offside') return this.callOffside(f);
    if (this.landing(f, from)) return;
    const k = ((1 - f.k) / f.T) * (f.peak > 1.5 ? 0.42 : 0.6);
    this.looseBall(f.ex, f.ey, (f.ex - f.sx) * k, (f.ey - f.sy) * k, f.peak > 1 ? Math.min(4.5, f.peak * 0.8) : 0);
  }

  private callOffside(f: Flight) {
    const r = this.P[f.to]!, team = r.team;
    r.st.offsides++;
    this.stats[team].offsides++;
    this.event('offside', team, `Fuera de juego de ${r.info.short}`, { pid: r.info.id, x: r.x, y: r.y });
    this.setDead('freekick', (1 - team) as 0 | 1, clamp(r.x, 1, PITCH_L - 1), clamp(r.y, 1, PITCH_W - 1), 16);
  }

  /** Lo que se cruza con el balón en este paso: rivales que lo cortan y el compañero que lo recibe. */
  private contact(f: Flight, from: RP, px: number, py: number, u: number): boolean {
    if (f.t < 0.15) return false;
    const team = from.team, opp = (1 - team) as 0 | 1;
    const sx = this.bx - px, sy = this.by - py, l2 = sx * sx + sy * sy || 1e-6, v = Math.sqrt(l2) / this.dt;
    const along = (q: RP) => clamp(((q.x - px) * sx + (q.y - py) * sy) / l2, 0, 1);
    const at = (q: RP) => { const w = along(q); return hyp(q.x - px - sx * w, q.y - py - sy * w); };
    // el balón se queda en el punto donde lo toca, no donde habría llegado al acabar el paso
    const stop = (q: RP) => { const w = along(q); this.bx = px + sx * w; this.by = py + sy * w; };
    const r = f.to >= 0 ? this.P[f.to]! : null;
    const rd = r && r.on && r.stun <= 0 ? at(r) : 99;
    let cut: RP | null = null, cd = 99;
    for (const i of this.onPitch[opp]) {
      const q = this.P[i]!;
      if (q.stun > 0 || f.tried?.includes(i)) continue;
      const gk = q.pos === 'GK' && this.ax(opp, q.x) < 17;
      if (this.bz > (gk ? 2.5 : 1.55)) continue;
      const d = at(q);
      const reach = gk ? 1.5 : 0.85 + ((q.c.interceptions * q.mt + q.sb.cut) / 100) * 0.45;
      if (d < reach && d < cd) { cd = d; cut = q; }
    }
    if (cut && cd < rd + 0.25) {
      (f.tried ??= []).push(cut.i);
      const gk = cut.pos === 'GK' && this.ax(opp, cut.x) < 17;
      const pc = gk ? 0.93 : clamp(0.72 + ((cut.c.interceptions * cut.mt) + cut.sb.cut - 72) / 100 * 0.9 - Math.max(0, v - 13) * 0.03 - cd * 0.12, 0.2, 0.94);
      if (this.rng.chance(pc)) {
        stop(cut);
        this.count(cut, 'interceptions', f.kind === 'clear' ? 0.06 : 0.26);
        this.addRating(cut, 0.025);
        this.addRating(from, -0.03);
        this.lastTouch = cut.i;
        this.lastTeam = opp;
        const deep = this.ax(opp, cut.x), edge = Math.min(cut.y, PITCH_W - cut.y);
        if (!gk && deep < 17 && this.nearestOpp(team, cut.x, cut.y) < 5 && this.rng.chance(0.34)) this.deflectOut(cut, team);
        else if (gk || this.rng.chance(clamp(1.02 - Math.max(0, v - 9) * 0.045, 0.3, 0.95))) this.giveBall(cut);
        else if (edge < 12 && this.rng.chance(0.55)) this.looseBall(this.bx, this.by, sx / this.dt * 0.3, (cut.y < PITCH_W / 2 ? -1 : 1) * (6 + edge * 0.7));
        else {
          // la toca, pero no se la queda
          const a = this.rng.next() * Math.PI * 2, w = 2 + v * 0.22;
          this.looseBall(this.bx, this.by, (sx / this.dt) * 0.18 + Math.cos(a) * w, (sy / this.dt) * 0.18 + Math.sin(a) * w);
        }
        return true;
      }
    }
    if (r && rd < 1.05 && this.bz < 1.7 && u > 0.2) {
      if (f.outcome === 'offside') { this.callOffside(f); return true; }
      stop(r);
      this.receive(f, from, r, v);
      return true;
    }
    // un compañero que se la encuentra
    if (u > 0.55 && this.bz < 1.2) for (const i of this.onPitch[team]) {
      const q = this.P[i]!;
      if (q === from || q === r || q.stun > 0 || at(q) > 0.75) continue;
      if (rd < 6 && u < 0.97) continue; // la deja pasar
      stop(q);
      this.receive(f, from, q, v);
      return true;
    }
    return false;
  }
  private receive(f: Flight, from: RP, r: RP, v: number) {
    if (f.kind !== 'clear') {
      from.st.passes_ok++;
      this.stats[r.team].passes_ok++;
      this.addRating(from, f.kind === 'through' ? 0.035 : 0.006);
    }
    const near = this.nearestOpp((1 - r.team) as 0 | 1, r.x, r.y);
    const bad = TUNE.touch * this.fxC.control * clamp(0.012 + clamp((3 - near) / 3, 0, 1) * 0.07 + Math.max(0, v - 15) * 0.006 + (f.peak > 1.5 ? (f.kind === 'through' ? 0.22 : 0.06) : 0) - ((r.c.ball_control * r.mt) - 75) * 0.0018, 0.004, 0.4);
    if (r.pos !== 'GK' && this.rng.chance(bad)) {
      // control largo
      const n = hyp(f.ex - f.sx, f.ey - f.sy) || 1, w = 2.5 + this.rng.next() * 3, a = (this.rng.next() - 0.5) * 1.6;
      const dx = (f.ex - f.sx) / n, dy = (f.ey - f.sy) / n;
      this.lastTouch = r.i;
      this.lastTeam = r.team;
      this.looseBall(this.bx, this.by, (dx * Math.cos(a) - dy * Math.sin(a)) * w, (dy * Math.cos(a) + dx * Math.sin(a)) * w);
      return;
    }
    this.giveBall(r);
  }
  /** Caída de un balón alto: si hay uno de cada equipo, salto y duelo. */
  private landing(f: Flight, from: RP): boolean {
    const team = from.team, opp = (1 - team) as 0 | 1;
    const high = f.peak > 1.5;
    const pick = (tm: 0 | 1) => {
      let b: RP | null = null, bd = high ? 2.4 : 1.7;
      for (const i of this.onPitch[tm]) { const q = this.P[i]!; if (q.stun > 0 || q === from) continue; const d = hyp(q.x - f.ex, q.y - f.ey) - (q.i === f.to ? 0.4 : 0); if (d < bd) { bd = d; b = q; } }
      return b;
    };
    const a = pick(team), d = pick(opp);
    if (!a && !d) return false;
    if (a && (!d || !high)) { this.receive(f, from, a, 8); return true; }
    if (d && !a) { this.count(d, 'interceptions', 0.25); this.giveBall(d); return true; }
    a!.anim = d!.anim = 'head';
    a!.animT = d!.animT = 0.7;
    if (d!.pos === 'GK' && this.ax(opp, d!.x) < 17 && this.rng.chance(0.85)) { this.addRating(d!, 0.05); this.giveBall(d!); return true; }
    if (this.rng.chance(this.duel(a!, d!, 0.15))) {
      from.st.passes_ok++;
      this.stats[team].passes_ok++;
      this.addRating(a!, 0.03);
      this.lastTouch = a!.i;
      this.lastTeam = team;
      if (this.rng.chance(0.45)) this.giveBall(a!);
      else {
        // la baja o la prolonga hacia un compañero
        const m = this.onPitch[team].map((i) => this.P[i]!).filter((q) => q !== a && q.pos !== 'GK').sort((x, y) => hyp(x.x - a!.x, x.y - a!.y) - hyp(y.x - a!.x, y.y - a!.y))[0];
        const dx = (m ? m.x : f.ex + this.dir(team) * 8) - f.ex, dy = (m ? m.y : f.ey) - f.ey, n = hyp(dx, dy) || 1, w = Math.min(9, 3 + n * 0.5);
        this.looseBall(f.ex, f.ey, (dx / n) * w + (this.rng.next() - 0.5) * 3, (dy / n) * w + (this.rng.next() - 0.5) * 3, 1.5);
      }
    } else {
      this.count(d!, 'clearances', 0.35);
      this.addRating(d!, 0.03);
      this.lastTouch = d!.i;
      this.lastTeam = opp;
      if (this.rng.chance(0.3)) this.giveBall(d!);
      else this.looseBall(f.ex, f.ey, this.dir(opp) * (5 + this.rng.next() * 7), (this.rng.next() - 0.5) * 10, 3);
    }
    return true;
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
        this.event('goal', team, `¡GOL de ${p.info.short}${f.head ? ' de cabeza' : f.how ?? ''}!${assistText}`, { head: !!f.head, pid: p.info.id, pid2: f.assistBy !== undefined && f.assistBy >= 0 ? this.P[f.assistBy]!.info.id : undefined, x: f.sx, y: f.sy, xg });
        for (const i of this.onPitch[team]) {
          const q = this.P[i]!;
          if (hyp(q.x - p.x, q.y - p.y) < 25 || q.i === p.i) {
            q.anim = 'celebrate';
            q.animT = 9;
          }
        }
        this.celebrating = p.i;
        this.setDead('kickoff', opp, PITCH_L / 2, PITCH_W / 2, 48);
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
        } else if (this.rng.chance(0.68)) {
          this.deflectOut(gk ?? this.closestOf(opp, f.ex, f.ey)!, team);
        } else {
          // rechace hacia fuera: el balón sale botando de la parada
          const sg = f.ey > PITCH_W / 2 ? 1 : -1;
          this.lastTeam = opp;
          this.looseBall(f.ex, f.ey, -this.dir(team) * (6 + this.rng.next() * 7), sg * this.rng.next() * 9, 2.5);
        }
        return;
      }
      case 'block': {
        this.event('shot_blocked', team, `Tiro de ${p.info.short} bloqueado`, { pid: p.info.id, xg });
        const near = f.by !== undefined && f.by >= 0 ? this.P[f.by]! : this.closestOf(opp, f.ex, f.ey);
        if (near) this.addRating(near, 0.06);
        if (near) {
          this.lastTouch = near.i;
          this.lastTeam = opp;
        }
        if (near && this.rng.chance(0.48)) this.deflectOut(near, team);
        else if (near && this.rng.chance(0.25)) this.giveBall(near);
        else this.looseBall(f.ex, f.ey, this.dir(team) * -5 + (this.rng.next() - 0.5) * 8, (this.rng.next() - 0.5) * 12, 2);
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
        this.setDead('goalkick', opp, this.absX(opp, 5.5), PITCH_W / 2 + (f.ey > PITCH_W / 2 ? 5 : -5), 20);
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
      if (this.rng.chance(0.17)) {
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
      this.setDead('throw', team, clamp(x, 1, PITCH_L - 1), y < 0 ? 0 : PITCH_W, 11);
      return true;
    }
    if (x < 0 || x > PITCH_L) {
      // defiende esa portería el equipo que ataca hacia el otro lado
      const defending: 0 | 1 = (this.dir(0) > 0) === (x <= 0) ? 0 : 1;
      if (this.lastTeam === defending) this.corner((1 - defending) as 0 | 1, y);
      else this.setDead('goalkick', defending as 0 | 1, this.absX(defending as 0 | 1, 5.5), PITCH_W / 2 + (y > PITCH_W / 2 ? 5 : -5), 20);
      return true;
    }
    return false;
  }

  private corner(team: 0 | 1, y?: number) {
    this.stats[team].corners++;
    const cy = y === undefined ? (this.rng.chance(0.5) ? 0 : PITCH_W) : y > PITCH_W / 2 ? PITCH_W : 0;
    this.event('corner', team, `Córner para ${this.teams[team].short}`);
    this.setDead('corner', team, this.absX(team, PITCH_L), cy, 24);
  }

  private setDead(kind: Restart, team: 0 | 1, x: number, y: number, wait: number) {
    // ganando y con orden de perder tiempo, todo tarda más
    if (this.tactic[team].instr.timeWasting && this.score[team] > this.score[1 - team]! && kind !== 'penalty') wait *= 1.45;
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
    if (kind === 'corner') taker = byId(this.ay(team, y) > PITCH_W / 2 ? tac.takers.ckR ?? tac.takers.ck : tac.takers.ck);
    if (kind === 'freekick' && this.ax(team, x) > PITCH_L - 32) taker = byId(this.ay(team, y) > PITCH_W / 2 ? tac.takers.fkR ?? tac.takers.fk : tac.takers.fk);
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
    const wide = kind === 'corner' || (kind === 'freekick' && this.ax(team, x) > PITCH_L - 40 && Math.abs(y - PITCH_W / 2) > 10);
    this.dead = { kind, team, x, y, t: wait, taker: taker?.i ?? this.onPitch[team][0]!, place: spotFar ? wait * 0.4 : wait * 0.75, wall, ...(wide && taker ? { spots: setPiece(this, team, x, y, taker.i, kind === 'corner') } : {}) };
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
      // alguien lo devuelve: llega rodando y frenándose hasta el punto de saque (nunca aparece allí de golpe)
      const dx = d.x - this.bx, dy = d.y - this.by, l = hyp(dx, dy), v = clamp(Math.max(l * 1.5, l / Math.max(0.5, d.t - 0.8)), 1.8, 17) * dt;
      if (l <= v) { this.bx = d.x; this.by = d.y; } else { this.bx += (dx / l) * v; this.by += (dy / l) * v; }
      const up = d.kind === 'throw' && l < 0.6 && d.t < 3 && tk && tk.on && hyp(tk.x - d.x, tk.y - d.y) < 2 ? 2 : 0;
      this.bz += (up - this.bz) * 0.5;
      this.bvx = this.bvy = this.bvz = 0;
      if (d.t <= 0 && l > 0.7) { d.t = 0.2; return; }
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
    // de centro no se saca hasta que cada uno está en su campo
    if (d.kind === 'kickoff' && d.t > -14 && this.P.some((p) => p.on && this.ax(p.team, p.x) > PITCH_L / 2 + 0.8)) return;
    // el portero que acaba de entrar tiene que llegar a su portería
    if (d.t > -16) for (const tm of [0, 1] as const) { const g = this.gk(tm); if (g && g.i !== d.taker && this.ax(tm, g.x) > 17) return; }
    this.bx = d.x;
    this.by = d.y;
    this.dead = null;
    const team = d.team;
    this.afterSet = d.spots ? { t: this.t + 5, team, spots: d.spots } : null;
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
          const fk = (tk.c.fk_accuracy * tk.mt) * 0.7 + (tk.c.curve * tk.mt) * 0.3 + tk.sb.setpiece;
          // desde el lado de la pierna cambiada la rosca salva la barrera y se cierra al palo
          const leg = this.legSide(tk, ay), right = tk.info.foot === 'D';
          const xg = clamp(0.06 * Math.pow(fk / 78, 2.2) * (dist < 22 ? 1.2 : 0.85) * (1 + leg * 0.12), 0.015, 0.17);
          const curl = (right ? 1 : -1) * dist * clamp(((tk.c.curve * tk.mt) - 25) / 60, 0.1, 1.05) * (0.09 + this.rng.next() * 0.05);
          this.stats[team].shots++;
          this.stats[team].xg += xg;
          tk.st.shots++;
          tk.st.xg += xg;
          const gk = this.gk((1 - team) as 0 | 1);
          const u = this.rng.next();
          const outcome: Flight['outcome'] = u < xg ? 'goal' : u < xg + 0.3 ? 'save' : u < xg + 0.5 ? 'block' : 'wide';
          const gy = PITCH_W / 2 + (leg >= 0 && this.rng.chance(0.7) ? (right ? 1 : -1) * this.dir(team) * (1.8 + this.rng.next() * 1.5) : (this.rng.next() - 0.5) * 6);
          this.fly({ kind: 'shot', from: tk.i, to: gk?.i ?? -1, ex: outcome === 'block' ? d.x + this.dir(team) * 9 : this.absX(team, PITCH_L + (outcome === 'goal' ? 1.5 : outcome === 'wide' ? 3.5 : -0.7)), ey: outcome === 'wide' ? PITCH_W / 2 + (this.rng.chance(0.5) ? 5 : -5) : gy, ez: outcome === 'block' ? 1.4 : 0.4 + this.rng.next() * 1.8, k: 0.12, outcome, xg, shooter: tk.i, assistBy: -1, curl: outcome === 'block' ? curl * 0.4 : curl, how: ' de falta' }, 22);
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
          if (L > 25 + tk.sb.far) continue;
          const v = this.nearestOpp(opp, q.x, q.y) - L * (tk.sb.far ? 0.06 : 0.15) + (tk.sb.far && this.ax(team, q.x) > PITCH_L - 17 ? 4 + q.air * 0.05 : 0) + (this.ax(team, q.x) - this.ax(team, tk.x)) * 0.05;
          if (v > bv) {
            bv = v;
            best = q;
          }
        }
        if (best) {
          this.pass(tk, best, 'pass', best.x, best.y, false, true);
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
  /** Equipo que lleva la iniciativa: el que la tiene, el que la ha pasado o, si está suelta, el último que la tuvo. */
  private side(): 0 | 1 {
    if (this.ball === 'owned' && this.owner >= 0) return this.P[this.owner]!.team;
    if (this.ball === 'flight' && this.flight) return this.P[this.flight.from]!.team;
    if (this.dead) return this.dead.team;
    if (this.reserve >= 0) return this.P[this.reserve]!.team;
    return this.possTeam;
  }
  /** Punto de referencia para colocarse: donde está el balón o donde va a caer. */
  ref(): [number, number] {
    if (this.dead) return [this.dead.x, this.dead.y];
    const f = this.flight;
    if (f && f.kind !== 'shot') return [clamp(f.ex, 0, PITCH_L), clamp(f.ey, 0, PITCH_W)];
    return [clamp(this.bx, 0, PITCH_L), clamp(this.by, 0, PITCH_W)];
  }
  /** El balón «visto por el equipo»: el bloque lo sigue con calma, no salta con cada pase. */
  calmRef: [number, number] = [PITCH_L / 2, PITCH_W / 2];
  private calm(dt: number) {
    const [x, y] = this.ref(), c = this.calmRef, d = hyp(x - c[0], y - c[1]);
    // cuanto más lejos ha ido el balón, más rápido se mueve el bloque
    const k = 1 - Math.exp(-dt / (this.dead ? 0.6 : d > 30 ? 0.7 : 1.15));
    c[0] += (x - c[0]) * k;
    c[1] += (y - c[1]) * k;
  }
/** Dónde juega cada hueco del dibujo con balón o sin él (ver `phaseSlots`). */
  shapeOf(team: 0 | 1, attacking: boolean): { row: number; col: number }[] {
    const t = this.tactic[team], k = attacking ? 0 : 1, I = t.instr;
    let h = 7;
    for (const s of t.slots) h = (Math.imul(h, 31) + s.row * 5 + s.col + s.role.charCodeAt(0) * 41 + s.role.length * 7) | 0;
    const key = `${h}${attacking ? I.shapeAtt : I.shapeDef}`, c = this.shapes[team * 2 + k];
    if (c && c.key === key) return c.v;
    const v = phaseSlots(t.slots, I, attacking);
    this.shapes[team * 2 + k] = { key, v };
    return v;
  }
  private shapes: ({ key: string; v: { row: number; col: number }[] } | undefined)[] = [];
  roleOf(p: RP): RoleDef {
    return roleOf(p, p.role);
  }
  /** Profundidad (desde su portería) del penúltimo defensor de `team`: por detrás de él, un rival está adelantado. */
  lastMan(team: 0 | 1): number {
    return PITCH_L - this.offsideLine((1 - team) as 0 | 1);
  }
  /** Cada cuánto piensan (s). */
  readonly planDt = 0.4;
  private planKey = '';

  private movePlayers(dt: number) {
    const att = this.side();
    this.calm(dt);
    const cel = !!this.dead && this.dead.kind === 'kickoff';
    for (const tm of this.onPitch) for (const i of tm) {
      const p = this.P[i]!;
      p.stun = Math.max(0, p.stun - dt);
      p.burst = Math.max(0, p.burst - dt);
      if (p.animT > 0) {
        p.animT -= dt;
        if (p.animT <= 0) p.anim = null;
      }
    }
    // se piensa cada 0,4 s, y al momento si el balón cambia de manos
    const key = `${this.ball}${this.owner}${this.flight ? this.flight.from : ''}${this.dead ? this.dead.kind : ''}`;
    if (key !== this.planKey || this.stepN % (this.dead ? 5 : 2) === 0) {
      this.planKey = key;
      if (!cel) for (const tm of [0, 1] as const) {
        think(this, tm, att === tm);
        const g = this.gk(tm);
        if (g && !(this.ball === 'owned' && this.owner === g.i)) keeper(this, g, att === tm);
      }
    }
    if (this.dead) {
      for (const tm of [0, 1] as const) for (const i of this.onPitch[tm]) this.deadTarget(this.P[i]!, att === tm);
    } else if (this.ball === 'owned' && this.owner >= 0) {
      const p = this.P[this.owner]!;
      if (this.stepN % 2 === 0 || this.trick || hyp(p.tx - p.x, p.ty - p.y) < 1.2) this.carryDir(p);
      p.urg = this.carryU;
      p.shape = false;
      p.job = 'balón';
    } else if (this.ball === 'loose') this.chaseLoose();
    else if (this.flight) {
      const f = this.flight;
      if (f.to >= 0 && f.kind !== 'shot') {
        const r = this.P[f.to]!;
        const [x, y] = f.kind === 'cross' ? [f.ex, f.ey] : this.meet(r, f);
        r.tx = x;
        r.ty = y;
        r.urg = 1;
        r.shape = false;
        r.job = 'recibe';
      }
      if (f.duel !== undefined && f.duel >= 0) {
        const q = this.P[f.duel]!;
        q.tx = f.ex + this.dir(q.team) * -0.5;
        q.ty = f.ey;
        q.urg = 1;
        q.shape = false;
      }
    }
    if (this.afterSet) this.holdSet();
    // primero se deciden todos los destinos y luego se mueven todos (así ningún equipo ve antes al otro)
    const f = this.flight;
    const keep = this.ball === 'flight' && f && f.kind === 'shot' && f.gy !== undefined ? this.gk((1 - this.P[f.from]!.team) as 0 | 1) : null;
    for (const tm of [0, 1] as const)
      for (const i of this.onPitch[tm]) {
        const p = this.P[i]!;
        if (p === keep) { this.moveKeeper(p, f!, dt); continue; }
        const u = p.anim === 'fall' ? 0 : p.anim === 'celebrate' ? 0.75 : p.urg;
        this.moveOne(p, dt, p.shape && p.anim !== 'celebrate' ? -u : u);
      }
    this.separate();
  }
  /** Dónde sale el receptor a por el pase: si le aprietan, al encuentro; si no, donde va. */
  private meet(r: RP, f: Flight): [number, number] {
    if (f.peak > 1.5) return [f.ex, f.ey];
    const tight = this.nearestOpp((1 - r.team) as 0 | 1, f.ex, f.ey, true) < 4.5;
    for (let u = tight ? 0.4 : 0.8; u < 0.99; u += 0.1) {
      const left = u * f.T - f.t;
      if (left < 0.05) continue;
      const [x, y] = this.flightPoint(u);
      if (Math.max(0, hyp(r.x - x, r.y - y) - 0.5) / (r.vmax * 0.92) + 0.1 < left) return [x, y];
    }
    return [f.ex, f.ey];
  }
  /** Balón suelto: de cada equipo van los que antes llegan, al punto donde lo alcanzan. */
  private chaseLoose() {
    const vx = this.bvx, vy = this.bvy;
    for (const tm of [0, 1] as const) {
      const mine = this.reserve >= 0 && this.P[this.reserve]!.team === tm;
      let a: RP | null = null, at = 99, ax = 0, ay = 0, b: RP | null = null, bt = 99, bx = 0, by = 0;
      for (const i of this.onPitch[tm]) {
        const p = this.P[i]!;
        if (p.stun > 0.4 || (mine && i !== this.reserve)) continue;
        const [x0, y0] = [clamp(this.bx, 0, PITCH_L), clamp(this.by, 0, PITCH_W)];
        if (p.pos === 'GK' && (this.ax(tm, x0) > 19 || Math.abs(y0 - PITCH_W / 2) > 21)) continue;
        const v = p.vmax * 0.92;
        let t = 0, x = this.bx, y = this.by;
        for (t = 0.1; t < 5; t += 0.35) {
          const w = (1 - Math.pow(0.4, t)) / 0.916;
          x = this.bx + vx * w;
          y = this.by + vy * w;
          if (Math.max(0, hyp(p.x - x, p.y - y) - 0.7) <= v * Math.max(0, t - 0.1)) break;
        }
        if (t < at) { b = a; bt = at; bx = ax; by = ay; a = p; at = t; ax = x; ay = y; } else if (t < bt) { b = p; bt = t; bx = x; by = y; }
      }
      const send = (p: RP | null, x: number, y: number) => { if (!p) return; p.tx = clamp(x, -1, PITCH_L + 1); p.ty = clamp(y, -1, PITCH_W + 1); p.urg = 1; p.shape = false; p.job = 'va a por ella'; };
      send(a, ax, ay);
      if (b && bt < at + 0.8 && bt < 2.2 && b.pos !== 'GK') send(b, bx, by);
    }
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

  /** Colocación en las jugadas a balón parado. */
  private deadTarget(p: RP, attacking: boolean) {
    const d = this.dead!;
    if (d.kind === 'kickoff' || d.kind === 'penalty') { p.urg = 0.5; p.shape = d.kind !== 'kickoff' || p.anim !== 'celebrate'; p.job = ''; p.run = 0; }
    if (d.taker === p.i && p.anim !== 'celebrate') {
      p.urg = d.t < 5 ? 0.62 : 0.45;
      p.shape = false;
      p.job = 'saca';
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
      p.tx = this.absX(p.team, (KICK[s.row]! - (p.team !== d.team && s.row >= 4 && s.col === 2 ? 0.088 : 0)) * PITCH_L);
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
      p.urg = 0.6;
      p.shape = false;
      p.job = 'barrera';
      const gx = this.absX(d.team, PITCH_L) - d.x, gy = PITCH_W / 2 - d.y, n = hyp(gx, gy) || 1;
      const o = (wi - (d.wall.length - 1) / 2) * 0.62;
      p.tx = d.x + (gx / n) * 9.15 - (gy / n) * o;
      p.ty = d.y + (gy / n) * 9.15 + (gx / n) * o;
      return;
    }
    if (d.spots) {
      p.shape = true;
      p.run = 0;
      if (p.pos === 'GK') {
        p.tx = attacking ? this.absX(p.team, 15) : this.absX(d.team, PITCH_L - 1.1);
        p.ty = PITCH_W / 2 + (attacking ? 0 : d.y > PITCH_W / 2 ? 0.6 : -0.6);
        p.urg = 0.5;
        return;
      }
      const at = d.spots[p.i];
      if (at) {
        p.tx = at[0];
        p.ty = at[1];
        const l = hyp(p.tx - p.x, p.ty - p.y);
        p.urg = l > 25 ? 0.72 : l > 8 ? 0.58 : 0.45;
        p.job = 'estrategia';
      }
      return;
    }
    // en lo demás vale lo que dice la cabeza, sin prisas
    p.urg = Math.min(p.urg, d.t < 3 ? 0.72 : 0.6);
  }
  /** Tras el golpeo de un córner, los del área atacan o defienden la caída en vez de irse a su sitio. */
  private afterSet: { t: number; team: 0 | 1; spots: Record<number, [number, number]> } | null = null;
  private holdSet() {
    const A = this.afterSet!;
    if (this.t > A.t || this.dead || this.ax(A.team, this.bx) < 70 || (this.ball === 'owned' && this.P[this.owner]!.team !== A.team)) { this.afterSet = null; return; }
    const [rx, ry] = this.ref();
    for (const k in A.spots) {
      const p = this.P[+k]!, at = A.spots[+k]!;
      if (!p.on || p.i === this.owner || (this.flight && (this.flight.to === p.i || this.flight.duel === p.i)) || p.job === 'va a por ella' || p.ch) continue;
      // solo se acercan los que lo tienen a mano; los demás guardan su sitio por si queda suelta
      const box = this.ax(A.team, at[0]) > PITCH_L - 22, d = hyp(rx - at[0], ry - at[1]);
      const near = box && d < 7 ? 0.32 - d * 0.036 : 0.06;
      p.tx = at[0] + (rx - at[0]) * near + (p.team === A.team && box ? this.dir(A.team) * 1.8 : 0);
      p.ty = at[1] + (ry - at[1]) * near;
      p.urg = box ? 0.8 : 0.5;
      p.shape = !box;
      p.job = 'estrategia';
    }
  }

  /** `urg` negativo: solo se está colocando (anda o trota hacia su sitio, sin tirones); positivo: jugada activa. */
  private moveOne(p: RP, dt: number, urg: number) {
    const shape = urg < 0, urgency = Math.abs(urg);
    const e = p.energy / 100;
    let vmax = p.vk * this.fxC.corre * (0.78 + 0.22 * Math.sqrt(e)) * (p.injured ? 0.6 : 1) * (this.owner === p.i ? 0.86 + p.sb.pace * 0.005 : 1) * (1 + 0.5 * this.edge[p.team][this.possTeam === p.team ? 0 : 1]);
    // con un defensor delante no se pasa por encima: o se para, o se va hacia un lado, o le regatea
    let bx = 0, by = 0;
    if (this.owner === p.i && p.stun <= 0) {
      const dx = p.tx - p.x, dy = p.ty - p.y, n = hyp(dx, dy) || 1;
      for (const i of this.onPitch[(1 - p.team) as 0 | 1]) {
        const q = this.P[i]!;
        if (q.stun > 0) continue;
        const ex = q.x - p.x, ey = q.y - p.y, d = hyp(ex, ey);
        if (d > 2.6 || d < 0.05 || (ex * dx + ey * dy) / (d * n) < 0.35) continue;
        const w = clamp((2.6 - d) / 1.3, 0, 1);
        bx += (ex / d) * w;
        by += (ey / d) * w;
        vmax *= 1 - 0.35 * w;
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
    const acc = shape && !near ? MOVE.acc : p.ak * (p.burst > 0 ? 2.4 : 1) * (want > v0 ? 1 - MOVE.fade * Math.min(1, v0 / vmax) : 1);
    if (p.stun > 0 && p.anim === 'fall') want = 0;
    if (d > 0) {
      dx /= d;
      dy /= d;
    }
    let tvx = dx * want, tvy = dy * want;
    if (bx || by) {
      const bn = hyp(bx, by), w = Math.min(1, bn), ux = bx / bn, uy = by / bn, into = tvx * ux + tvy * uy;
      if (into > 0) { tvx -= ux * into * w; tvy -= uy * into * w; }
    }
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
      const lx = this.bx - p.x, ly = this.by - p.y;
      const ln = hyp(lx, ly) || 1;
      p.fx = p.fx * 0.8 + (lx / ln) * 0.2;
      p.fy = p.fy * 0.8 + (ly / ln) * 0.2;
    }
    // cansancio: correr gasta, andar recupera un poco
    const intensity = sp / 8;
    p.energy -= dt * this.fxC.cansa * (0.0045 + intensity * intensity * 0.0125) * p.ek * (p.pos === 'GK' ? 0.25 : 1) * (0.88 + this.tactic[p.team].instr.press * 0.0024);
    p.energy = clamp(p.energy, 10, 100);
    if ((this.stepN + p.i) % 5 === 0) this.tune(p);
    if ((this.stepN + p.i) % 25 === 0 && !p.injured && this.rng.chance(25 * dt * 0.0000012 * this.fxC.lesion * (1 + (1 - e) * 4) * (intensity + 0.2) * tiredRisk(p))) this.injure(p);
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
    let r = 6.62 - (EXPECTED[p.pos] ?? 0.6) * Math.min(1.1, mins / 90);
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
  /** Cambios pedidos con el balón en juego: esperan a que se pare. */
  orders: [Order | null, Order | null] = [null, null];
  /** Pide unos cambios (y la colocación con la que se queda el equipo). Con el juego parado se hacen ya; si no, en la próxima parada. */
  order(team: 0 | 1, o: Order | null): string | null {
    this.orders[team] = null;
    if (!o) return null;
    if (o.subs.length > this.subsLeft[team]) return 'No quedan tantos cambios.';
    for (const [out, inn] of o.subs) {
      const a = this.P.find((p) => p.info.id === out && p.team === team && p.on), b = this.P.find((p) => p.info.id === inn && p.team === team && !p.on && !p.usedSub && p.exitT === null && !p.sentOff);
      if (!a || !b) return 'Cambio no válido.';
    }
    this.orders[team] = structuredClone(o);
    if (this.dead || !this.stepN || !o.subs.length) this.runOrder(team);
    return null;
  }
  private runOrder(team: 0 | 1) {
    const o = this.orders[team]!;
    this.orders[team] = null;
    let ok = 0;
    for (const [out, inn] of o.subs) if (!this.apply({ team, sub: { out, in: inn } })) ok++;
    if (o.t && (ok || !o.subs.length)) this.reform(team, { ...o.t, instr: this.tactic[team].instr });
  }
  /** Qué decide solo el entrenador del equipo del usuario: todo, o solo los cambios de jugadores. */
  onlySubs: [boolean, boolean] = [false, false];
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
      // con el balón en juego, la portería no puede quedarse vacía mientras el nuevo llega
      if (inn.pos === 'GK' && !this.dead) { inn.x = out.x; inn.y = out.y; }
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
      if (iv.slots) this.reform(team, { ...this.tactic[team], slots: iv.slots, formation: guessFormation(iv.slots) });
      return null;
    }
    if (iv.slots) this.reform(team, { ...this.tactic[team], slots: iv.slots, formation: guessFormation(iv.slots) });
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
      this.shiftAt[team] = this.t;
      if (iv.plan) this.event('tactic', team, `${this.teams[team].short}: ${iv.plan === 'mio' ? 'vuelve a su plan' : PLANS[iv.plan].name.toLowerCase()}`);
    }
    if (iv.slots || iv.instr) this.planOf[team] = iv.plan ?? null;
    return null;
  }

  /** Qué plan rápido lleva puesto cada uno y cuándo tocó algo por última vez. */
  planOf: [PlanKey | null, PlanKey | null] = ['mio', 'mio'];
  private shiftAt: [number, number] = [-9999, -9999];
  private flankAt: [number, number] = [-9999, -9999];
  /** Última lectura que hizo cada entrenador del rival, para darse cuenta de lo que cambia. */
  private read: [Read | null, Read | null] = [null, null];
  /** Cómo juega ahora un equipo, en lo que se ve desde el otro banquillo. */
  look(team: 0 | 1): Read {
    const t = this.tactic[team], sl = t.slots.filter((s) => s.pid !== null);
    return { f: t.formation, up: sl.filter((s) => s.row >= 4 && s.col >= 1 && s.col <= 3).length, back: sl.filter((s) => s.row === 1).length, mid: sl.filter((s) => s.row >= 2 && s.row <= 4 && s.col >= 1 && s.col <= 3).length, ment: t.instr.mentality, press: t.instr.press, line: t.instr.line, focus: t.instr.focus };
  }
  /** Qué hacer si el rival ha tocado algo desde la última vez que se le miró. */
  private answers(team: 0 | 1): ReturnType<Match['advice']> {
    const opp = (1 - team) as 0 | 1, now = this.look(opp), was = this.read[team], I = this.tactic[team].instr, out: ReturnType<Match['advice']> = [];
    if (!was || this.t - this.shiftAt[team] < 240) return out;
    const gd = this.score[team] - this.score[opp]!, form = now.f !== was.f ? ` (${now.f})` : '';
    const say = (text: string, why: string, instr: Partial<Instructions>, prio: number) => { if (Object.entries(instr).some(([k, v]) => I[k as keyof Instructions] !== v)) out.push({ kind: 'instr', text, why, iv: { team, instr }, prio, reply: true }); };
    const late = gd < 0 && this.t > 3000; // perdiendo, no es momento de echarse atrás
    if (!late && (now.up > was.up || (now.ment >= was.ment + 1 && now.ment >= 4))) say('Protegerse y salir a la espalda', `Han metido más gente arriba${form}: atrás dejan sitio para correr.`, { counter: true, line: clamp(I.line - 10, 30, 60), shapeDef: gd > 0 ? 'extremos' : I.shapeDef ?? 'base', passing: Math.max(I.passing, 58) }, 4.4);
    else if (now.back > was.back || (now.ment < was.ment && now.ment <= 2) || now.line <= was.line - 14) say('Abrir el campo contra su muro', `Se han metido atrás${form}: hay que ensanchar y mover rápido.`, { width: Math.max(I.width, 68), tempo: Math.max(I.tempo, 58), line: Math.max(I.line, 58), counter: false, shapeAtt: 'laterales', ...(gd <= 0 ? { mentality: Math.max(I.mentality, 4) } : {}) }, 4.2);
    else if (now.press >= was.press + 14) say('Saltarse su presión', 'Han subido a presionar: balón más directo y menos riesgo atrás.', { passing: Math.max(I.passing, 64), shapeAtt: 'pivote' }, 4);
    else if (now.mid > was.mid) say('Juntarse por dentro', `Han puesto uno más en el medio${form}: que no nos lo ganen.`, { compact: Math.max(I.compact, 62), width: Math.min(I.width, 50) }, 3.9);
    else if (now.line >= was.line + 14) say('Buscar la espalda', 'Han adelantado la defensa: hay campo detrás.', { counter: true, passing: Math.max(I.passing, 62) }, 4);
    else if (now.focus !== was.focus && (now.focus === 'left' || now.focus === 'right') && gd >= 0) say('Que los extremos ayuden atrás', `Ahora cargan por su ${now.focus === 'left' ? 'izquierda' : 'derecha'}.`, { shapeDef: 'extremos' }, 3.6);
    return out;
  }
  /** Pone una táctica guardada con los que están en el campo: su dibujo y sus órdenes, sin tocar quién juega. */
  presetIv(team: 0 | 1, t: Pick<Tactic, 'slots' | 'instr'>): Intervention {
    return { team, instr: { shapeAtt: 'base', shapeDef: 'base', ...t.instr }, slots: this.arrange(team, this.onPitch[team].map((i) => this.P[i]!), t.slots) };
  }
  /** Lo que hay que cambiar para poner un plan rápido con los que están en el campo. */
  planIv(team: 0 | 1, k: PlanKey): Intervention {
    const mine = this.teams[team].tactic, now = this.tactic[team];
    if (k === 'mio') {
      const same = guessFormation(now.slots) === guessFormation(mine.slots);
      return { team, plan: k, instr: { shapeAtt: 'base', shapeDef: 'base', ...mine.instr }, ...(same ? {} : { slots: this.arrange(team, this.onPitch[team].map((i) => this.P[i]!), mine.slots) }) };
    }
    const P = PLANS[k], r = P.want ? this.redraw(team, P.want, this.onPitch[team].map((i) => this.P[i]!)) : null;
    return { team, plan: k, instr: P.instr, ...(r ? { slots: r.slots } : {}) };
  }
  /**
   * Otro dibujo con esta gente: más ataque, más defensa o más medios. No es subir a uno: se recoloca el equipo entero
   * en la formación que mejor les va, y solo si cada uno sabe jugar donde le toca.
   */
  private redraw(team: 0 | 1, want: 'att' | 'def' | 'mid', list: RP[]): { f: string; slots: Slot[]; v: number; moved: RP[] } | null {
    const cur = this.tactic[team].slots;
    const count = (sl: { row: number; col: number }[]) => ({ att: sl.filter((x) => x.row >= 4).length, def: sl.filter((x) => x.row === 1 || (x.row === 2 && (x.col === 0 || x.col === 4))).length, mid: sl.filter((x) => (x.row === 2 || x.row === 3 || x.row === 4) && x.col >= 1 && x.col <= 3).length });
    const live = (sl: Slot[]) => sl.filter((x) => x.pid !== null), c0 = count(live(cur));
    const at = (sl: Slot[], p: RP) => sl.find((x) => x.pid === p.info.id);
    let best: { f: string; slots: Slot[]; v: number; moved: RP[] } | null = null;
    const now = guessFormation(cur);
    for (const f of FORMATION_NAMES) {
      if (f === now || (list.length === 11 && count(emptySlots(f))[want] - c0[want] < 1)) continue;
      const slots = this.arrange(team, list, emptySlots(f)), c = count(live(slots));
      if (list.some((p) => !at(slots, p) || (p.pos !== 'GK' && !knowsPos(p.info.positions, slotPos(at(slots, p)!))))) continue;
      const more = c[want] - c0[want];
      if (more < 1 || (want === 'att' && c.def < 3)) continue;
      const v = list.reduce((s, p) => s + placeValue(p.info, slotPos(at(slots, p)!)), 0) / list.length + Math.min(2, more) * 0.9;
      const moved = list.filter((p) => p.on && slotPos(at(slots, p)!) !== p.pos);
      if (!best || v > best.v) best = { f, slots, v, moved };
    }
    return best;
  }

  /** Nueva colocación con los jugadores ya puestos (por id) en sus huecos. */
  reform(team: 0 | 1, t: Tactic) {
    const nt = structuredClone(t);
    const before = this.tactic[team].formation;
    const on = this.onPitch[team].map((i) => this.P[i]!);
    // quien ya no está en el campo no ocupa hueco, y nadie se queda sin el suyo
    const seen = new Set<number>();
    for (const s of nt.slots) {
      if (s.pid !== null && (seen.has(s.pid) || !on.some((p) => p.info.id === s.pid))) s.pid = null;
      if (s.pid !== null) seen.add(s.pid);
    }
    for (const p of on) if (!seen.has(p.info.id)) {
      const free = nt.slots.map((s, i) => ({ s, i })).filter(({ s }) => s.pid === null && (s.row === 0) === (p.pos === 'GK')).sort((x, y) => placeValue(p.info, slotPos(y.s)) - placeValue(p.info, slotPos(x.s)))[0] ?? { s: nt.slots.find((s) => s.pid === null)! };
      free.s.pid = p.info.id;
    }
    this.tactic[team] = { ...nt, instr: { ...this.tactic[team].instr, ...nt.instr } };
    for (const p of on) {
      p.slot = nt.slots.findIndex((s) => s.pid === p.info.id);
      p.pos = slotPos(nt.slots[p.slot]!);
      p.role = nt.slots[p.slot]!.role;
    }
    if (t.formation !== before) this.event('tactic', team, `${this.teams[team].short} cambia a ${t.formation}`);
  }

  /** Coloca a unos jugadores en unos huecos moviendo lo mínimo (los que ya estaban, donde estaban si se puede). */
  private arrange(team: 0 | 1, list: RP[], slots: Slot[]): Slot[] {
    const cur = this.tactic[team].slots;
    const few = list.length < slots.length;
    const a = bestAssignment(list.map((p) => slots.map((s) => {
      if ((s.row === 0) !== (p.info.positions[0] === 'GK') && !(p.on && (cur[p.slot]!.row === 0) === (s.row === 0))) return -500;
      const c = p.on ? cur[p.slot]! : null;
      const stay = c ? (c.row === s.row && c.col === s.col ? 7 : -((c.row - s.row) ** 2 * 0.8 + (c.col - s.col) ** 2)) : 0;
      return placeValue(p.info, slotPos(s)) + stay + (few ? (s.row === 0 ? 200 : s.row === 1 ? 45 : s.row === 2 ? 18 : s.row === 5 ? 8 : 0) : 0);
    })));
    const out = slots.map((s) => ({ ...s, pid: null as number | null }));
    list.forEach((p, k) => {
      const i = a[k]!;
      if (i < 0) return;
      const same = p.on && cur[p.slot] && cur[p.slot]!.row === out[i]!.row && cur[p.slot]!.col === out[i]!.col;
      out[i] = { ...out[i]!, pid: p.info.id, role: same ? p.role : bestRole(p.info, slotPos(out[i]!), p.on ? p.role : out[i]!.role) };
    });
    return out;
  }

  /**
   * Quién entra por quién y cómo queda el equipo. Solo propone a gente que sabe jugar donde acaba; si hace falta,
   * mueve a un compañero que también sepa. `must`: hay que cambiarlo sí o sí (lesión).
   */
  planSub(team: 0 | 1, out: RP, must = false, slots?: Slot[], only?: (b: RP) => boolean): { inn: RP; slots: Slot[]; moved: RP[]; v: number } | null {
    const on = this.onPitch[team].map((i) => this.P[i]!);
    const bench = this.bench[team].map((i) => this.P[i]!).filter((p) => !p.usedSub && p.exitT === null && !p.injured && (!only || only(p)));
    const base = slots ?? this.tactic[team].slots;
    const fresh = (p: RP) => 0.86 + 0.14 * Math.min(1, p.energy / 85);
    const worth = (p: RP, q: Pos) => placeValue(p.info, q) * fresh(p);
    let best: { inn: RP; slots: Slot[]; moved: RP[]; v: number } | null = null;
    const before = worth(out, out.pos);
    for (const b of bench) {
      if ((b.info.positions[0] === 'GK') !== (out.pos === 'GK')) continue;
      const list = [...on.filter((p) => p !== out), b];
      const sl = this.arrange(team, list, base);
      const at = (p: RP) => slotPos(sl.find((s) => s.pid === p.info.id)!);
      if (!sl.some((s) => s.pid === b.info.id)) continue;
      const known = knowsPos(b.info.positions, at(b));
      const moved = list.filter((p) => p !== b && at(p) !== p.pos);
      if (!must && (!known || moved.some((p) => !knowsPos(p.info.positions, at(p))))) continue;
      let v = worth(b, at(b)) - before - (known ? 0 : 25);
      for (const p of moved) v += worth(p, at(p)) - worth(p, p.pos) - 1.5;
      if (!best || v > best.v) best = { inn: b, slots: sl, moved, v };
    }
    return best;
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
  advice(team: 0 | 1): { kind: 'sub' | 'instr' | 'formation' | 'info'; text: string; why: string; iv?: Intervention; prio: number; reply?: boolean }[] {
    const out: ReturnType<Match['advice']> = this.answers(team);
    const min = this.t / 60;
    const gd = this.score[team] + this.agg[team] - this.score[1 - team]! - this.agg[1 - team]!;
    const I = this.tactic[team].instr;
    const opp = (1 - team) as 0 | 1;
    const players = this.onPitch[team].map((i) => this.P[i]!);
    const subOf = (p: RP, why: string, prio: number, text: (s: RP) => string, floor: number, must = false) => {
      const r = this.planSub(team, p, must);
      if (!r || (!must && r.v < floor)) return;
      const mv = r.moved.map((q) => `${q.info.short} pasa a ${POS_ES[slotPos(r.slots.find((s) => s.pid === q.info.id)!)]}`);
      out.push({ kind: 'sub', text: text(r.inn) + (mv.length ? ` (${mv.join(', ')})` : ''), why, iv: { team, sub: { out: p.info.id, in: r.inn.info.id }, slots: r.slots }, prio });
    };
    if (this.subsLeft[team] > 0) {
      for (const p of players) if (p.injured) subOf(p, `${p.info.short} está lesionado.`, 10, (s) => `Cambiar a ${p.info.short} por ${s.info.short}`, -99, true);
      if (min >= 45 && min < 55) {
        // al descanso, el que está haciendo un mal partido ya no sale
        const p = players.filter((q) => q.pos !== 'GK' && this.liveRating(q) < 5.6).sort((a, b) => this.liveRating(a) - this.liveRating(b))[0];
        if (p) subOf(p, `Mal partido hasta ahora (nota ${this.liveRating(p).toFixed(1).replace('.', ',')}).`, 4.9, (s) => `Cambiar a ${p.info.short} por ${s.info.short}`, -5);
      }
      if (min >= 55) {
        // cansado: el que entra puede ser algo peor, pero no un parche
        const lim = min < 62 ? 58 : min < 70 ? 69 : 75;
        const tired = players.filter((p) => p.pos !== 'GK' && !p.injured && p.energy < lim).sort((a, b) => a.energy - b.energy);
        for (const p of tired.slice(0, 4)) subOf(p, `${p.info.short} va ${p.energy < 58 ? 'muy ' : ''}cansado (${Math.round(p.energy)} %).`, 5 + (lim - p.energy) / 14, (s) => `Meter a ${s.info.short} por ${p.info.short}`, -4 - (lim - p.energy) * 0.25);
        // el que no está jugando bien: cuanto peor nota, más se acepta que entre alguien con menos media
        const poor = players.filter((p) => p.pos !== 'GK' && this.t - p.enterT > 1800 && this.liveRating(p) < 6.15).sort((a, b) => this.liveRating(a) - this.liveRating(b));
        for (const p of poor.slice(0, 2)) { const r = this.liveRating(p); subOf(p, `No está en el partido (nota ${r.toFixed(1).replace('.', ',')}).`, 4.6 + (6.15 - r) * 0.8, (s) => `Cambiar a ${p.info.short} por ${s.info.short}`, -4 - (6.15 - r) * 5); }
        this.spare(team, min, gd, players, (x) => out.push(x));
      }
      if (min >= 44) {
        // amonestado, entra mucho o le están buscando: mejor no jugársela
        const near = (p: RP) => { const c = this.tactic[team].slots[p.slot]!.col, f = this.tactic[opp].instr.focus; return (f === 'left' && c === 4) || (f === 'right' && c === 0) ? 1 : 0; };
        const risk = players.filter((p) => p.yellow === 1 && p.pos !== 'GK' && ROLE[p.role]!.b.back >= 0.55).map((p) => ({ p, r: (p.a.aggression - 55) / 30 + p.st.fouls * 0.3 + near(p) * 0.8 + ROLE[p.role]!.b.back * 0.5 })).sort((a, b) => b.r - a.r)[0];
        if (risk && risk.r > 1.15 && min < 82) subOf(risk.p, near(risk.p) ? 'Tiene amarilla y le están atacando por su banda.' : 'Tiene amarilla y entra mucho: riesgo de roja.', 4 + Math.min(1.4, risk.r * 0.6), (s) => `Quitar a ${risk.p.info.short} (amarilla) por ${s.info.short}`, -4);
      }
      // expulsión: si falta un central (o el que hay no lo es), entra uno y se sacrifica a uno de arriba
      if (players.length < 11) {
        const back = players.filter((p) => { const s = this.tactic[team].slots[p.slot]!; return s.row === 1 && s.col >= 1 && s.col <= 3; });
        const lame = back.length < 2 || back.some((p) => !knowsPos(p.info.positions, 'CB'));
        if (lame && gd > -2) for (const p of players.filter((q) => this.tactic[team].slots[q.slot]!.row >= 4).sort((a, b) => a.info.ovr * a.energy - b.info.ovr * b.energy).slice(0, 2)) {
          const n = out.length;
          subOf(p, 'Nos falta un central: hay que recomponer la defensa.', 9, (s) => `Recomponer atrás: ${s.info.short} por ${p.info.short}`, -14);
          if (out.length > n && out[n]!.iv?.sub && !this.P.find((q) => q.info.id === out[n]!.iv!.sub!.in)!.info.positions.includes('CB')) out.length = n;
          else if (out.length > n) break;
        }
      }
    }

    /* cambiar el dibujo entero, con un cambio de piezas si hace falta */
    const cool = this.t - this.shiftAt[team];
    const swapFor = (want: 'att' | 'def', from: (r: number, c: number) => boolean, into: Pos[]) => {
      if (this.subsLeft[team] <= 0) return null;
      const bench = this.bench[team].map((i) => this.P[i]!).filter((p) => !p.usedSub && p.exitT === null && !p.injured && p.info.positions.some((q) => into.includes(q))).sort((a, b) => b.info.ovr - a.info.ovr).slice(0, 2);
      const outs = players.filter((p) => { const x = this.tactic[team].slots[p.slot]!; return p.pos !== 'GK' && from(x.row, x.col); }).sort((a, b) => a.energy + a.info.ovr - b.energy - b.info.ovr).slice(0, 3);
      let best: { o: RP; inn: RP; r: NonNullable<ReturnType<Match['redraw']>> } | null = null;
      for (const inn of bench) for (const o of outs) { const r = this.redraw(team, want, [...players.filter((p) => p !== o), inn]); if (r && (!best || r.v > best.r.v)) best = { o, inn, r }; }
      return best;
    };
    const tell = (moved: RP[], sl: Slot[]) => moved.slice(0, 3).map((q) => `${q.info.short} a ${POS_ES[slotPos(sl.find((x) => x.pid === q.info.id)!)]}`).join(', ');
    /* nos dominan: el último cuarto de hora es suyo. Se corrige antes de que llegue el gol (o el segundo) */
    const w = this.recent(team), S = this.stats, worse = w.min >= 12 && (w.xg < -0.42 || w.shots <= -4 || (w.xg < -0.25 && w.poss < 0.4));
    if (worse && min >= 18 && cool > 540 && players.length >= 10) {
      const his = this.tactic[opp].instr, seen = `En el último cuarto de hora: ${Math.max(0, w.shots) === 0 && w.shots < 0 ? `${-w.shots} tiros más que nosotros` : 'más peligro que nosotros'}${w.poss < 0.45 ? ` y el ${Math.round((1 - w.poss) * 100)} % del balón` : ''}.`;
      const r = w.poss < 0.47 ? this.redraw(team, 'mid', players) : null;
      if (r) out.push({ kind: 'formation', text: `Pasar a ${r.f}`, why: `Nos están dominando. ${seen} Uno más por dentro${r.moved.length ? ` (${tell(r.moved, r.slots)})` : ''}.`, iv: { team, slots: r.slots, instr: { compact: Math.max(I.compact, 58) } }, prio: 5.4 });
      if (his.press >= 58 && I.passing < 58) out.push({ kind: 'instr', text: 'Saltarse su presión con balones largos', why: `Nos ahogan al salir. ${seen}`, iv: { team, instr: { passing: 66, counter: true, shapeAtt: 'pivote' } }, prio: 5 });
      else if (gd >= 0) out.push({ kind: 'instr', text: 'Juntarse y salir a la contra', why: `Nos están dominando. ${seen}`, iv: { team, instr: { line: clamp(I.line - 12, 30, 48), compact: Math.max(I.compact, 64), press: clamp(I.press - 10, 34, 50), counter: true, shapeDef: 'extremos' } }, prio: 4.9 });
      else out.push({ kind: 'instr', text: 'Apretar arriba y quitarles el balón', why: `Perdemos y además mandan ellos. ${seen}`, iv: { team, instr: { press: Math.max(I.press, 66), line: Math.max(I.line, 58), tempo: Math.max(I.tempo, 60), mentality: Math.max(I.mentality, 4) } }, prio: 5 });
    }
    /* ya no hace falta: se remonta o se empata, y vuelve a lo suyo */
    if (this.pushed[team] > 0 && gd > 0 && min < 80) out.push({ kind: 'instr', text: 'Volver al plan', why: 'El partido ya está como queríamos.', iv: this.planIv(team, 'mio'), prio: 5.2 });
    if (cool > 480 && players.length >= 10) {
      if (gd < 0 && min >= 56) {
        const b = swapFor('att', (r, c) => (r <= 3 && c >= 1 && c <= 3) || r === 1, ['ST', 'CF', 'CAM', 'LW', 'RW']);
        if (b) out.push({ kind: 'formation', text: `Pasar a ${b.r.f}: ${b.inn.info.short} por ${b.o.info.short}`, why: `Vamos perdiendo: un atacante más y el equipo recolocado${b.r.moved.length ? ` (${tell(b.r.moved, b.r.slots)})` : ''}.`, iv: { team, sub: { out: b.o.info.id, in: b.inn.info.id }, slots: b.r.slots }, prio: 5 + (min - 56) / 18 });
        else { const r = this.redraw(team, 'att', players); if (r) out.push({ kind: 'formation', text: `Pasar a ${r.f}`, why: `Vamos perdiendo: más gente arriba${r.moved.length ? ` (${tell(r.moved, r.slots)})` : ''}.`, iv: { team, slots: r.slots }, prio: 4.7 + (min - 56) / 18 }); }
      } else if (gd === 1 && min >= 74 && this.stats[opp].xg > this.stats[team].xg * 0.7) {
        const b = swapFor('def', (r) => r >= 4, ['CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM']);
        if (b) out.push({ kind: 'formation', text: `Cerrar con ${b.r.f}: ${b.inn.info.short} por ${b.o.info.short}`, why: `Aprietan: uno más atrás para guardar el resultado${b.r.moved.length ? ` (${tell(b.r.moved, b.r.slots)})` : ''}.`, iv: { team, sub: { out: b.o.info.id, in: b.inn.info.id }, slots: b.r.slots }, prio: 5 + (min - 74) / 14 });
      } else if (min >= 30 && min < 70 && this.stats[team].poss < this.stats[opp].poss * 0.62 && this.stats[opp].xg > this.stats[team].xg + 0.5) {
        const r = this.redraw(team, 'mid', players);
        if (r) out.push({ kind: 'formation', text: `Pasar a ${r.f}`, why: `Nos ganan el medio: uno más por dentro${r.moved.length ? ` (${tell(r.moved, r.slots)})` : ''}.`, iv: { team, slots: r.slots }, prio: 4 });
      }
    }

    /* expulsiones: con uno menos, juntarse y salir a la contra; con uno más, abrir el campo y mandar */
    const men = players.length - this.onPitch[opp].length;
    if (men < 0 && I.mentality > (gd < 0 ? 3 : 2) && cool > 60) out.push({ kind: 'instr', text: 'Con uno menos: juntarse y salir a la contra', why: 'No llegamos a presionar arriba: mejor bloque bajo y correr cuando se pueda.', iv: { team, instr: { mentality: gd < 0 ? 3 : 2, line: Math.min(I.line, 36), press: Math.min(I.press, 34), compact: Math.max(I.compact, 68), counter: true, shapeDef: players.length > 9 ? 'extremos' : 'base', shapeAtt: 'base' } }, prio: 7 });
    if (men > 0 && gd < 2 && I.mentality < 4 && cool > 60) out.push({ kind: 'instr', text: 'Somos uno más: a por ellos', why: 'Abrir el campo, laterales arriba y mover rápido para que no lleguen.', iv: { team, instr: { mentality: 4, line: Math.max(I.line, 62), width: Math.max(I.width, 68), press: Math.max(I.press, 60), tempo: Math.max(I.tempo, 60), counter: false, shapeAtt: 'laterales', shapeDef: 'base' } }, prio: 7 });

    /* por qué banda entrar: su defensa amonestado, el que lo está pasando mal o el que es peor */
    if (min >= 18 && this.t - this.flankAt[team] > 900) {
      const soft = (side: 'left' | 'right') => {
        const col = side === 'left' ? 4 : 0;
        const D = this.onPitch[opp].map((i) => this.P[i]!).filter((p) => { const x = this.tactic[opp].slots[p.slot]!; return x.col === col && (x.row === 1 || x.row === 2); })[0];
        const A = players.filter((p) => { const x = this.tactic[team].slots[p.slot]!; return x.col === 4 - col && x.row >= 3; })[0];
        if (!D) return { v: 1.1, D: null as RP | null, why: 'Por ese lado no tienen lateral.' };
        const bad = clamp(6.4 - this.liveRating(D), 0, 1.2), gap = A ? (A.a.dribbling * 0.5 + A.a.sprint_speed * 0.5 - D.a.def_awareness * 0.5 - D.a.sprint_speed * 0.5) / 16 : -0.4;
        return { v: (D.yellow ? 1.1 : 0) + bad * 0.8 + clamp(gap, -0.6, 0.9) + (D.energy < 62 ? 0.4 : 0), D, why: D.yellow ? `${D.info.short} tiene amarilla: no puede entrar fuerte.` : bad > 0.35 ? `${D.info.short} lo está pasando mal (nota ${this.liveRating(D).toFixed(1).replace('.', ',')}).` : `${A?.info.short ?? 'Nuestro extremo'} es mejor que ${D.info.short}.` };
      };
      const l = soft('left'), r = soft('right'), side = l.v >= r.v ? 'left' : 'right', b = side === 'left' ? l : r, o = side === 'left' ? r : l;
      if (b.v > 0.95 && b.v > o.v + 0.45 && I.focus !== side) out.push({ kind: 'instr', text: `Atacar por la ${side === 'left' ? 'izquierda' : 'derecha'}`, why: b.why, iv: { team, instr: { focus: side } }, prio: 3.6 + Math.min(1.4, b.v - 0.9) });
    }
    // lateral amonestado y con problemas: que le ayuden
    if (min >= 18 && (I.shapeDef ?? 'base') === 'base' && gd >= 0) {
      const p = players.find((q) => q.yellow === 1 && [0, 4].includes(this.tactic[team].slots[q.slot]!.col) && this.tactic[team].slots[q.slot]!.row <= 2 && this.liveRating(q) < 6.5);
      if (p) out.push({ kind: 'instr', text: 'Que los extremos ayuden atrás', why: `${p.info.short} tiene amarilla y le están encarando.`, iv: { team, instr: { shapeDef: 'extremos' } }, prio: 3.4 });
    }
    // con el campo encharcado o nevado, tocar en corto es regalarla
    if ((this.clima === 'diluvio' || this.clima === 'nieve') && min >= 6 && min < 60 && I.passing < 55) out.push({ kind: 'instr', text: 'Menos toque y más balón largo', why: this.clima === 'nieve' ? 'Con la nieve el pase raso se frena y no llega.' : 'Con tanta agua el pase en corto se queda parado.', iv: { team, instr: { passing: 68, crosses: Math.max(I.crosses, 60) } }, prio: 4.2 });
    // instrucciones según el marcador
    if (gd < 0 && min >= (gd <= -2 ? 38 : 50) && I.mentality < 4 && men >= 0) out.push({ kind: 'instr', text: min < 60 && gd > -2 ? 'Dar un paso adelante' : 'Ir a por el partido', why: `Perdemos ${gd === -1 ? 'por uno' : `por ${-gd}`}: más gente arriba, más ritmo y presión.`, iv: { team, instr: { mentality: 4, tempo: Math.max(I.tempo, 62), press: Math.max(I.press, 60), line: Math.max(I.line, 56), shapeAtt: 'laterales', timeWasting: false } }, prio: 5 + Math.min(1, (min - 45) / 40) });
    // empate que no vale: en casa o siendo claramente mejores, a por los tres puntos
    if (gd === 0 && min >= 66 && I.mentality < 4 && men >= 0 && !worse && S[team].xg >= S[opp].xg * 0.9) out.push({ kind: 'instr', text: 'A por la victoria', why: 'Estamos mejor que ellos y queda tiempo: un paso adelante.', iv: { team, instr: { mentality: 4, tempo: Math.max(I.tempo, 60), shapeAtt: 'laterales' } }, prio: 3.9 });
    if (gd < 0 && gd >= -2 && min >= 80 && this.planOf[team] !== 'todo') out.push({ kind: 'instr', text: 'Todo al ataque', why: 'Quedan pocos minutos y ya no hay nada que guardar.', iv: this.planIv(team, 'todo'), prio: 5.5 });
    if (gd === 1 && min >= 84 && this.planOf[team] !== 'autobus') out.push({ kind: 'instr', text: 'Poner el autobús', why: 'Ganamos por uno y queda muy poco.', iv: this.planIv(team, 'autobus'), prio: 5 });
    if (gd > 0 && min >= 75 && I.mentality > 2) out.push({ kind: 'instr', text: 'Bajar la mentalidad y la línea', why: 'Toca proteger el resultado.', iv: { team, instr: { mentality: Math.max(1, I.mentality - 1), line: Math.min(I.line, 40), timeWasting: true } }, prio: 4 });
    // por dónde nos hacen daño
    const oppXg = this.stats[opp].xg, ourXg = this.stats[team].xg;
    if (min >= 25 && gd >= 0 && !worse && oppXg > ourXg + 0.8 && I.press > 45) out.push({ kind: 'instr', text: 'Juntar líneas y bajar la presión', why: `Nos están generando mucho (xG ${oppXg.toFixed(1).replace('.', ',')} a ${ourXg.toFixed(1).replace('.', ',')}).`, iv: { team, instr: { press: Math.max(30, I.press - 20), compact: Math.min(80, I.compact + 20) } }, prio: 3.5 });
    if (min >= 25 && this.stats[team].poss < this.stats[opp].poss * 0.6 && I.passing < 60) out.push({ kind: 'instr', text: 'Jugar más directo y al contragolpe', why: 'No tenemos el balón: aprovechar las transiciones.', iv: { team, instr: { passing: 70, counter: true } }, prio: 2.5 });
    const offs = this.stats[team].offsides;
    if (offs >= 4) out.push({ kind: 'info', text: 'Cuidado con los fueras de juego', why: `Llevamos ${offs}: el rival tira bien la línea.`, prio: 1.5 });
    return out.sort((a, b) => b.prio - a.prio);
  }

  /**
   * Los cambios que sobran no se guardan: con el partido decidido, minutos para los que tienen futuro; si no, piernas
   * frescas por los que peor están, aceptando algo menos de nivel según se acaba.
   */
  private spare(team: 0 | 1, min: number, gd: number, players: RP[], push: (a: ReturnType<Match['advice']>[number]) => void) {
    const left = this.subsLeft[team];
    if (left <= 0) return;
    const put = (p: RP, r: NonNullable<ReturnType<Match['planSub']>>, why: string, prio: number) => {
      const mv = r.moved.map((q) => `${q.info.short} pasa a ${POS_ES[slotPos(r.slots.find((s) => s.pid === q.info.id)!)]}`);
      push({ kind: 'sub', text: `Meter a ${r.inn.info.short} por ${p.info.short}${mv.length ? ` (${mv.join(', ')})` : ''}`, why, iv: { team, sub: { out: p.info.id, in: r.inn.info.id }, slots: r.slots }, prio });
    };
    const field = players.filter((p) => p.pos !== 'GK' && !p.injured && this.t - p.enterT > 1500);
    // decidido: a favor o en contra, ya no cambia nada
    const done = Math.abs(gd) >= 4 ? min >= 55 : Math.abs(gd) === 3 ? min >= 62 : gd === 2 ? min >= 78 : false;
    const kid = (b: RP) => (b.info.grow ?? 0) >= 4;
    if (done && this.bench[team].some((i) => { const b = this.P[i]!; return kid(b) && !b.usedSub && !b.injured && b.exitT === null; })) {
      // sale el que más ha corrido o el más importante: así también descansa
      let n = 0;
      for (const p of [...field].filter((q) => !kid(q)).sort((a, b) => a.energy - a.info.ovr * 0.6 - (b.energy - b.info.ovr * 0.6)).slice(0, 7)) {
        const r = this.planSub(team, p, false, undefined, kid);
        if (r && r.v > -26) { put(p, r, `El partido está ${gd > 0 ? 'ganado' : 'perdido'}: minutos para ${r.inn.info.short}, que tiene mucho futuro.`, 5.1); if (++n >= 2) break; }
      }
    }
    // con prórroga por delante, se guarda alguno
    const keep = this.knockout && this.half === 2 && gd === 0 ? 2 : 0;
    const want = min >= 87 ? 0 : min >= 82 ? 1 : min >= 75 ? 2 : min >= 67 ? 3 : 4;
    if (left <= Math.max(want, keep)) return;
    const late = min >= 87 ? 7 : min >= 80 ? 4 : 0;
    const tired = [...field].sort((a, b) => a.energy + this.liveRating(a) * 9 - b.energy - this.liveRating(b) * 9);
    for (const p of tired.slice(0, 5)) {
      const r = this.planSub(team, p, false);
      if (!r || r.v < (done ? -24 : Math.abs(gd) >= 2 ? -13 : -7) - late) continue;
      put(p, r, min >= 85 ? 'Quedan cambios y muy poco partido: piernas frescas.' : `Quedan ${left} cambios: piernas frescas por ${p.info.short} (${Math.round(p.energy)} %).`, 4.7);
      break;
    }
  }

  /** La IA (y el entrenador si le delegas) aplica las mejores sugerencias: hasta tres cambios y un ajuste por parada. */
  aiManage(team: 0 | 1) {
    // un entrenador flojo tarda más en darse cuenta de las cosas
    const eye = clamp(0.5 + (this.teams[team].coach ?? 65) / 150, 0.6, 1);
    if (!this.rng.chance(eye)) return;
    const min = this.t / 60;
    let subs = 0, moves = 0;
    const skip = new Set<string>();
    for (let round = 0; round < 6; round++) {
      let did = false;
      for (const a of this.advice(team)) {
        if (!a.iv || skip.has(a.text)) continue;
        // lo mismo no se repite en veinte minutos: o funcionó o hay que probar otra cosa
        if (!a.iv.sub && this.t - (this.tried[team][a.text] ?? -9999) < 1500) continue;
        if (this.onlySubs[team] && a.kind !== 'sub') continue;
        if (a.iv.sub) {
          if (subs >= 3 || (a.kind === 'formation' && moves > 0)) continue;
          if (a.prio < 9 && (min < 45 || a.prio < (min >= 56 ? 4.5 : 4.8))) continue;
          if (a.kind === 'formation' && !this.rng.chance(clamp(0.35 + (a.prio - 5) * 0.35, 0.35, 0.8) * eye)) { skip.add(a.text); continue; }
          if (this.apply(a.iv)) { skip.add(a.text); continue; }
          subs++;
          if (a.kind === 'formation') { this.shiftAt[team] = this.t; moves++; this.pushed[team] = a.text.startsWith('Cerrar') ? 0 : 1; }
          did = true;
          break;
        }
        if (moves > 0 || a.prio < 3.4) continue;
        // recién tocado algo, se deja que funcione antes de volver a cambiarlo (salvo una expulsión o ir perdiendo al final)
        if (a.prio < 6.5 && !a.reply && this.t - this.shiftAt[team] < (a.prio >= 5.4 && min >= 70 ? 240 : 420)) continue;
        if (!this.rng.chance((a.prio >= 6.5 ? 0.95 : a.prio >= 4.9 ? 0.85 : a.reply ? 0.55 : 0.45) * eye)) { skip.add(a.text); continue; }
        this.apply(a.iv);
        this.tried[team][a.text] = this.t;
        // que se sepa lo que ha tocado y por qué
        if (!a.iv.plan) this.event('tactic', team, `${this.teams[team].short}: ${a.text.charAt(0).toLowerCase()}${a.text.slice(1)}`);
        if (a.reply) this.read[team] = this.look((1 - team) as 0 | 1);
        if (a.iv.instr?.focus) this.flankAt[team] = this.t;
        this.pushed[team] = a.iv.plan === 'mio' ? 0 : (a.iv.instr?.mentality ?? 0) >= 4 ? 1 : this.pushed[team];
        this.shiftAt[team] = this.t;
        moves++;
        did = true;
        break;
      }
      if (!did) break;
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
