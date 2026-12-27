/**
 * Lo que pasa entre partido y partido: cansancio, progresión según se juega, entrenamiento, cantera,
 * vestuario y premios.
 */
import { ATTR_KEYS, type AttrKey, type Pos, WEIGHTS, familiarity, ratingAt } from './attributes';
import { coachOf } from './coach';
import { type GenPlayer, genPlayer, marketValue } from './generate';
import { nationCode } from './importer';
import { addNews } from './news';
import { Rng, mixSeed } from './rng';
import { type Db, getSetting, setSetting } from './schema';
import type { PlayerRow, Universe } from './season';
import { parseBook, styleTrain } from './styles';
import { attrsOf, insertPlayer, windowOpen } from './world';
import { F7_EVERY, YOUTH_POS, addProspect, fillAcademy, playF7, weekScouts, youngster } from './youth';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const posOf = (p: { positions: string }) => p.positions.split(',')[0] as Pos;
const uni = (db: Db) => db.rows<Universe>('SELECT * FROM universe LIMIT 1')[0]!;
const col = (p: PlayerRow, k: string) => (p as Record<string, unknown>)[k];

/* ============================ cansancio ============================ */
/** Días que pasan: se recupera el físico y baja la carga. Con mucha carga se recupera peor y no se llega al 100 %. */
export function rest(db: Db, days: number, me: number | null) {
  const t = trainPlan(db);
  const upd = (where: string, bind: unknown[], k: number, extra: number) => {
    const f = 1 - Math.exp(-0.046 * days * k);
    db.exec(`UPDATE player SET load = MAX(0, MIN(100, load - load * ? - ?)) WHERE retired = 0 AND load > 0 AND ${where}`, [f, days * (0.42 * k) - extra, ...bind]);
  };
  // tu plan de entrenamiento cansa más o menos
  const k = t.focus === 'recuperacion' ? 1.45 : 1, extra = ((t.intensity || 2) - 2) * 0.33 * days;
  if (me) upd('club_id = ?', [me], k, extra);
  upd('COALESCE(club_id, -1) != ?', [me ?? -1], 1, 0);
  if (me && extra > 0) db.exec('UPDATE player SET load = MIN(100, load + ?) WHERE club_id = ? AND load = 0 AND retired = 0', [extra * 0.5, me]);
  db.exec('UPDATE player SET condition = MAX(condition - 4, MIN(100 - MAX(0, load - 25) * 0.45, condition + ? * (5 + stamina * 0.045) * (1 - load / 170.0))) WHERE retired = 0', [days]);
}
export const loadWord = (v: number) => (v >= 65 ? 'Fundido' : v >= 45 ? 'Cargado' : v >= 28 ? 'Algo cargado' : 'Fresco');

/* ============================ progresión ============================ */
const UP = (age: number) => (age <= 21 ? 5 : age <= 24 ? 4 : age <= 29 ? 2 : 1);
const DOWN = (age: number) => (age <= 24 ? -2 : age <= 29 ? -2 : -3);

/** Sube o baja un punto de media, con los atributos de su puesto. */
export function levelUp(db: Db, p: PlayerRow, delta: 1 | -1, season: number, day: number, why: string, attrs = true) {
  const a = attrsOf(p), pos = posOf(p), age = season - p.birth_year;
  const ovr = clamp(p.ovr + delta, 40, 97), pot = Math.max(p.pot, ovr);
  const sets: string[] = [], vals: unknown[] = [];
  if (attrs) for (const k of Object.keys(WEIGHTS[pos]) as AttrKey[]) { sets.push(`${k} = ?`); vals.push(clamp(a[k] + delta, 10, 99)); }
  const v0 = marketValue(p.ovr, p.pot, age, pos), v1 = marketValue(ovr, pot, age, pos);
  db.exec(`UPDATE player SET ${sets.length ? sets.join(', ') + ',' : ''} ovr = ?, pot = ?, value = CAST(value * ? AS INTEGER), sdev = sdev + ? WHERE id = ?`, [...vals, ovr, pot, v1 / Math.max(1, v0), delta, p.id]);
  db.exec('INSERT INTO devlog (player_id, season, day, ovr, delta, why) VALUES (?,?,?,?,?,?)', [p.id, season, day, ovr, delta, why]);
}

