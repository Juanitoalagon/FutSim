/** Jugadores inventados (plantillas provisionales, juveniles y agentes libres). */
import { ATTR_KEYS, type AttrKey, type Attrs, type Foot, type Pos, ratingAt } from './attributes';
import { makeName, pickNationality } from './names';
import { Rng } from './rng';

/** Atributos que importan en cada posición (los demás salen más bajos). */
const KEY: Record<Pos, AttrKey[]> = {
  GK: ['gk_diving', 'gk_handling', 'gk_positioning', 'gk_reflexes', 'reactions', 'gk_kicking'],
  CB: ['def_awareness', 'standing_tackle', 'sliding_tackle', 'heading', 'strength', 'interceptions', 'jumping', 'aggression'],
  LB: ['sliding_tackle', 'standing_tackle', 'interceptions', 'def_awareness', 'stamina', 'crossing', 'sprint_speed', 'acceleration'],
  RB: [],
  LWB: ['crossing', 'stamina', 'sprint_speed', 'interceptions', 'sliding_tackle', 'short_passing', 'acceleration', 'dribbling'],
  RWB: [],
  CDM: ['interceptions', 'def_awareness', 'standing_tackle', 'short_passing', 'long_passing', 'strength', 'stamina', 'aggression'],
  CM: ['short_passing', 'long_passing', 'vision', 'ball_control', 'stamina', 'reactions', 'dribbling', 'composure'],
  LM: ['crossing', 'dribbling', 'ball_control', 'short_passing', 'acceleration', 'sprint_speed', 'stamina', 'agility'],
  RM: [],
  CAM: ['short_passing', 'vision', 'ball_control', 'dribbling', 'agility', 'long_shots', 'finishing', 'composure'],
  LW: ['dribbling', 'ball_control', 'acceleration', 'sprint_speed', 'agility', 'finishing', 'crossing', 'balance'],
  RW: [],
  ST: ['finishing', 'positioning', 'shot_power', 'heading', 'ball_control', 'reactions', 'strength', 'composure'],
  CF: ['finishing', 'positioning', 'ball_control', 'dribbling', 'vision', 'composure', 'agility', 'short_passing'],
};
KEY.RB = KEY.LB;
KEY.RWB = KEY.LWB;
KEY.RM = KEY.LM;
KEY.RW = KEY.LW;
/** Atributos que en una posición suelen ser bajos. */
const LOW: Partial<Record<Pos, AttrKey[]>> = {
  CB: ['finishing', 'dribbling', 'volleys', 'long_shots', 'crossing', 'curve', 'fk_accuracy', 'agility'],
  ST: ['standing_tackle', 'sliding_tackle', 'def_awareness', 'interceptions'],
  LW: ['standing_tackle', 'sliding_tackle', 'def_awareness', 'heading', 'strength'],
  CAM: ['standing_tackle', 'sliding_tackle', 'heading', 'strength'],
  CDM: ['finishing', 'volleys'],
  LB: ['finishing', 'volleys'],
};

export interface GenPlayer {
  name: string;
  nationality: string;
  birth_year: number;
  height: number;
  weight: number;
  foot: Foot;
  weak_foot: number;
  skill_moves: number;
  positions: Pos[];
  ovr: number;
  pot: number;
  attrs: Attrs;
  face: number;
}

const clamp = (x: number, lo = 20, hi = 99) => Math.max(lo, Math.min(hi, Math.round(x)));

function secondaryPositions(rng: Rng, p: Pos): Pos[] {
  const opts: Partial<Record<Pos, Pos[]>> = {
    CB: ['CDM', 'RB', 'LB'], LB: ['LWB', 'LM', 'CB'], RB: ['RWB', 'RM', 'CB'], LWB: ['LB', 'LM'], RWB: ['RB', 'RM'],
    CDM: ['CM', 'CB'], CM: ['CDM', 'CAM', 'RM', 'LM'], LM: ['LW', 'LB', 'CM'], RM: ['RW', 'RB', 'CM'], CAM: ['CM', 'CF', 'LW', 'RW'],
    LW: ['LM', 'RW', 'ST', 'CAM'], RW: ['RM', 'LW', 'ST', 'CAM'], ST: ['CF', 'LW', 'RW'], CF: ['ST', 'CAM'],
  };
  const o = opts[p] ?? [];
  const out: Pos[] = [];
  for (const q of o) if (rng.chance(out.length ? 0.25 : 0.55)) out.push(q);
  return out;
}