/** Tras un partido: los minutos hacen crecer a los jóvenes, y rendir muy bien (o muy mal) mueve la media a cualquiera. */
export function afterMatchPlayer(db: Db, u: Universe, p: PlayerRow, club: number, minutes: number, rating: number, day: number) {
  if (minutes < 12) return;
  const age = u.season - p.birth_year, m = Math.min(1, minutes / 90), gap = Math.max(0, p.pot - p.ovr);
  const grow = (age <= 18 ? 0.075 : age <= 20 ? 0.066 : age <= 22 ? 0.05 : age <= 24 ? 0.032 : age <= 28 ? 0.01 : 0) * clamp(gap / 8, 0, 1.4);
  const old = age >= 32 ? -0.012 : age >= 30 ? -0.005 : 0;
  const perf = clamp(rating - 6.75, -1.4, 1.8) * (age <= 21 ? 0.125 : age <= 24 ? 0.115 : 0.105);
  let dev = Number(col(p, 'dev') ?? 0) + (grow + perf) * m + old * m;
  const s = Number(col(p, 'sdev') ?? 0);
  if (dev >= 1) {
    if (s < UP(age) && p.ovr < 96) {
      levelUp(db, p, 1, u.season, day, gap > 0 ? 'minutos y rendimiento' : 'gran temporada');
      dev -= 1;
      if (club === u.user_club_id) addNews(db, 'progreso', `${p.short} mejora: ${p.ovr + 1} de media`, age <= 23 ? 'Está creciendo con los minutos que le das.' : 'Su rendimiento le está haciendo mejor jugador.');
    } else dev = 0.99;
  } else if (dev <= -1) {
    if (s > DOWN(age)) {
      levelUp(db, p, -1, u.season, day, 'mal rendimiento');
      dev += 1;
      if (club === u.user_club_id) addNews(db, 'progreso', `${p.short} baja a ${p.ovr - 1} de media`, 'Lleva una mala racha. Un descanso o un cambio de sitio puede venirle bien.');
    } else dev = -0.99;
  }
  db.exec('UPDATE player SET dev = ? WHERE id = ?', [dev, p.id]);
}
export function yearTrainReset(db: Db) {
  db.exec('UPDATE player SET sdev = 0, dev = dev * 0.4, load = 0');
}

/* ============================ entrenamiento ============================ */
export const FOCUS = {
  equilibrado: { name: 'Equilibrado', desc: 'Un poco de todo. Los planes individuales avanzan un 10 % más rápido.' },
  ataque: { name: 'Ataque', desc: 'Más acierto arriba en el próximo partido: definición y desmarques.' },
  posesion: { name: 'Posesión', desc: 'Mejor pase y control en el próximo partido.' },
  defensa: { name: 'Defensa', desc: 'Mejor marca, entrada y anticipación en el próximo partido.' },
  parado: { name: 'Balón parado', desc: 'Córners, faltas, penaltis y juego aéreo.' },
  fisico: { name: 'Físico', desc: 'Más resistencia y velocidad en el próximo partido.' },
  recuperacion: { name: 'Recuperación', desc: 'Sin mejora para el partido, pero el cansancio baja mucho más rápido.' },
} as const;
export type FocusKey = keyof typeof FOCUS;
const BONUS: Record<FocusKey, Partial<Record<AttrKey, number>>> = {
  equilibrado: {}, recuperacion: {},
  ataque: { finishing: 2, positioning: 2, shot_power: 1, long_shots: 1 },
  posesion: { short_passing: 2, ball_control: 2, vision: 1 },
  defensa: { def_awareness: 2, standing_tackle: 2, interceptions: 2 },
  parado: { crossing: 2, fk_accuracy: 4, penalties: 4, heading: 2, jumping: 1 },
  fisico: { stamina: 3, sprint_speed: 1, acceleration: 1, strength: 1 },
};
/** `intensity`: 0 = automática (cada uno según lo que juega); 1 suave, 2 normal, 3 fuerte para todos. */
export interface TrainPlan { focus: FocusKey; intensity: 0 | 1 | 2 | 3 }
export type Effort = 1 | 2 | 3;
export const EFFORT: Record<Effort, string> = { 1: 'Suave', 2: 'Normal', 3: 'Fuerte' };
/** Parte de los minutos que ha jugado cada uno en los últimos cuatro partidos del equipo. */
export function recentShare(db: Db, u: Universe): Map<number, number> {
  const me = u.user_club_id!;
  const last = db.rows<{ id: number }>('SELECT id FROM fixture WHERE season = ? AND played = 1 AND (home_id = ? OR away_id = ?) ORDER BY day DESC LIMIT 4', [u.season, me, me]).map((r) => r.id);
  if (!last.length) return new Map();
  return new Map(db.rows<{ id: number; m: number }>(`SELECT player_id AS id, SUM(minutes) AS m FROM pmatch WHERE club_id = ? AND fixture_id IN (${last.join(',')}) GROUP BY player_id`, [me]).map((r) => [r.id, Number(r.m) / (90 * last.length)]));
}
/** Como en el Basketball Manager: entrena fuerte quien casi no juega y suave quien juega mucho o va cargado. */
export function effortOf(p: PlayerRow, plan: TrainPlan, share: number, played: boolean): { v: Effort; auto: boolean } {
  const own = col(p, 'intensity') as Effort | null;
  if (own) return { v: own, auto: false };
  if (plan.intensity) return { v: plan.intensity, auto: false };
  const load = Number(col(p, 'load') ?? 0);
  if (p.injury_days > 0 || load >= 42 || share >= 0.68) return { v: 1, auto: true };
  if (played && share < 0.3 && load < 24) return { v: 3, auto: true };
  return { v: 2, auto: true };
}
export function setEffort(db: Db, pid: number, v: Effort | null) { db.exec('UPDATE player SET intensity = ? WHERE id = ?', [v, pid]); }
export function trainPlan(db: Db): TrainPlan {
  try {
    const t = JSON.parse(getSetting(db, 'training') ?? 'null') as TrainPlan | null;
    if (t && t.focus in FOCUS) return t;
  } catch { /* sin plan */ }
  return { focus: 'equilibrado', intensity: 0 };
}
export const setTrainPlan = (db: Db, t: TrainPlan) => setSetting(db, 'training', JSON.stringify(t));
/** Lo que se nota en el partido el trabajo de la semana. */
export function focusBonus(db: Db): Partial<Record<AttrKey, number>> | null {
  const b = BONUS[trainPlan(db).focus];
  return Object.keys(b).length ? b : null;
}

export const TRAIN: Record<string, { name: string; keys: AttrKey[] }> = {
  velocidad: { name: 'Velocidad', keys: ['acceleration', 'sprint_speed', 'agility'] },
  tiro: { name: 'Tiro', keys: ['finishing', 'shot_power', 'long_shots', 'volleys', 'positioning'] },
  pase: { name: 'Pase', keys: ['short_passing', 'long_passing', 'vision', 'crossing'] },
  regate: { name: 'Regate', keys: ['dribbling', 'ball_control', 'agility', 'balance'] },
  defensa: { name: 'Defensa', keys: ['def_awareness', 'standing_tackle', 'sliding_tackle', 'interceptions'] },
  aereo: { name: 'Juego aéreo', keys: ['heading', 'jumping', 'strength'] },
  fisico: { name: 'Físico', keys: ['stamina', 'strength', 'aggression'] },
  parado: { name: 'Balón parado', keys: ['fk_accuracy', 'penalties', 'curve', 'crossing'] },
  porteria: { name: 'Portería', keys: ['gk_diving', 'gk_handling', 'gk_positioning', 'gk_reflexes', 'gk_kicking'] },
};
export interface PlayerTrain { k: string; p: number; r: number }
export const trainOf = (p: PlayerRow): PlayerTrain | null => { try { return JSON.parse(String(col(p, 'train') ?? 'null')) as PlayerTrain | null; } catch { return null; } };
export function setPlayerTrain(db: Db, pid: number, k: string | null) {
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p) return;
  const old = trainOf(p);
  const valid = k && (k in TRAIN || /^pos:[A-Z]+$/.test(k));
  db.exec('UPDATE player SET train = ? WHERE id = ?', [valid ? JSON.stringify({ k, p: old?.k === k ? old.p : 0, r: old?.r ?? 0 }) : old?.r ? JSON.stringify({ k: '', p: 0, r: old.r }) : null, pid]);
}
/** Semanas que tardaría en aprender un puesto nuevo. */
export const weeksForPos = (p: PlayerRow, pos: Pos) => Math.round((7 + (1 - familiarity(p.positions.split(',') as Pos[], pos)) * 55) * (uni0(p) >= 28 ? 1.4 : uni0(p) <= 21 ? 0.8 : 1));
let S0 = 2026;
const uni0 = (p: PlayerRow) => S0 - p.birth_year;