/** Genera un jugador con una media objetivo en su posición. */
export function genPlayer(rng: Rng, pos: Pos, target: number, age: number, season: number, used: Set<string>, nat?: string): GenPlayer {
  const nationality = nat ?? pickNationality(rng);
  const key = new Set(KEY[pos]);
  const low = new Set(LOW[pos === 'RB' ? 'LB' : pos === 'RW' ? 'LW' : pos] ?? []);
  const a = {} as Attrs;
  // estilo del jugador: unos atributos muy por encima y otros por debajo
  for (const k of ATTR_KEYS) {
    const gk = k.startsWith('gk_');
    let v: number;
    if (pos === 'GK') v = gk ? target + rng.next() * 8 - 4 : k === 'reactions' ? target - 4 : 25 + rng.next() * 30;
    else if (gk) v = 6 + rng.next() * 10;
    else if (key.has(k)) v = target + 2 + (rng.next() - 0.5) * 14;
    else if (low.has(k)) v = target - 30 + (rng.next() - 0.5) * 20;
    else v = target - 12 + (rng.next() - 0.5) * 20;
    a[k] = clamp(v, gk || pos === 'GK' ? 5 : 20);
  }
  if (pos !== 'GK') a.stamina = clamp(a.stamina + (age < 24 ? 6 : age > 31 ? -6 : 2));
  a.acceleration = clamp(a.acceleration + (age < 24 ? 4 : age > 30 ? -6 - (age - 30) * 1.5 : 0));
  a.sprint_speed = clamp(a.sprint_speed + (age < 24 ? 3 : age > 30 ? -5 - (age - 30) * 1.5 : 0));
  a.composure = clamp(a.composure + (age - 26) * 0.8);
  // ajuste fino para que la media en su posición sea la buscada
  for (let i = 0; i < 6; i++) {
    const r = ratingAt(a, pos);
    const d = target - r;
    if (Math.abs(d) < 0.5) break;
    for (const k of key) a[k] = clamp(a[k] + d * 1.1);
    if (pos === 'GK') for (const k of ATTR_KEYS) if (k.startsWith('gk_')) a[k] = clamp(a[k] + d);
  }
  const ovr = Math.round(ratingAt(a, pos));
  const potExtra = age <= 18 ? 8 + rng.next() * 16 : age <= 21 ? 4 + rng.next() * 12 : age <= 24 ? rng.next() * 7 : age <= 27 ? rng.next() * 2 : 0;
  const tall = pos === 'CB' ? 8 : pos === 'ST' ? 4 : pos === 'LW' || pos === 'RW' || pos === 'CAM' ? -4 : 0;
  // los porteros van aparte: su cabeceo es bajísimo y no dice nada de lo altos que son (de media, 190 cm)
  const h0 = rng.next() - 0.5;
  const height = pos === 'GK' ? 190 + h0 * 16 : clamp(181 + tall + h0 * 14 + (a.heading - 60) * 0.08, 163, 201);
  const left = pos === 'LB' || pos === 'LWB' || pos === 'LM' ? 0.65 : pos === 'RW' ? 0.45 : 0.2;
  return {
    name: makeName(rng, nationality, used),
    nationality,
    birth_year: season - age,
    height,
    weight: clamp(height - 106 + (a.strength - 65) * 0.12 + (rng.next() - 0.5) * 6, 58, 98),
    foot: rng.chance(left) ? 'I' : 'D',
    weak_foot: rng.chance(0.12) ? 4 : rng.chance(0.03) ? 5 : rng.chance(0.3) ? 2 : 3,
    skill_moves: pos === 'GK' ? 1 : clamp(1 + (a.dribbling + a.agility) / 2 / 22 + (rng.next() - 0.5), 1, 5),
    positions: [pos, ...secondaryPositions(rng, pos)],
    ovr,
    pot: Math.max(ovr, Math.min(94, Math.round(ovr + potExtra))),
    attrs: a,
    face: Math.floor(rng.next() * 1e9),
  };
}

/** Plantilla provisional: 25 jugadores con la estructura habitual de un club. */
export const SQUAD_TEMPLATE: [Pos, number][] = [
  ['GK', 0], ['GK', -6], ['GK', -14],
  ['CB', 0], ['CB', -1], ['CB', -4], ['CB', -9],
  ['LB', -1], ['LB', -6], ['RB', -1], ['RB', -6],
  ['CDM', 0], ['CDM', -5], ['CM', 0], ['CM', -2], ['CM', -7],
  ['CAM', -1], ['LM', -5], ['RM', -6],
  ['LW', 0], ['LW', -6], ['RW', 0], ['RW', -6],
  ['ST', 1], ['ST', -4], ['ST', -10],
];

export function genSquad(rng: Rng, level: number, season: number, used: Set<string>, spanishBias = 1, home?: string): GenPlayer[] {
  return SQUAD_TEMPLATE.map(([pos, off]) => {
    const young = off <= -9;
    const age = young ? rng.int(18, 21) : off <= -5 ? rng.int(20, 33) : rng.int(22, 33);
    const t = level + off + (rng.next() - 0.5) * 4 - (pos === 'GK' && off < 0 ? 2 : 0);
    return genPlayer(rng, pos, t, age, season, used, home ? (rng.chance(0.55) ? home : pickNationality(rng, 0.15)) : pickNationality(rng, spanishBias));
  });
}

/** Valor de mercado (€) parecido al de EA: crece rápido con la media y depende de la edad y el potencial. */
export function marketValue(ovr: number, pot: number, age: number, pos: Pos): number {
  let v = 1e5 * Math.exp((ovr - 55) * 0.205);
  if (age <= 23) v *= 1 + Math.max(0, pot - ovr) * 0.06;
  if (age >= 30) v *= Math.max(0.15, 1 - (age - 29) * 0.14);
  if (pos === 'GK') v *= 0.7;
  if (pos === 'ST' || pos === 'LW' || pos === 'RW' || pos === 'CAM') v *= 1.15;
  const r = v > 1e7 ? 5e5 : v > 1e6 ? 5e4 : 5e3;
  return Math.max(10000, Math.round(v / r) * r);
}
/** Sueldo anual (€) según media, edad y nivel del club. */
export function marketWage(ovr: number, age: number, clubLevel: number): number {
  let w = 2.2e4 * Math.exp((ovr - 55) * 0.165) * (0.6 + Math.max(0, clubLevel - 60) * 0.03);
  if (age >= 31) w *= 1.08;
  if (age <= 20) w *= 0.6;
  const r = w > 1e6 ? 5e4 : 5e3;
  return Math.max(60000, Math.round(w / r) * r);
}