function weekTraining(db: Db, u: Universe, day: number) {
  const me = u.user_club_id!;
  S0 = u.season;
  const t = trainPlan(db), dev = coachOf(db, me)?.development ?? 60;
  const share = recentShare(db, u);
  const team = (0.7 + dev / 200) * (t.focus === 'equilibrado' ? 1.1 : t.focus === 'recuperacion' ? 0.6 : 1) * (1 + facility(db, 'training') * 0.07);
  for (const p of db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? AND retired = 0 AND injury_days = 0 AND loan_ext IS NULL', [me])) {
    const e = effortOf(p, t, share.get(p.id) ?? 0, share.size > 0).v, mul = [0.72, 1, 1.28][e - 1]! * team;
    {
      // el trabajo del grupo: con fuerte se crece (sobre todo de joven) y se acumula algo de cansancio; con suave se descansa
      const age = u.season - p.birth_year, gap = Math.max(0, p.pot - p.ovr);
      const g = (age <= 20 ? 0.017 : age <= 23 ? 0.013 : age <= 26 ? 0.008 : age <= 29 ? 0.004 : 0.002) * clamp(gap / 7, 0.12, 1.4) * [0.35, 0.8, 1.9][e - 1]! * team;
      const d = Math.min(1.2, Number(col(p, 'dev') ?? 0) + g);
      db.exec('UPDATE player SET dev = ?, load = MAX(0, MIN(100, load + ?)) WHERE id = ?', [d, [-0.9, 0, 3][e - 1]!, p.id]);
      if (d >= 1 && Number(col(p, 'sdev') ?? 0) < UP(age) && p.ovr < 96) {
        levelUp(db, p, 1, u.season, day, 'entrenamiento con el grupo');
        db.exec('UPDATE player SET dev = ? WHERE id = ?', [d - 1, p.id]);
        addNews(db, 'progreso', `${p.short} mejora entrenando: ${p.ovr + 1} de media`, 'El trabajo de cada semana se nota.');
        p.ovr++;
      }
    }
    const q = trainOf(p);
    if (!q?.k) continue;
    const age = u.season - p.birth_year;
    if (q.k.startsWith('pos:')) {
      const pos = q.k.slice(4) as Pos;
      q.p += mul / weeksForPos(p, pos);
      if (q.p >= 1) {
        const list = p.positions.split(',');
        if (!list.includes(pos)) db.exec('UPDATE player SET positions = ? WHERE id = ?', [[...list, pos].join(','), p.id]);
        addNews(db, 'entreno', `${p.short} ya sabe jugar en un puesto nuevo`, `Ha aprendido a jugar de ${POS_WORD[pos] ?? pos}. Ya cuenta para el once.`);
        db.exec('UPDATE player SET train = ? WHERE id = ?', [q.r ? JSON.stringify({ k: '', p: 0, r: q.r }) : null, p.id]);
        continue;
      }
    } else {
      styleTrain(db, { id: p.id, short: p.short, ovr: p.ovr, styles: JSON.parse(String(col(p, 'styles') ?? '[]') || '[]') as string[], book: parseBook(col(p, 'sprog')) }, attrsOf(p), posOf(p), q.k, mul, u.season);
      q.p += mul * (age <= 20 ? 0.24 : age <= 23 ? 0.18 : age <= 27 ? 0.11 : age <= 30 ? 0.065 : 0.03);
      if (q.p >= 1) {
        q.p -= 1;
        const a = attrsOf(p), pos = posOf(p), keys = TRAIN[q.k]!.keys;
        const before = ratingAt(a, pos);
        // los dos más flojos del grupo
        const two = [...keys].sort((x, y) => a[x] - a[y]).slice(0, 2);
        for (const k of two) a[k] = Math.min(97, a[k] + 1);
        db.exec(`UPDATE player SET ${two.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...two.map((k) => a[k]), p.id]);
        q.r += ratingAt(a, pos) - before;
        if (q.r >= 1 && p.ovr < 96) { q.r -= 1; levelUp(db, p, 1, u.season, day, 'entrenamiento', false); addNews(db, 'progreso', `${p.short} mejora entrenando: ${p.ovr + 1} de media`, 'El trabajo individual da resultado.'); }
      }
    }
    db.exec('UPDATE player SET train = ? WHERE id = ?', [JSON.stringify(q), p.id]);
  }
}
const POS_WORD: Partial<Record<Pos, string>> = { CB: 'central', LB: 'lateral izquierdo', RB: 'lateral derecho', LWB: 'carrilero izquierdo', RWB: 'carrilero derecho', CDM: 'mediocentro defensivo', CM: 'mediocentro', CAM: 'mediapunta', LM: 'interior izquierdo', RM: 'interior derecho', LW: 'extremo izquierdo', RW: 'extremo derecho', ST: 'delantero centro' };

/* ============================ instalaciones ============================ */
export type Facility = 'training' | 'academy' | 'scouting' | 'shop' | 'food' | 'access';
export const SPORT: Facility[] = ['training', 'academy', 'scouting'], TRADE: Facility[] = ['shop', 'food', 'access'];
/** Nivel 0 a 5. Al empezar, según el nivel del club. */
export function facility(db: Db, k: Facility): number {
  const v = getSetting(db, `fac_${k}`);
  if (v !== null) return Number(v);
  const me = uni(db).user_club_id;
  const lv = me ? db.rows<{ level: number }>('SELECT level FROM club WHERE id = ?', [me])[0]?.level ?? 70 : 70;
  // las de vender empiezan más abajo: es lo que queda por hacer
  const n = TRADE.includes(k) ? clamp(Math.round((lv - 68) / 8), 0, 2) : clamp(Math.round((lv - 62) / 5), 0, 4);
  setSetting(db, `fac_${k}`, String(n));
  return n;
}
export const FACILITY: Record<Facility, { name: string; desc: string }> = {
  training: { name: 'Ciudad deportiva', desc: 'Los planes individuales avanzan más deprisa.' },
  academy: { name: 'Cantera', desc: 'Salen mejores juveniles y crecen más rápido.' },
  scouting: { name: 'Ojeadores', desc: 'Llegan más juveniles, se sabe antes hasta dónde pueden llegar y se puede mandar a más de uno de viaje.' },
  shop: { name: 'Tienda oficial', desc: 'Camisetas y recuerdos: dinero cada mes, más si vais bien.' },
  food: { name: 'Bares y restaurante', desc: 'Cada aficionado que viene se deja algo más en cada partido.' },
  access: { name: 'Accesos y aparcamiento', desc: 'Más fácil llegar: viene más gente a cada partido.' },
};

/* ============================ cantera ============================ */
export interface Prospect { f7?: string | null; id: number; name: string; short: string; birth_year: number; positions: string; ovr: number; pot: number; data: string; season: number; note: string | null }
export const clubNat = (db: Db, id: number) => { const c = db.rows<{ country: string | null }>('SELECT country FROM club WHERE id = ?', [id])[0]?.country; return c ? nationCode(c) : 'ES'; };

/** Hornada nueva: llegan chavales de 15 a 17 años. */
function intake(db: Db, u: Universe, n: number, rng: Rng): string[] {
  const me = u.user_club_id!, level = db.rows<{ level: number }>('SELECT level FROM club WHERE id = ?', [me])[0]!.level;
  const ac = facility(db, 'academy');
  const used = new Set(db.rows<{ name: string }>('SELECT name FROM player').map((r) => r.name));
  const names: string[] = [];
  for (let i = 0; i < n; i++) {
    const pos = rng.pick(['CB', 'CM', 'ST', ...YOUTH_POS] as Pos[]);
    const g = youngster(db, rng, pos, u.season, level, ac, used, rng.chance(0.85) ? clubNat(db, me) : undefined);
    addProspect(db, g, u.season);
    names.push(g.name);
  }
  return names;
}
/** La cantera se crea la primera vez que hace falta (también en partidas de versiones anteriores). */
export function ensureAcademy(db: Db) {
  const u = uni(db);
  if (!u.user_club_id || getSetting(db, 'academy')) return;
  setSetting(db, 'academy', '1');
  const rng = new Rng(mixSeed(u.seed, 5150));
  intake(db, u, 4 + facility(db, 'scouting'), rng);
  fillAcademy(db, u.season, rng);
  // los de 17 y 18 ya llevan un tiempo dentro
  db.exec('UPDATE prospect SET birth_year = birth_year - 1, ovr = ovr + 3 WHERE id % 3 = 0');
}
/** Potencial que se ve: un margen que se estrecha con el tiempo y con buenos ojeadores. */
export function seenPot(db: Db, p: Prospect, season: number): [number, number] {
  const w = Math.max(1, 6 - (season - p.season) * 2.4 - facility(db, 'scouting') * 0.7);
  const sh = ((p.id * 2654435761) >>> 0) / 2 ** 32 - 0.5;
  const mid = p.pot + sh * w;
  return [Math.max(Math.round(p.ovr), Math.round(mid - w / 1.6)), Math.min(95, Math.round(mid + w / 1.6))];
}
function weekAcademy(db: Db, u: Universe, day: number) {
  const ac = facility(db, 'academy'), dev = coachOf(db, u.user_club_id!)?.development ?? 60;
  const rng = new Rng(mixSeed(u.seed, u.season * 500 + day));
  for (const p of db.rows<Prospect>('SELECT * FROM prospect')) {
    const g = Math.max(0, p.pot - p.ovr) * 0.0034 * (0.85 + ac * 0.09) * (0.7 + dev / 200) * (0.3 + rng.next() * 1.4);
    db.exec('UPDATE prospect SET ovr = ? WHERE id = ?', [p.ovr + g, p.id]);
  }
  // una vez al mes, quién destaca
  if (Math.floor(day / 7) % 5 === 2) {
    const best = db.rows<Prospect>('SELECT * FROM prospect ORDER BY ovr + pot * 0.5 DESC LIMIT 3');
    const p = best.length ? rng.pick(best) : null;
    if (p && rng.chance(0.6)) addNews(db, 'cantera', `${p.short} destaca en el juvenil`, `${u.season - p.birth_year} años, ${Math.round(p.ovr)} de media. Puedes subirle al primer equipo desde Club › Cantera.`);
  }
}
export function promote(db: Db, id: number): { ok: boolean; msg: string; pid?: number } {
  const u = uni(db), me = u.user_club_id!;
  const p = db.rows<Prospect>('SELECT * FROM prospect WHERE id = ?', [id])[0];
  if (!p) return { ok: false, msg: 'Ese juvenil ya no está.' };
  const n = Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [me])[0]!.n);
  if (n >= 34) return { ok: false, msg: 'La plantilla está llena. Vende, cede o libera a alguien.' };
  const g = JSON.parse(p.data) as GenPlayer;
  const d = Math.round(p.ovr) - g.ovr;
  for (const k of ATTR_KEYS) if (!k.startsWith('gk_') || posOf(p) === 'GK') g.attrs[k] = clamp(g.attrs[k] + d, 10, 95);
  g.name = p.name;
  (g as { short?: string }).short = p.short;
  g.ovr = Math.round(p.ovr);
  g.pot = p.pot;
  g.birth_year = p.birth_year;
  const level = db.rows<{ level: number }>('SELECT level FROM club WHERE id = ?', [me])[0]!.level;
  const pid = insertPlayer(db, g, me, u.season, level, null, 3);
  db.exec('DELETE FROM prospect WHERE id = ?', [id]);
  addNews(db, 'cantera', `${p.name} sube al primer equipo`, `${u.season - p.birth_year} años y ${g.ovr} de media. Contrato de tres temporadas.`);
  return { ok: true, msg: `${p.short} ya es del primer equipo.`, pid };
}
export function dropProspect(db: Db, id: number) {
  db.exec('DELETE FROM prospect WHERE id = ?', [id]);
}
/** Fin de temporada: los que cumplen 19 y no han subido se van, y llega la hornada nueva. */
export function seasonAcademy(db: Db, S: number, notes: string[]) {
  const u = uni(db);
  if (!u.user_club_id) return;
  ensureAcademy(db);
  const N = S + 1, rng = new Rng(mixSeed(u.seed, N * 777));
  const out = db.rows<Prospect>('SELECT * FROM prospect WHERE ? - birth_year >= 19', [N]);
  if (out.length) {
    db.exec('DELETE FROM prospect WHERE ? - birth_year >= 19', [N]);
    notes.push(`Dejan la cantera por edad: ${out.map((p) => p.short).join(', ')}`);
  }
  const names = intake(db, { ...u, season: N }, 3 + rng.int(0, 2) + Math.floor(facility(db, 'scouting') / 2), rng);
  names.push(...fillAcademy(db, N, rng));
  notes.push(`Nueva hornada en la cantera: ${names.join(', ')}`);
}

/* ============================ vestuario ============================ */
export interface Decision { id: number; season: number; day: number; kind: string; player_id: number | null; data: string | null; status: string }
const ask = (db: Db, u: Universe, day: number, kind: string, pid: number | null, data: unknown = null) => db.exec('INSERT INTO decision (season, day, kind, player_id, data) VALUES (?,?,?,?,?)', [u.season, day, kind, pid, data ? JSON.stringify(data) : null]);
/** Cada semana: quien se queja por minutos y las malas rachas. Como mucho una cosa pendiente de cada. */
function weekDressing(db: Db, u: Universe, day: number) {
  const me = u.user_club_id!, rng = new Rng(mixSeed(u.seed, u.season * 900 + day));
  db.exec("UPDATE decision SET status = 'caducada' WHERE status = 'pendiente' AND kind != 'vigila' AND (season < ? OR day < ?)", [u.season, day - 28]);
  const pend = db.rows<Decision>("SELECT * FROM decision WHERE status = 'pendiente'");
  const recent = new Set(db.rows<{ p: number }>('SELECT player_id AS p FROM decision WHERE season = ? AND day > ? AND player_id IS NOT NULL', [u.season, day - 90]).map((r) => r.p));
  if (day > 60 && !pend.some((d) => d.kind === 'minutos')) {
    const last = db.rows<{ id: number }>('SELECT id FROM fixture WHERE season = ? AND played = 1 AND (home_id = ? OR away_id = ?) ORDER BY day DESC LIMIT 7', [u.season, me, me]).map((r) => r.id);
    if (last.length >= 6) {
      const top = db.rows<PlayerRow & { mins: number | null }>(`SELECT p.*, (SELECT SUM(minutes) FROM pmatch m WHERE m.player_id = p.id AND m.fixture_id IN (${last.join(',')})) AS mins FROM player p WHERE p.club_id = ? AND p.retired = 0 AND p.injury_days = 0 AND p.loan_ext IS NULL ORDER BY p.ovr DESC LIMIT 15`, [me]);
      const sad = top.filter((p) => posOf(p) !== 'GK' && (p.mins ?? 0) < 170 && !recent.has(p.id) && u.season - p.birth_year <= 34);
      const q = sad.find((p) => String(col(p, 'persona') ?? '').includes('Individual')) ?? sad[0];
      if (q && rng.chance(0.6)) { ask(db, u, day, 'minutos', q.id, { mins: q.mins ?? 0, n: last.length }); addNews(db, 'vestuario', `${q.short} pide más minutos`, 'Quiere hablar contigo. Respóndele en Inicio.'); }
    }
  }
  if (!pend.some((d) => d.kind === 'racha')) {
    const f = db.rows<{ home_id: number; hg: number; ag: number; day: number }>('SELECT home_id, hg, ag, day FROM fixture WHERE season = ? AND played = 1 AND (home_id = ? OR away_id = ?) ORDER BY day DESC LIMIT 4', [u.season, me, me]);
    const bad = f.length === 4 && f.every((x) => (x.home_id === me ? x.hg - x.ag : x.ag - x.hg) <= 0) && f.filter((x) => (x.home_id === me ? x.hg - x.ag : x.ag - x.hg) < 0).length >= 2;
    const had = db.rows('SELECT 1 FROM decision WHERE season = ? AND kind = ? AND day > ?', [u.season, 'racha', day - 45]).length;
    if (bad && !had) { ask(db, u, day, 'racha', null, { n: 4 }); addNews(db, 'vestuario', 'El vestuario está tocado', 'Cuatro partidos sin ganar. El equipo espera unas palabras.'); }
  }
}
export const CHOICES: Record<string, { k: string; label: string; hint: string }[]> = {
  minutos: [{ k: 'si', label: 'Tendrás minutos', hint: 'Se anima ahora. Si en un mes sigue sin jugar, se enfadará de verdad.' }, { k: 'gana', label: 'Gánatelo entrenando', hint: 'Puede motivarse o molestarse, según su carácter.' }, { k: 'sale', label: 'Busca una salida', hint: 'Queda en venta y baja su moral.' }],
  promesa: [{ k: 'ok', label: 'Entendido', hint: '' }],
  racha: [{ k: 'animo', label: 'Darles confianza', hint: 'Sube la moral de todos un poco.' }, { k: 'bronca', label: 'Bronca', hint: 'A los de carácter les espabila; a otros les hunde.' }, { k: 'libre', label: 'Un día libre', hint: 'Bajan el cansancio y la tensión.' }],
};
export function decide(db: Db, id: number, k: string): string {
  const u = uni(db), me = u.user_club_id!;
  const d = db.rows<Decision>('SELECT * FROM decision WHERE id = ?', [id])[0];
  if (!d || d.status !== 'pendiente') return 'Eso ya está resuelto.';
  const p = d.player_id ? db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [d.player_id])[0] : undefined;
  const mor = (x: number, pid: number) => db.exec('UPDATE player SET morale = MAX(5, MIN(100, morale + ?)) WHERE id = ?', [x, pid]);
  const done = (msg: string) => { db.exec('UPDATE decision SET status = ? WHERE id = ?', [k, id]); return msg; };
  const per = String((p && col(p, 'persona')) ?? '');
  if (d.kind === 'minutos' && p) {
    if (k === 'si') { mor(14, p.id); db.exec("INSERT INTO decision (season, day, kind, player_id, data, status) VALUES (?,?,'vigila',?,?,'pendiente')", [u.season, u.day, p.id, JSON.stringify({ until: u.day + 30 })]); return done(`${p.short} se va contento. Contará los minutos.`); }
    if (k === 'gana') {
      const good = /Ultimate Professional|Team Player/.test(per) ? true : /Volcanic|Hot/.test(per) ? false : (p.id + u.day) % 2 === 0;
      mor(good ? 7 : -9, p.id);
      if (good) db.exec('UPDATE player SET dev = MIN(0.99, dev + 0.12) WHERE id = ?', [p.id]);
      return done(good ? `${p.short} acepta el reto.` : `A ${p.short} no le ha gustado la respuesta.`);
    }
    mor(-12, p.id);
    db.exec('UPDATE player SET listed = 1 WHERE id = ? AND loan_from IS NULL', [p.id]);
    return done(`${p.short} queda en venta. Llegarán ofertas cuando abra el mercado.`);
  }
  if (d.kind === 'racha') {
    if (k === 'animo') db.exec('UPDATE player SET morale = MIN(100, morale + 7) WHERE club_id = ?', [me]);
    if (k === 'bronca') db.exec("UPDATE player SET morale = MAX(5, MIN(100, morale + CASE WHEN persona LIKE '%Professional%' OR persona LIKE '%Hot%' OR persona LIKE '%Volcanic%' OR persona LIKE 'Team%' THEN 13 WHEN id % 3 = 0 THEN 10 ELSE -8 END)) WHERE club_id = ?", [me]);
    if (k === 'libre') db.exec('UPDATE player SET load = MAX(0, load - 14), morale = MIN(100, morale + 4), condition = MIN(100, condition + 4) WHERE club_id = ?', [me]);
    return done(k === 'animo' ? 'El equipo sale más convencido.' : k === 'bronca' ? 'Se ha oído hasta en el aparcamiento. Unos espabilan y otros no.' : 'Se agradece el respiro.');
  }
  return done('Hecho.');
}
/** Promesas de minutos: al mes se comprueba si se han cumplido. */
function checkPromises(db: Db, u: Universe, day: number) {
  for (const d of db.rows<Decision>("SELECT * FROM decision WHERE kind = 'vigila' AND status = 'pendiente' AND season = ?", [u.season])) {
    const { until } = JSON.parse(d.data!) as { until: number };
    if (day < until) continue;
    const m = Number(db.rows<{ m: number | null }>('SELECT SUM(m.minutes) AS m FROM pmatch m JOIN fixture f ON f.id = m.fixture_id WHERE m.player_id = ? AND f.season = ? AND f.day > ?', [d.player_id, u.season, d.day])[0]!.m ?? 0);
    const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ? AND club_id = ?', [d.player_id, u.user_club_id])[0];
    db.exec("UPDATE decision SET status = 'visto' WHERE id = ?", [d.id]);
    if (!p) continue;
    const ok = m >= 170;
    db.exec('UPDATE player SET morale = MAX(5, MIN(100, morale + ?)) WHERE id = ?', [ok ? 6 : -24, p.id]);
    addNews(db, 'vestuario', ok ? `${p.short} está contento` : `${p.short}, enfadado: le prometiste minutos`, ok ? 'Has cumplido lo que le dijiste.' : `Ha jugado ${m} minutos en un mes. Su moral se hunde.`);
  }
}

/* ============================ cada semana ============================ */
export function weekly(db: Db, u: Universe, day: number) {
  if (!u.user_club_id) return;
  ensureAcademy(db);
  weekTraining(db, u, day);
  weekAcademy(db, u, day);
  weekScouts(db, u, day);
  if (Math.floor(day / 7) % F7_EVERY === 3 && day > 28 && day <= 315) playF7(db, day);
  weekDressing(db, u, day);
  checkPromises(db, u, day);
  // los que tienes cedidos en ligas que no se juegan con el motor también cogen minutos
  for (const p of db.rows<PlayerRow & { lv: number }>('SELECT p.*, c.level AS lv FROM player p JOIN club c ON c.id = p.club_id WHERE p.loan_from = ? AND c.comp_id >= 4 AND p.retired = 0 AND p.injury_days = 0', [u.user_club_id])) {
    if (windowOpen(day) && day < 14) continue;
    const share = clamp(0.75 + (p.ovr - p.lv) * 0.06, 0.15, 1);
    afterMatchPlayer(db, u, p, -1, 90 * share, 6.9, day);
  }
}

/* ============================ precontratos ============================ */
/** 1 de julio: se incorporan quienes habían firmado con otro club para esta temporada. */
export function applyNextClubs(db: Db, S: number, notes: string[], me: number | null) {
  for (const p of db.rows<PlayerRow & { next_club: number; next_wage: number; next_end: number }>('SELECT * FROM player WHERE next_club IS NOT NULL AND retired = 0')) {
    const to = db.rows<{ id: number; name: string }>('SELECT id, name FROM club WHERE id = ?', [p.next_club])[0];
    if (!to) { db.exec('UPDATE player SET next_club = NULL WHERE id = ?', [p.id]); continue; }
    db.exec('UPDATE player SET club_id = ?, wage = ?, contract_end = ?, next_club = NULL, next_wage = NULL, next_end = NULL, shirt = NULL, listed = 0, surplus = 0, loan_from = NULL, loan_ext = NULL, morale = 75 WHERE id = ?', [to.id, p.next_wage, p.next_end, p.id]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [S + 1, 0, p.id, p.club_id, to.id, 0, 'libre']);
    if (to.id === me) notes.push(`Llega ${p.name}, fichado gratis para esta temporada`);
    else if (p.club_id === me) notes.push(`${p.name} se marcha gratis al ${to.name}`);
  }
}

/* ============================ premios ============================ */
export function seasonAwards(db: Db, S: number, comp: number): { kind: string; player_id: number; short: string; club: string; club_id: number; value: number }[] {
  const q = (sql: string, extra: unknown[] = []) => db.rows<{ player_id: number; short: string; club: string; club_id: number; value: number }>(
    `SELECT m.player_id, p.short, c.short AS club, m.club_id, ${sql}`, [S, comp, ...extra])[0];
  const from = 'FROM pmatch m JOIN player p ON p.id = m.player_id JOIN club c ON c.id = m.club_id WHERE m.season = ? AND m.comp_id = ?';
  const out: ReturnType<typeof seasonAwards> = [];
  const add = (kind: string, r: ReturnType<typeof q>) => { if (r) { out.push({ kind, ...r }); db.exec('INSERT OR REPLACE INTO award (season, comp_id, kind, player_id, club_id, value) VALUES (?,?,?,?,?,?)', [S, comp, kind, r.player_id, r.club_id, r.value]); } };
  add('mvp', q(`AVG(m.rating) AS value ${from} GROUP BY m.player_id HAVING SUM(m.minutes) > 1500 ORDER BY value DESC LIMIT 1`));
  add('goles', q(`SUM(m.goals) AS value ${from} GROUP BY m.player_id ORDER BY value DESC, SUM(m.minutes) LIMIT 1`));
  add('asist', q(`SUM(m.assists) AS value ${from} GROUP BY m.player_id ORDER BY value DESC, SUM(m.minutes) LIMIT 1`));
  add('portero', q(`SUM(m.conceded) * 1.0 / COUNT(*) AS value ${from} AND p.positions LIKE 'GK%' GROUP BY m.player_id HAVING COUNT(*) >= 24 ORDER BY value LIMIT 1`));
  add('joven', q(`AVG(m.rating) AS value ${from} AND ? - p.birth_year <= 21 GROUP BY m.player_id HAVING SUM(m.minutes) > 1100 ORDER BY value DESC LIMIT 1`, [S]));
  return out;
}
