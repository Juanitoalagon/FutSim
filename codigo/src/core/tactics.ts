/**
 * Formaciones, roles e instrucciones. Los roles tienen su propia media (no es lo mismo un lateral
 * defensivo que uno ofensivo) y cambian cómo se mueve el jugador en el motor.
 */
import { type AttrKey, type Attrs, type Foot, type Pos, POS_COORD, familiarity, zonePos } from './attributes';

export interface RoleDef {
  key: string;
  name: string;
  short: string;
  /** Posiciones donde tiene sentido. */
  pos: Pos[];
  w: Partial<Record<AttrKey, number>>;
  /** Comportamiento en el motor (0-1). */
  b: { up: number; wide: number; inside: number; deep: number; back: number; shoot: number; dribble: number; cross: number; through: number; runs: number };
  desc: string;
}

const B = (o: Partial<RoleDef['b']>): RoleDef['b'] => ({ up: 0.5, wide: 0.5, inside: 0, deep: 0, back: 0.5, shoot: 0.5, dribble: 0.5, cross: 0.5, through: 0.5, runs: 0.5, ...o });

export const ROLES: RoleDef[] = [
  { key: 'gk', name: 'Portero', short: 'POR', pos: ['GK'], w: { gk_diving: 1, gk_handling: 1, gk_positioning: 1, gk_reflexes: 1, reactions: 0.5 }, b: B({ up: 0 }), desc: 'Se queda bajo palos.' },
  { key: 'skgk', name: 'Portero líbero', short: 'PLI', pos: ['GK'], w: { gk_diving: 0.8, gk_handling: 0.8, gk_positioning: 1, gk_reflexes: 0.9, gk_kicking: 0.8, short_passing: 0.6, reactions: 0.6, sprint_speed: 0.3 }, b: B({ up: 0.35 }), desc: 'Juega adelantado y participa en la salida.' },

  { key: 'cb', name: 'Central', short: 'DFC', pos: ['CB'], w: { def_awareness: 1, standing_tackle: 1, sliding_tackle: 0.7, heading: 0.7, strength: 0.6, interceptions: 0.8, jumping: 0.3 }, b: B({ up: 0.1, back: 1 }), desc: 'Defiende su zona y despeja sin riesgos.' },
  { key: 'bpd', name: 'Central con salida', short: 'DFS', pos: ['CB'], w: { def_awareness: 0.9, standing_tackle: 0.9, interceptions: 0.8, short_passing: 0.8, long_passing: 0.7, vision: 0.5, ball_control: 0.6, composure: 0.6 }, b: B({ up: 0.15, back: 1, through: 0.7 }), desc: 'Saca el balón jugado y busca pases entre líneas.' },
  { key: 'stp', name: 'Central agresivo', short: 'DFA', pos: ['CB'], w: { standing_tackle: 1, aggression: 0.8, strength: 0.8, sprint_speed: 0.4, def_awareness: 0.7, heading: 0.6, interceptions: 0.7 }, b: B({ up: 0.2, back: 1 }), desc: 'Sale a anticipar al delantero aunque deje hueco.' },

  { key: 'dfb', name: 'Lateral defensivo', short: 'LDF', pos: ['LB', 'RB'], w: { def_awareness: 1, standing_tackle: 1, sliding_tackle: 0.8, interceptions: 0.8, heading: 0.4, strength: 0.4, sprint_speed: 0.4 }, b: B({ up: 0.15, wide: 0.6, back: 1, cross: 0.3, dribble: 0.2 }), desc: 'Apenas sube: primero defender. Puede cerrar de central.' },
  { key: 'fb', name: 'Lateral', short: 'LAT', pos: ['LB', 'RB'], w: { standing_tackle: 0.8, sliding_tackle: 0.7, interceptions: 0.7, def_awareness: 0.7, crossing: 0.6, stamina: 0.6, sprint_speed: 0.6, short_passing: 0.5 }, b: B({ up: 0.45, wide: 0.8, back: 0.9 }), desc: 'Sube cuando toca y vuelve.' },
  { key: 'wb', name: 'Lateral ofensivo', short: 'LOF', pos: ['LB', 'RB', 'LWB', 'RWB'], w: { crossing: 1, stamina: 0.9, sprint_speed: 0.8, acceleration: 0.6, dribbling: 0.6, short_passing: 0.5, standing_tackle: 0.5, interceptions: 0.4 }, b: B({ up: 0.8, wide: 1, back: 0.7, cross: 0.9, dribble: 0.6, runs: 0.8 }), desc: 'Pisa campo contrario y centra; casi de extremo.' },
  { key: 'ifb', name: 'Lateral por dentro', short: 'LIN', pos: ['LB', 'RB'], w: { short_passing: 0.9, vision: 0.6, ball_control: 0.7, interceptions: 0.7, standing_tackle: 0.7, def_awareness: 0.6, composure: 0.5 }, b: B({ up: 0.45, wide: 0.2, inside: 0.8, back: 0.9, cross: 0.2 }), desc: 'Se mete en el centro del campo al atacar.' },
  { key: 'cwb', name: 'Carrilero', short: 'CAR', pos: ['LWB', 'RWB', 'LM', 'RM'], w: { stamina: 1, crossing: 0.9, sprint_speed: 0.8, dribbling: 0.6, standing_tackle: 0.5, interceptions: 0.5, acceleration: 0.5 }, b: B({ up: 0.85, wide: 1, back: 0.8, cross: 0.9, runs: 0.8 }), desc: 'Hace toda la banda, arriba y abajo.' },

  { key: 'dm', name: 'Pivote defensivo', short: 'PIV', pos: ['CDM'], w: { def_awareness: 1, interceptions: 1, standing_tackle: 0.9, strength: 0.5, short_passing: 0.6, stamina: 0.4 }, b: B({ up: 0.15, back: 1, shoot: 0.2, dribble: 0.2, through: 0.3 }), desc: 'Protege a la defensa; no se suma al ataque.' },
  { key: 'dlp', name: 'Organizador', short: 'ORG', pos: ['CDM', 'CM'], w: { short_passing: 1, long_passing: 0.9, vision: 1, ball_control: 0.6, composure: 0.6, interceptions: 0.3 }, b: B({ up: 0.3, back: 0.7, through: 1, deep: 0.4, shoot: 0.3 }), desc: 'Pide el balón atrás y lanza a los de arriba.' },
  { key: 'bwm', name: 'Recuperador', short: 'REC', pos: ['CDM', 'CM'], w: { standing_tackle: 1, aggression: 0.9, stamina: 0.8, interceptions: 0.8, strength: 0.6, sprint_speed: 0.3 }, b: B({ up: 0.3, back: 1, shoot: 0.2, through: 0.3 }), desc: 'Presiona y roba; muy agresivo.' },
  { key: 'b2b', name: 'Box to box', short: 'B2B', pos: ['CM'], w: { stamina: 1, short_passing: 0.7, standing_tackle: 0.6, interceptions: 0.5, positioning: 0.5, long_shots: 0.4, sprint_speed: 0.4, ball_control: 0.5 }, b: B({ up: 0.65, back: 0.85, runs: 0.7, shoot: 0.55 }), desc: 'Llega al área y vuelve a defender.' },
  { key: 'cm', name: 'Mediocentro', short: 'MC', pos: ['CM'], w: { short_passing: 1, ball_control: 0.8, vision: 0.6, long_passing: 0.5, interceptions: 0.5, standing_tackle: 0.4, stamina: 0.5 }, b: B({ up: 0.5, back: 0.7 }), desc: 'Equilibrio: mueve el balón y ayuda atrás.' },
  { key: 'mez', name: 'Interior llegador', short: 'INT', pos: ['CM'], w: { dribbling: 0.9, ball_control: 0.8, short_passing: 0.7, positioning: 0.7, finishing: 0.5, vision: 0.6, acceleration: 0.4 }, b: B({ up: 0.75, back: 0.5, inside: 0.2, wide: 0.6, runs: 0.8, shoot: 0.6, dribble: 0.7 }), desc: 'Pisa área por el carril interior.' },

  { key: 'wm', name: 'Interior de banda', short: 'MB', pos: ['LM', 'RM'], w: { crossing: 0.8, short_passing: 0.8, stamina: 0.8, dribbling: 0.6, standing_tackle: 0.4, sprint_speed: 0.5 }, b: B({ up: 0.55, wide: 0.85, back: 0.8, cross: 0.7 }), desc: 'Banda con trabajo defensivo.' },
  { key: 'w', name: 'Extremo', short: 'EXT', pos: ['LM', 'RM', 'LW', 'RW'], w: { crossing: 1, dribbling: 1, sprint_speed: 0.9, acceleration: 0.8, agility: 0.5, ball_control: 0.6 }, b: B({ up: 0.8, wide: 1, back: 0.35, cross: 1, dribble: 0.9, runs: 0.6, shoot: 0.6 }), desc: 'Abierto, encara y centra.' },
  { key: 'iw', name: 'Extremo a pierna cambiada', short: 'EXI', pos: ['LM', 'RM', 'LW', 'RW'], w: { dribbling: 1, finishing: 0.7, long_shots: 0.6, ball_control: 0.8, acceleration: 0.7, agility: 0.6, vision: 0.5, curve: 0.4 }, b: B({ up: 0.8, wide: 0.6, inside: 0.7, back: 0.35, cross: 0.35, dribble: 0.9, shoot: 0.9 }), desc: 'Recorta hacia dentro para tirar o filtrar.' },
  { key: 'if', name: 'Delantero de banda', short: 'DBA', pos: ['LW', 'RW'], w: { finishing: 1, positioning: 0.8, dribbling: 0.8, acceleration: 0.7, sprint_speed: 0.7, composure: 0.5 }, b: B({ up: 0.9, wide: 0.45, inside: 0.8, back: 0.25, shoot: 1, runs: 0.9, cross: 0.3 }), desc: 'Ataca el espacio entre central y lateral.' },

  { key: 'am', name: 'Mediapunta', short: 'MP', pos: ['CAM'], w: { short_passing: 0.9, vision: 0.9, ball_control: 0.9, dribbling: 0.7, long_shots: 0.5, finishing: 0.5 }, b: B({ up: 0.6, back: 0.45, through: 0.9, shoot: 0.3, runs: 0.3 }), desc: 'Juega entre líneas y da el último pase.' },
  { key: 'tre', name: 'Enganche', short: 'ENG', pos: ['CAM', 'CF'], w: { vision: 1, ball_control: 1, dribbling: 0.9, short_passing: 0.8, composure: 0.6, curve: 0.3 }, b: B({ up: 0.6, back: 0.15, through: 1, dribble: 0.8, shoot: 0.3, runs: 0.25 }), desc: 'Libertad total en ataque; no defiende.' },
  { key: 'ss', name: 'Segundo delantero', short: 'SD', pos: ['CAM', 'CF', 'ST'], w: { finishing: 0.9, positioning: 0.9, acceleration: 0.6, dribbling: 0.6, composure: 0.5, ball_control: 0.5 }, b: B({ up: 0.9, back: 0.35, runs: 0.9, shoot: 0.85 }), desc: 'Llega desde atrás al área.' },

  { key: 'af', name: 'Delantero centro', short: 'DC', pos: ['ST', 'CF'], w: { finishing: 1, positioning: 0.9, shot_power: 0.6, ball_control: 0.6, heading: 0.5, acceleration: 0.4, sprint_speed: 0.4, composure: 0.5 }, b: B({ up: 1, back: 0.3, shoot: 0.7, runs: 0.75 }), desc: 'Referencia completa en ataque.' },
  { key: 'tm', name: 'Ariete', short: 'ARI', pos: ['ST', 'CF'], w: { heading: 1, strength: 1, jumping: 0.8, finishing: 0.7, ball_control: 0.4, positioning: 0.5 }, b: B({ up: 1, back: 0.25, shoot: 0.8, runs: 0.3, dribble: 0.2 }), desc: 'Gana duelos aéreos y la aguanta.' },
  { key: 'pch', name: 'Cazagoles', short: 'CAZ', pos: ['ST', 'CF'], w: { finishing: 1, positioning: 1, acceleration: 0.7, composure: 0.6, reactions: 0.6 }, b: B({ up: 1, back: 0.1, shoot: 1, runs: 1, dribble: 0.3, through: 0.2 }), desc: 'Vive en el área y ataca la espalda.' },
  { key: 'f9', name: 'Falso 9', short: 'F9', pos: ['ST', 'CF'], w: { ball_control: 1, short_passing: 0.9, vision: 0.9, dribbling: 0.8, finishing: 0.6, composure: 0.5 }, b: B({ up: 0.75, deep: 0.8, back: 0.4, through: 0.9, shoot: 0.6, runs: 0.3 }), desc: 'Baja a recibir y arrastra a los centrales.' },
];
export const ROLE: Record<string, RoleDef> = Object.fromEntries(ROLES.map((r) => [r.key, r]));
const RSUM: Record<string, number> = {};
for (const r of ROLES) RSUM[r.key] = Object.values(r.w).reduce((a, b) => a + (b ?? 0), 0);

/** Roles posibles en una posición. */
export function rolesFor(pos: Pos): RoleDef[] {
  const p = pos === 'CF' ? 'ST' : pos;
  return ROLES.filter((r) => r.pos.includes(p) || r.pos.includes(pos));
}
export function defaultRole(pos: Pos): string {
  return ({ GK: 'gk', CB: 'cb', LB: 'fb', RB: 'fb', LWB: 'cwb', RWB: 'cwb', CDM: 'dm', CM: 'cm', LM: 'wm', RM: 'wm', CAM: 'am', LW: 'w', RW: 'w', ST: 'af', CF: 'af' } as Record<Pos, string>)[pos];
}

/** Media del jugador en un rol y una posición (atributos del rol + familiaridad + pie). */
export function roleRating(a: Attrs, listed: Pos[], pos: Pos, roleKey: string, foot: Foot = 'D', weakFoot = 3): number {
  const r = ROLE[roleKey]!;
  let s = 0;
  for (const k in r.w) s += (a[k as AttrKey] ?? 50) * (r.w[k as AttrKey] ?? 0);
  let base = s / RSUM[r.key]!;
  const fam = familiarity(listed, pos);
  // el pie importa más en los roles de centrar que en los de recortar
  const left = pos === 'LB' || pos === 'LWB' || pos === 'LM' || pos === 'LW';
  const right = pos === 'RB' || pos === 'RWB' || pos === 'RM' || pos === 'RW';
  const inverted = (left && foot === 'D') || (right && foot === 'I');
  if (left || right) {
    const crossRole = r.b.cross >= 0.7;
    const cutRole = r.b.inside >= 0.6;
    if (inverted && crossRole) base -= (5 - weakFoot) * 0.9;
    if (inverted && cutRole) base += 1.2;
    if (!inverted && cutRole) base -= (5 - weakFoot) * 0.6;
  }
  return base * (0.7 + 0.3 * fam);
}

export interface ZoneInfo {
  row: number;
  col: number;
  pos: Pos;
  best: number;
  role: string;
  roles: { key: string; name: string; v: number }[];
}
/** Mapa de calor del jugador: media en cada zona de la pizarra con su mejor rol. */
export function zoneMap(a: Attrs, listed: Pos[], foot: Foot, weakFoot: number, ovr?: number): ZoneInfo[] {
  const off = anchorOf({ attrs: a, positions: listed, foot, weak_foot: weakFoot, ovr });
  const out: ZoneInfo[] = [];
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 5; col++) {
      const pos = zonePos(row, col);
      if (!pos) continue;
      const roles = rolesFor(pos).map((r) => ({ key: r.key, name: r.name, v: Math.max(1, roleRating(a, listed, pos, r.key, foot, weakFoot) + off) })).sort((x, y) => y.v - x.v);
      out.push({ row, col, pos, best: roles[0]!.v, role: roles[0]!.name, roles });
    }
  return out;
}

/* ---------------- Formaciones ---------------- */

export interface Slot {
  row: number;
  col: number;
  role: string;
  pid: number | null;
}
export const FORMATIONS: Record<string, [number, number][]> = {
  '4-4-2': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [3, 0], [3, 1], [3, 3], [3, 4], [5, 1], [5, 3]],
  '4-3-3': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [2, 2], [3, 1], [3, 3], [4, 0], [4, 4], [5, 2]],
  '4-2-3-1': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [2, 1], [2, 3], [4, 0], [4, 2], [4, 4], [5, 2]],
  '4-1-4-1': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [3, 3], [3, 4], [5, 2]],
  '4-4-2 rombo': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [2, 2], [3, 1], [3, 3], [4, 2], [5, 1], [5, 3]],
  '4-3-1-2': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [3, 1], [3, 2], [3, 3], [4, 2], [5, 1], [5, 3]],
  '3-5-2': [[0, 2], [1, 1], [1, 2], [1, 3], [2, 0], [2, 4], [2, 2], [3, 1], [3, 3], [5, 1], [5, 3]],
  '3-4-3': [[0, 2], [1, 1], [1, 2], [1, 3], [3, 0], [3, 1], [3, 3], [3, 4], [4, 0], [4, 4], [5, 2]],
  '3-4-2-1': [[0, 2], [1, 1], [1, 2], [1, 3], [3, 0], [3, 1], [3, 3], [3, 4], [4, 1], [4, 3], [5, 2]],
  '5-3-2': [[0, 2], [2, 0], [1, 1], [1, 2], [1, 3], [2, 4], [3, 1], [3, 2], [3, 3], [5, 1], [5, 3]],
  '5-4-1': [[0, 2], [2, 0], [1, 1], [1, 2], [1, 3], [2, 4], [3, 0], [3, 1], [3, 3], [3, 4], [5, 2]],
  '4-4-1-1': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [3, 0], [3, 1], [3, 3], [3, 4], [4, 2], [5, 2]],
  '4-5-1': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [3, 0], [3, 1], [3, 2], [3, 3], [3, 4], [5, 2]],
  '4-2-2-2': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [2, 1], [2, 3], [4, 1], [4, 3], [5, 1], [5, 3]],
  '4-3-2-1': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [3, 1], [3, 2], [3, 3], [4, 1], [4, 3], [5, 2]],
  '4-1-3-2': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [2, 2], [3, 0], [4, 2], [3, 4], [5, 1], [5, 3]],
  '4-2-4': [[0, 2], [1, 0], [1, 1], [1, 3], [1, 4], [3, 1], [3, 3], [4, 0], [4, 4], [5, 1], [5, 3]],
  '3-4-1-2': [[0, 2], [1, 1], [1, 2], [1, 3], [3, 0], [3, 1], [3, 3], [3, 4], [4, 2], [5, 1], [5, 3]],
  '3-1-4-2': [[0, 2], [1, 1], [1, 2], [1, 3], [2, 2], [3, 0], [3, 1], [3, 3], [3, 4], [5, 1], [5, 3]],
  '3-2-4-1': [[0, 2], [1, 1], [1, 2], [1, 3], [2, 1], [2, 3], [4, 0], [4, 1], [4, 3], [4, 4], [5, 2]],
  '3-3-1-3': [[0, 2], [1, 1], [1, 2], [1, 3], [2, 2], [3, 1], [3, 3], [4, 2], [4, 0], [4, 4], [5, 2]],
  '5-2-3': [[0, 2], [2, 0], [1, 1], [1, 2], [1, 3], [2, 4], [3, 1], [3, 3], [4, 0], [4, 4], [5, 2]],
  '5-2-1-2': [[0, 2], [2, 0], [1, 1], [1, 2], [1, 3], [2, 4], [3, 1], [3, 3], [4, 2], [5, 1], [5, 3]],
};
/** Para qué sirve cada dibujo, en una frase. */
export const FORMATION_WHY: Record<string, string> = {
  '4-4-2': 'Dos líneas claras y dos puntas. Fácil de entender.', '4-3-3': 'Extremos abiertos y tres medios: presión y bandas.', '4-2-3-1': 'Dos que sujetan y un mediapunta detrás del delantero.', '4-1-4-1': 'Un ancla y cuatro por delante: cuesta jugar entre líneas.',
  '4-4-2 rombo': 'Manda por dentro; las bandas, para los laterales.', '4-3-1-2': 'Tres medios que trabajan, un mediapunta y dos puntas.', '3-5-2': 'Carrileros largos y superioridad en el medio.', '3-4-3': 'Tres arriba muy abiertos: ofensivo.', '3-4-2-1': 'Dos mediapuntas entre líneas.', '5-3-2': 'Cinco atrás y dos para la contra.', '5-4-1': 'Lo más cerrado: esperar y sufrir.',
  '4-4-1-1': 'Un 4-4-2 con un punta que baja a jugar.', '4-5-1': 'Cinco en el medio: el rival no encuentra pase.', '4-2-2-2': 'Dos pivotes, dos mediapuntas y dos puntas: todo por dentro.', '4-3-2-1': 'El árbol de Navidad: tres medios y dos mediapuntas.', '4-1-3-2': 'Un ancla y mucha gente llegando arriba.', '4-2-4': 'Cuatro arriba: a por el partido, con el medio vacío.',
  '3-4-1-2': 'Carrileros, un mediapunta y dos puntas.', '3-1-4-2': 'Un ancla delante de tres centrales y dos puntas.', '3-2-4-1': 'Cinco para atacar y cinco para defender: mucho balón.', '3-3-1-3': 'Presión por todo el campo y tres arriba. Exige piernas.', '5-2-3': 'Cinco atrás y tres que salen disparados.', '5-2-1-2': 'Cinco atrás, un mediapunta y dos puntas.',
};
/** Ordenados por los que defienden: primero los de cuatro, luego los de tres y los de cinco. */
export const FORMATION_NAMES = [...Object.keys(FORMATIONS)].sort((a, b) => '435'.indexOf(a[0]!) - '435'.indexOf(b[0]!) || 0);

export function slotPos(s: { row: number; col: number }): Pos {
  return zonePos(s.row, s.col) ?? 'CM';
}

/* ---------------- Instrucciones ---------------- */

export interface Instructions {
  /** 1 muy defensiva … 5 muy ofensiva */
  mentality: number;
  /** 0 corto … 100 directo */
  passing: number;
  tempo: number;
  width: number;
  /** 'mix' | 'left' | 'center' | 'right' */
  focus: 'mix' | 'left' | 'center' | 'right';
  crosses: number;
  longShots: number;
  counter: boolean;
  dribble: number;
  /** Defensa */
  line: number;
  press: number;
  compact: number;
  tackling: 'suave' | 'normal' | 'duro';
  offside: boolean;
  timeWasting: boolean;
  /** Cómo se transforma el dibujo con balón y sin él (las tácticas de antes de la 2.1 no lo traen: 'base'). */
  shapeAtt?: ShapeAtt;
  shapeDef?: ShapeDef;
  /** Marcaje al hombre a la estrella rival: lo decide el entrenador en cada partido, salvo que se apague. */
  manMark?: 'auto' | 'no';
  /** Dos contra uno a quien se va siempre de su par: también automático, salvo que se apague. */
  double?: 'auto' | 'no';
}
export type ShapeAtt = 'base' | 'laterales' | 'izquierda' | 'derecha' | 'salida3' | 'pivote' | 'dentro' | 'llegada';
export type ShapeDef = 'base' | 'cinco' | 'extremos' | 'dos' | 'cerrado' | 'medio5';
export const SHAPE_ATT: Record<ShapeAtt, [string, string]> = {
  base: ['Como el dibujo', 'Cada uno sube según su rol.'],
  laterales: ['Laterales de extremos', 'Los dos laterales suben hasta arriba y los extremos se meten por dentro.'],
  izquierda: ['Sube el lateral izquierdo', 'El izquierdo hace de extremo y el derecho se queda de tercer central.'],
  derecha: ['Sube el lateral derecho', 'El derecho hace de extremo y el izquierdo se queda de tercer central.'],
  salida3: ['Salida de tres', 'Un medio baja entre los centrales y los laterales suben.'],
  pivote: ['Un central al medio', 'Un central se adelanta de mediocentro para tener uno más en el medio.'],
  dentro: ['Laterales por dentro', 'Los laterales se meten al medio al salir jugando y los extremos se quedan toda la banda.'],
  llegada: ['El mediapunta al área', 'Uno del medio se mete de segundo delantero cada vez que se ataca.'],
};
export const SHAPE_DEF: Record<ShapeDef, [string, string]> = {
  base: ['Como el dibujo', 'Se defiende con las líneas del dibujo.'],
  cinco: ['Cinco atrás', 'Un medio baja de quinto defensa.'],
  extremos: ['Extremos que bajan', 'Los de banda ayudan a su lateral hasta el fondo.'],
  dos: ['4-4-2 sin balón', 'Los de banda bajan al medio y el mediapunta se queda con el delantero.'],
  cerrado: ['Autobús', 'Un medio baja de quinto defensa y los de banda también defienden.'],
  medio5: ['Cinco en el medio', 'Los de banda y el mediapunta bajan a la línea del medio: 4-5-1 sin balón.'],
};
/**
 * Dónde juega cada uno de verdad con balón o sin él: [fila, carril] por hueco del dibujo. Un mismo once puede defender
 * con cinco y atacar con los laterales de extremos.
 */
export function phaseSlots(slots: { row: number; col: number; role: string; pid?: number | null }[], I: Pick<Instructions, 'shapeAtt' | 'shapeDef'>, attacking: boolean): { row: number; col: number }[] {
  const out = slots.map((s) => ({ row: s.row, col: s.col }));
  const find = (f: (s: { row: number; col: number }, i: number) => boolean) => out.map((s, i) => ({ s, i })).filter((x) => f(x.s, x.i)).map((x) => x.i);
  const back = (c: number) => find((s) => s.col === c && (s.row === 1 || s.row === 2))[0];
  const cbs = () => find((s) => s.row === 1 && s.col >= 1 && s.col <= 3);
  // el medio más defensivo
  const anchor = () => find((s) => (s.row === 2 || s.row === 3) && s.col >= 1 && s.col <= 3).sort((a, b) => { const v = (i: number) => (out[i]!.row === 2 ? 1 : 0) + ROLE[slots[i]!.role]!.b.back - ROLE[slots[i]!.role]!.b.up; return v(b) - v(a) || a - b; })[0];
  const set = (i: number | undefined, row: number, col: number) => { if (i !== undefined) out[i] = { row, col }; };
  const up = (c: 0 | 4) => {
    const i = back(c);
    if (i === undefined) return;
    // el extremo de ese lado deja la banda y juega por dentro
    for (const w of find((s) => s.col === c && s.row >= 3)) set(w, out[w]!.row, c ? 3 : 1);
    set(i, 3, c);
  };
  if (attacking) {
    const k = I.shapeAtt ?? 'base';
    if (k === 'laterales') { up(0); up(4); }
    if (k === 'izquierda' || k === 'derecha') {
      const c = k === 'izquierda' ? 0 : 4, o = back(c ? 0 : 4);
      up(c);
      // con dos centrales, el otro lateral cierra de tercero
      if (cbs().length === 2) { const [a, b] = cbs(); set(o, 1, c ? 1 : 3); set(c ? a : b, 1, 2); set(c ? b : a, 1, c ? 3 : 1); }
    }
    if (k === 'dentro') for (const c of [0, 4] as const) { const i = back(c), to = c ? 3 : 1; if (i !== undefined && !out.some((s) => s.row === 2 && s.col === to)) set(i, 2, to); }
    if (k === 'llegada' && find((s) => s.row === 5).length < 3) { const w = find((s) => s.row >= 3 && s.row <= 4 && s.col >= 1 && s.col <= 3).sort((a, b) => out[b]!.row - out[a]!.row || ROLE[slots[b]!.role]!.b.up - ROLE[slots[a]!.role]!.b.up || a - b)[0], st = find((s) => s.row === 5); if (w !== undefined) { const side = st.length === 2 ? 2 : out[w]!.col >= 2 ? 3 : 1; if (st.length === 1) set(st[0], 5, side === 3 ? 1 : 3); set(w, 5, side); } }
    if (k === 'salida3' && cbs().length <= 2) { set(anchor(), 1, 2); for (const c of [0, 4] as const) set(back(c), 3, c); }
    if (k === 'pivote') { const l = cbs(); if (l.length >= 2) { const i = l.length >= 3 ? l.find((x) => out[x]!.col === 2) ?? l[0]! : l.sort((a, b) => ROLE[slots[b]!.role]!.b.through - ROLE[slots[a]!.role]!.b.through || a - b)[0]!; set(i, 2, 2); if (l.length === 2) { const o = l.find((x) => x !== i)!; set(o, 1, 2); for (const c of [0, 4] as const) { const b = back(c); if (b !== undefined && out[b]!.row <= 2) set(b, 1, c ? 3 : 1); } } } }
  } else {
    const k = I.shapeDef ?? 'base';
    if ((k === 'cinco' || k === 'cerrado') && cbs().length <= 2) set(anchor(), 1, 2);
    if (k === 'extremos' || k === 'cerrado') for (const c of [0, 4]) for (const w of find((s) => s.col === c && s.row >= 3)) set(w, back(c) === undefined ? 2 : 3, c);
    if (k === 'medio5') { for (const c of [0, 4]) for (const w of find((s) => s.col === c && s.row === 4)) { const to = [c, c ? 3 : 1].find((q) => !out.some((s) => s.row === 3 && s.col === q)); if (to !== undefined) set(w, 3, to); } for (const w of find((s) => s.row === 4 && s.col >= 1 && s.col <= 3)) { const c = [out[w]!.col, 2, 1, 3].find((q) => !out.some((s) => s.row === 3 && s.col === q)); if (c !== undefined) set(w, 3, c); } }
    if (k === 'dos') { for (const c of [0, 4]) for (const w of find((s) => s.col === c && s.row === 4)) set(w, 3, c); if (find((s) => s.row === 5).length < 2) { const w = find((s) => s.row === 4 && s.col >= 1 && s.col <= 3)[0]; if (w !== undefined) { set(w, 5, 3); const st = find((s, i) => s.row === 5 && i !== w)[0]; set(st, 5, 1); } } }
  }
  return out;
}
export const DEFAULT_INSTR: Instructions = {
  mentality: 3, passing: 50, tempo: 50, width: 50, focus: 'mix', crosses: 50, longShots: 50, counter: false, dribble: 50,
  line: 50, press: 50, compact: 50, tackling: 'normal', offside: false, timeWasting: false,
};

/** Planes rápidos: se ponen de un toque en Táctica o en pleno partido. */
export type PlanKey = 'mio' | 'equilibrado' | 'ataque' | 'todo' | 'contra' | 'defensa' | 'autobus' | 'posesion' | 'presion' | 'bandas' | 'dentro' | 'directo' | 'dormir';
export const PLANS: Record<Exclude<PlanKey, 'mio'>, { name: string; icon: string; what: string; want?: 'att' | 'def'; instr: Partial<Instructions> }> = {
  equilibrado: { name: 'Equilibrado', icon: '⚖️', what: 'Orden y balón, sin arriesgar de más.', instr: { mentality: 3, line: 50, press: 50, compact: 50, width: 50, tempo: 50, passing: 45, counter: false, timeWasting: false, shapeAtt: 'base', shapeDef: 'base' } },
  ataque: { name: 'Ataque', icon: '⬆️', what: 'Línea adelantada, presión y laterales arriba.', instr: { mentality: 4, line: 60, press: 64, compact: 50, width: 60, tempo: 60, counter: false, timeWasting: false, shapeAtt: 'laterales', shapeDef: 'base' } },
  todo: { name: 'Todo al ataque', icon: '🔥', what: 'Un atacante más, todos arriba y centros. Atrás quedas vendido.', want: 'att', instr: { mentality: 5, line: 68, press: 75, compact: 45, width: 65, tempo: 72, crosses: 70, counter: false, timeWasting: false, shapeAtt: 'laterales', shapeDef: 'base' } },
  contra: { name: 'Contragolpe', icon: '⚡', what: 'Esperar juntos y salir rápido a la espalda.', instr: { mentality: 2, line: 36, press: 38, compact: 62, passing: 70, tempo: 66, counter: true, timeWasting: false, shapeAtt: 'base', shapeDef: 'extremos' } },
  defensa: { name: 'Defensivo', icon: '⬇️', what: 'Bloque medio y los de banda ayudando.', instr: { mentality: 2, line: 38, press: 40, compact: 64, tempo: 42, counter: true, timeWasting: false, shapeAtt: 'base', shapeDef: 'extremos' } },
  autobus: { name: 'Autobús', icon: '🚌', what: 'Cinco atrás, dos líneas pegadas y a perder tiempo.', want: 'def', instr: { mentality: 1, line: 22, press: 22, compact: 80, tempo: 32, passing: 62, counter: true, timeWasting: true, shapeAtt: 'base', shapeDef: 'cerrado' } },
  posesion: { name: 'Posesión', icon: '🎯', what: 'Toque corto y paciencia: que corran ellos detrás del balón.', instr: { mentality: 3, line: 60, press: 58, compact: 52, passing: 18, tempo: 38, width: 58, crosses: 32, counter: false, timeWasting: false, shapeAtt: 'dentro', shapeDef: 'base' } },
  presion: { name: 'Presión total', icon: '😤', what: 'Morder arriba y robar cerca de su área. Cansa mucho y deja campo detrás.', instr: { mentality: 4, line: 74, press: 86, compact: 66, passing: 48, tempo: 72, counter: true, timeWasting: false, shapeAtt: 'base', shapeDef: 'base' } },
  bandas: { name: 'Por las bandas', icon: '↔️', what: 'Abrir el campo, laterales arriba y centros al área.', instr: { mentality: 4, width: 82, crosses: 82, passing: 52, tempo: 58, line: 55, press: 54, counter: false, timeWasting: false, shapeAtt: 'laterales', shapeDef: 'base' } },
  dentro: { name: 'Por dentro', icon: '🔑', what: 'Juntarse en el medio, paredes y pases entre líneas.', instr: { mentality: 3, width: 26, crosses: 22, passing: 30, tempo: 60, line: 55, press: 55, compact: 60, focus: 'center', counter: false, timeWasting: false, shapeAtt: 'llegada', shapeDef: 'base' } },
  directo: { name: 'Balón largo', icon: '🚀', what: 'Saltarse el medio y buscar al de arriba. Lo mejor con lluvia o nieve.', instr: { mentality: 3, passing: 88, tempo: 70, line: 42, press: 46, crosses: 66, width: 50, counter: false, timeWasting: false, shapeAtt: 'llegada', shapeDef: 'base' } },
  dormir: { name: 'Dormir el partido', icon: '😴', what: 'Guardar el balón sin prisa y que pase el tiempo, sin encerrarse.', instr: { mentality: 2, line: 46, press: 40, compact: 60, passing: 16, tempo: 20, width: 56, crosses: 20, counter: false, timeWasting: true, shapeAtt: 'base', shapeDef: 'medio5' } },
};

/** Lanzadores: `fk` y `ck` desde la izquierda (y todo, en partidas antiguas); `fkR` y `ckR`, desde la derecha. */
export interface Takers { pk: number | null; fk: number | null; ck: number | null; fkR?: number | null; ckR?: number | null }
export const TAKERS = ['pk', 'fk', 'fkR', 'ck', 'ckR'] as const;
export const TAKER_NAME: Record<(typeof TAKERS)[number], string> = { pk: 'Penaltis', fk: 'Faltas desde la izquierda', fkR: 'Faltas desde la derecha', ck: 'Córners desde la izquierda', ckR: 'Córners desde la derecha' };
/** Lo bueno que es cada uno para cada balón parado: cuenta el efecto y que la rosca se cierre hacia la portería. */
export function takerRating(p: { attrs: Attrs; foot: Foot }, k: (typeof TAKERS)[number]): number {
  const a = p.attrs;
  if (k === 'pk') return a.penalties * 0.8 + a.composure * 0.2;
  const inside = (k === 'fkR' || k === 'ckR') === (p.foot === 'I') ? 4 : 0;
  return (k[0] === 'f' ? a.fk_accuracy * 0.7 + a.curve * 0.3 : a.crossing * 0.6 + a.curve * 0.4) + inside;
}
/** Rellena los que falten (o todos, si no hay `prev`) con el mejor de los que juegan. */
export function pickTakers(on: { id: number; attrs: Attrs; foot: Foot }[], prev?: Takers): Takers {
  const out = {} as Record<(typeof TAKERS)[number], number | null>;
  for (const k of TAKERS) {
    const was = prev?.[k];
    out[k] = was != null && on.some((p) => p.id === was) ? was : ([...on].sort((x, y) => takerRating(y, k) - takerRating(x, k) || x.id - y.id)[0]?.id ?? null);
  }
  return out;
}
export interface Tactic {
  formation: string;
  slots: Slot[];
  bench: number[];
  instr: Instructions;
  takers: Takers;
  captain: number | null;
  /** Cómo estaban puestos en cada dibujo que has usado (para volver a él tal cual). */
  memo?: Record<string, Slot[]>;
}

export interface SquadPlayer {
  id: number;
  short: string;
  positions: Pos[];
  attrs: Attrs;
  foot: Foot;
  weak_foot: number;
  ovr: number;
  condition: number;
  available: boolean;
  nationality: string;
  height?: number;
  styles?: string[];
}

/** Amenaza aérea de un jugador (0 = normal; >10 = rematador de cabeza de verdad). */
export function aerialThreat(p: { height?: number; attrs: Attrs; styles?: string[] }): number {
  const h = p.height ?? 181;
  const st = (p.styles ?? []).some((x) => /header|aerial/i.test(x)) ? 4 : 0;
  return (h - 183) * 1.4 + (p.attrs.heading - 70) * 0.8 + (p.attrs.jumping - 70) * 0.3 + (p.attrs.strength - 70) * 0.2 + st;
}

export function emptySlots(formation: string): Slot[] {
  const f = FORMATIONS[formation] ?? FORMATIONS['4-4-2']!;
  return f.map(([row, col]) => ({ row, col, role: defaultRole(zonePos(row, col) ?? 'CM'), pid: null }));
}

type Placeable = Pick<SquadPlayer, 'positions' | 'attrs' | 'foot' | 'weak_foot'> & { ovr?: number };

/**
 * Lo que separa la media del jugador de su mejor papel en su puesto. Los roles se puntúan con otros pesos, así que un
 * delantero de 62 podía dar 70 de ariete. Con esto, en su sitio rinde su media; si además hay un rol que le va mucho
 * más que a la mayoría de los de su puesto, en ese sube unos puntos (4 como mucho). En los demás, menos.
 */
const NORMAL: Partial<Record<Pos, number>> = { GK: 0.4, CB: 1.8, LB: 2.2, RB: 2.2, LWB: 2.2, RWB: 2.2, CDM: 2.6, CM: 1.7, CAM: 2.2, LM: 3.7, RM: 3.7, LW: 4.8, RW: 4.8, ST: 2, CF: 2 };
export const MAX_ROL = 4;
const OFF = new WeakMap<Attrs, number>();
function anchor(p: Placeable, ovr: number): number {
  let best = -99, at = p.positions[0]!;
  for (const q of p.positions) for (const r of rolesFor(q)) { const v = roleRating(p.attrs, p.positions, q, r.key, p.foot, p.weak_foot); if (v > best) { best = v; at = q; } }
  return ovr - best + Math.max(0, Math.min(MAX_ROL, (best - ovr - (NORMAL[at] ?? 2)) * 0.7));
}
export function anchorOf(p: Placeable): number {
  if (p.ovr === undefined) return 0;
  let o = OFF.get(p.attrs);
  if (o === undefined) OFF.set(p.attrs, (o = anchor(p, p.ovr)));
  return o;
}
/** Media que da en un puesto y un papel concretos, en la misma escala que su media de siempre. */
export const rateIn = (p: Placeable, pos: Pos, role: string): number => Math.max(1, roleRating(p.attrs, p.positions, pos, role, p.foot, p.weak_foot) + anchorOf(p));

/** Mejor rol de un jugador en una posición (se queda con el que ya tiene si vale allí y rinde parecido). */
export function bestRole(p: Placeable | undefined, pos: Pos, keep?: string): string {
  const rs = rolesFor(pos);
  if (!p) return keep && rs.some((r) => r.key === keep) ? keep : defaultRole(pos);
  let k = rs[0]!.key, bv = -1;
  for (const r of rs) {
    const v = roleRating(p.attrs, p.positions, pos, r.key, p.foot, p.weak_foot) + (r.key === keep ? 1.5 : 0);
    if (v > bv) { bv = v; k = r.key; }
  }
  return k;
}

const sideOf = (q: Pos) => { const c = POS_COORD[q][1]; return c === 0 ? -1 : c === 4 ? 1 : 0; };
/** Sabe jugar ahí: es una de sus posiciones o una muy parecida (y no en la banda contraria). */
export function knowsPos(listed: Pos[], q: Pos): boolean {
  if (listed.includes(q)) return true;
  if (q === 'GK' || listed[0] === 'GK') return false;
  const s = sideOf(q);
  if (s && !listed.some((x) => sideOf(x) === s)) return false;
  return familiarity(listed, q) >= 0.84;
}
/**
 * Lo que vale poner a un jugador en una posición: su media con el mejor rol, y castigo de verdad si no es
 * su sitio (la banda contraria, un mediapunta de lateral…). Sirve para colocar, no para jugar el partido.
 */
const PV = new WeakMap<Attrs, Partial<Record<Pos, number>>>();
export const placeValue = (p: Placeable, pos: Pos): number => rawPlace(p, pos) + anchorOf(p);
/** Sin ajustar a su media: solo para comparar unos atributos con otros (ver `fit.ts`). */
export function rawPlace(p: Placeable, pos: Pos): number {
  let m = PV.get(p.attrs);
  if (!m) PV.set(p.attrs, (m = {}));
  return (m[pos] ??= placeValue0(p, pos));
}
function placeValue0(p: Placeable, pos: Pos): number {
  const v = Math.max(...rolesFor(pos).map((r) => roleRating(p.attrs, p.positions, pos, r.key, p.foot, p.weak_foot)));
  if (p.positions.includes(pos)) return v + (p.positions[0] === pos ? 1.5 : 0.5);
  if ((pos === 'GK') !== (p.positions[0] === 'GK')) return v - 60;
  const s = sideOf(pos), f = familiarity(p.positions, pos);
  let bad = 3 + (1 - f) * 34;
  // un extremo que solo figura en una banda no se cambia a la otra
  if (s && !p.positions.some((x) => sideOf(x) === s) && p.positions.some((x) => sideOf(x) === -s)) bad += 7;
  return v - bad;
}

/** Reparto óptimo (método húngaro): cada fila, una columna distinta, con la suma mayor posible. */
export function bestAssignment(val: number[][]): number[] {
  const n = val.length, m = val[0]?.length ?? 0;
  if (!n || !m) return val.map(() => -1);
  const BIG = 1e4;
  const cost = (i: number, j: number) => (i < n && j < m ? -val[i]![j]! : i < n ? BIG : 0);
  const M = Math.max(n, m);
  const u = new Array<number>(n + 1).fill(0), v = new Array<number>(M + 1).fill(0), p = new Array<number>(M + 1).fill(0), way = new Array<number>(M + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array<number>(M + 1).fill(Infinity), used = new Array<boolean>(M + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0]!;
      let d = Infinity, j1 = 0;
      for (let j = 1; j <= M; j++) {
        if (used[j]) continue;
        const c = cost(i0 - 1, j - 1) - u[i0]! - v[j]!;
        if (c < minv[j]!) { minv[j] = c; way[j] = j0; }
        if (minv[j]! < d) { d = minv[j]!; j1 = j; }
      }
      for (let j = 0; j <= M; j++) if (used[j]) { u[p[j]!]! += d; v[j]! -= d; } else minv[j]! -= d;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]!; p[j0] = p[j1]!; j0 = j1; } while (j0);
  }
  const out = new Array<number>(n).fill(-1);
  for (let j = 1; j <= M; j++) if (p[j]! > 0 && j <= m) out[p[j]! - 1] = j - 1;
  return out;
}

/**
 * Elige el mejor once para unos huecos: el reparto con más valor total, con el cansancio en cuenta.
 * Respeta a los jugadores ya fijados si `keep` es true.
 */
export function pickLineup(slots: Slot[], squad: SquadPlayer[], keep = false, maxExt = 99, extOf?: (p: SquadPlayer) => boolean, prefer?: (pid: number, slot: number) => number): Slot[] {
  const out = slots.map((s) => ({ ...s, pid: keep ? s.pid : null }));
  const used = new Set(out.map((s) => s.pid).filter((x): x is number => x !== null));
  let avail = squad.filter((p) => p.available && !used.has(p.id));
  const open = out.map((s, i) => (s.pid === null ? i : -1)).filter((i) => i >= 0);
  if (!open.length || !avail.length) return out;
  const fixedExt = extOf ? out.filter((s) => s.pid !== null && extOf(squad.find((p) => p.id === s.pid)!)).length : 0;
  const cache = new Map<string, number>();
  const val = (p: SquadPlayer, pos: Pos) => {
    const k = `${p.id}${pos}`;
    let v = cache.get(k);
    if (v === undefined) { v = placeValue(p, pos) * (0.82 + 0.18 * Math.min(1, p.condition / 100)); cache.set(k, v); }
    return v;
  };
  // si sobran extracomunitarios se va quitando al que menos aporta y se vuelve a repartir
  for (let guard = 0; guard < 30; guard++) {
    const a = bestAssignment(open.map((i) => avail.map((p) => val(p, slotPos(out[i]!)) + (prefer?.(p.id, i) ?? 0))));
    const got = open.map((i, k) => ({ i, p: a[k]! >= 0 ? avail[a[k]!]! : null }));
    const ext = extOf ? got.filter((g) => g.p && extOf(g.p)) : [];
    // (nunca el único portero ni si no quedan once)
    const spare = (p: SquadPlayer) => p.positions[0] !== 'GK' || avail.some((q) => q !== p && q.positions[0] === 'GK');
    if (extOf && fixedExt + ext.length > maxExt && avail.length > open.length && avail.some((p) => !extOf(p))) {
      const w = ext.filter((g) => spare(g.p!)).sort((x, y) => val(x.p!, slotPos(out[x.i]!)) - val(y.p!, slotPos(out[y.i]!)))[0];
      if (w) { avail = avail.filter((p) => p !== w.p); continue; }
    }
    for (const g of got) if (g.p) out[g.i] = { ...out[g.i]!, pid: g.p.id, role: keep ? out[g.i]!.role : bestRole(g.p, slotPos(out[g.i]!), out[g.i]!.role) };
    break;
  }
  return out;
}

/**
 * Cambia de dibujo moviendo lo mínimo: cada uno va al hueco más cercano a donde estaba, siempre que sepa jugar
 * ahí. Si ya habías usado ese dibujo, los que siguen en el campo recuperan su sitio y su rol.
 */
export function changeFormation(t: Tactic, formation: string, players: SquadPlayer[]): Tactic {
  const by = new Map(players.map((p) => [p.id, p]));
  const now = t.slots.filter((s) => s.pid !== null && by.has(s.pid));
  const memo = { ...(t.memo ?? {}), [t.formation]: t.slots.map((s) => ({ ...s })) };
  const old = t.memo?.[formation];
  const base = (old ?? emptySlots(formation)).map((s) => ({ ...s, pid: old && s.pid !== null && now.some((q) => q.pid === s.pid) ? s.pid : null }));
  const placed = new Set(base.map((s) => s.pid));
  const left = now.filter((s) => !placed.has(s.pid));
  const open = base.map((s, i) => (s.pid === null ? i : -1)).filter((i) => i >= 0);
  if (left.length && open.length) {
    const a = bestAssignment(left.map((q) => open.map((i) => {
      const s = base[i]!, p = by.get(q.pid!)!;
      if ((s.row === 0) !== (q.row === 0)) return -500;
      const dr = s.row - q.row, dc = s.col - q.col;
      // con uno menos, mejor que falte un hueco de arriba que uno de atrás
      return placeValue(p, slotPos(s)) - (dr * dr * 1.1 + dc * dc * 1.5) + (left.length < open.length ? (s.row === 1 ? 40 : (5 - s.row) * 4) : 0);
    })));
    left.forEach((q, k) => {
      const i = open[a[k]!];
      if (i === undefined) return;
      base[i] = { ...base[i]!, pid: q.pid, role: bestRole(by.get(q.pid!), slotPos(base[i]!), q.role) };
    });
  }
  return { ...t, formation, slots: base, memo };
}

/** Nombre del dibujo que forman unos huecos: el conocido si coincide y, si no, defensas-medios-delanteros. */
export function guessFormation(slots: Slot[]): string {
  const key = (q: { row: number; col: number }[]) => q.map((s) => s.row * 10 + s.col).sort((a, b) => a - b).join();
  const k = key(slots);
  for (const f of FORMATION_NAMES) if (key(FORMATIONS[f]!.map(([row, col]) => ({ row, col }))) === k) return f;
  const def = slots.filter((s) => s.row === 1 || (s.row === 2 && (s.col === 0 || s.col === 4) && slots.filter((q) => q.row === 1).length === 3)).length;
  const fw = slots.filter((s) => s.row === 5).length;
  return `${def}-${10 - def - fw}-${fw}`;
}

/** Banquillo: los 9 mejores que quedan, con un portero. */
/** Orden en el que se lee un banquillo: portero, laterales, centrales, medios, bandas y puntas. */
export const BENCH_ORDER: Pos[] = ['GK', 'LB', 'LWB', 'CB', 'RB', 'RWB', 'CDM', 'CM', 'LM', 'RM', 'CAM', 'LW', 'RW', 'CF', 'ST'];
const benchRank = (p: { positions: Pos[] }) => { const i = BENCH_ORDER.indexOf(p.positions[0]!); return i < 0 ? 99 : i; };
export function sortBench(bench: number[], by: (id: number) => { positions: Pos[]; ovr: number } | undefined): number[] {
  return bench.filter((id) => by(id)).sort((a, b) => benchRank(by(a)!) - benchRank(by(b)!) || by(b)!.ovr - by(a)!.ovr || a - b);
}
/** Un suplente para cada zona antes que los mejores a secas: lateral, central, dos medios, dos de banda y un punta. */
const BENCH_NEED: Pos[][] = [['GK'], ['ST', 'CF'], ['CB'], ['CM', 'CDM'], ['LW', 'RW', 'LM', 'RM'], ['LB', 'RB', 'LWB', 'RWB'], ['CDM', 'CM', 'CAM'], ['RW', 'LW', 'RM', 'LM', 'CAM'], ['ST', 'CF', 'CAM', 'LW', 'RW']];
export function pickBench(slots: Slot[], squad: SquadPlayer[], n = 9): number[] {
  const used = new Set(slots.map((s) => s.pid));
  const rest = squad.filter((p) => p.available && !used.has(p.id)).sort((a, b) => b.ovr * (0.8 + 0.2 * b.condition / 100) - a.ovr * (0.8 + 0.2 * a.condition / 100) || a.id - b.id);
  const out: SquadPlayer[] = [];
  const add = (p?: SquadPlayer) => { if (p && out.length < n && !out.includes(p)) out.push(p); };
  let side: Pos | null = null;
  for (const need of BENCH_NEED) {
    const free = rest.filter((p) => !out.includes(p));
    // la segunda banda, si se puede, la contraria a la que ya hay
    const main: SquadPlayer[] = free.filter((p) => need.includes(p.positions[0]!));
    const other: SquadPlayer | undefined = side && need.includes(side) ? main.find((p) => p.positions[0]![0] !== side![0]) : undefined;
    const p: SquadPlayer | undefined = (other && main[0] && other.ovr > main[0].ovr - 5 ? other : main[0]) ?? (need[0] === 'GK' ? undefined : free.find((x) => x.positions[0] !== 'GK' && x.positions.some((q) => need.includes(q))));
    if (p && !side && need[0] === 'LW') side = p.positions[0]!;
    add(p);
  }
  for (const p of rest) if (p.positions[0] !== 'GK') add(p);
  return sortBench(out.map((p) => p.id), (id) => squad.find((p) => p.id === id));
}

/** Táctica de la IA: la formación y el estilo salen de su plantilla (y del estilo de la casa). */
export function aiTactic(squad: SquadPlayer[], hint?: Partial<{ formation: string; press: number; line: number; passing: number; tempo: number; width: number }>, rngPick = 0.5, maxExt = 99, extOf?: (p: SquadPlayer) => boolean): Tactic {
  const top = [...squad].filter((p) => p.available).sort((a, b) => b.ovr - a.ovr).slice(0, 18);
  const has = (ps: Pos[], min = 70) => top.filter((p) => ps.includes(p.positions[0]!) && p.ovr >= min - 8).length;
  const wingers = has(['LW', 'RW', 'LM', 'RM']);
  const strikers = has(['ST', 'CF']);
  const cams = has(['CAM']);
  const avg = (f: (p: SquadPlayer) => number) => top.reduce((s, p) => s + f(p), 0) / Math.max(1, top.length);
  const pace = avg((p) => p.attrs.sprint_speed);
  const pass = avg((p) => p.attrs.short_passing);
  const stam = avg((p) => p.attrs.stamina + p.attrs.aggression) / 2;
  const defs = top.filter((p) => p.positions[0] === 'CB');
  const defPace = defs.length ? defs.reduce((s, p) => s + p.attrs.sprint_speed, 0) / defs.length : 60;
  // delantero que manda por arriba (altura sobre todo): el equipo le buscará con centros
  const aer = top.filter((p) => ['ST', 'CF'].includes(p.positions[0]!)).reduce((m, p) => Math.max(m, aerialThreat(p)), -99);
  const strikerH = aer > 14 ? 85 : aer > 6 ? 79 : 70;
  let formation = hint?.formation;
  if (!formation) {
    if (strikers >= 3 && wingers < 3) formation = rngPick < 0.5 ? '4-4-2' : '3-5-2';
    else if (cams >= 1 && wingers >= 3) formation = '4-2-3-1';
    else if (wingers >= 3) formation = '4-3-3';
    else formation = '4-4-2';
  }
  const lvl = avg((p) => p.ovr);
  const instr: Instructions = {
    ...DEFAULT_INSTR,
    passing: hint?.passing ?? Math.round(Math.max(20, Math.min(80, 50 + (68 - pass) * 1.6 + (strikerH > 78 ? 10 : 0)))),
    tempo: hint?.tempo ?? Math.round(Math.max(30, Math.min(80, 45 + (pace - 68) * 1.2))),
    press: hint?.press ?? Math.round(Math.max(25, Math.min(85, 45 + (stam - 65) * 1.5 + (lvl - 70) * 0.8))),
    line: hint?.line ?? Math.round(Math.max(25, Math.min(85, 45 + (defPace - 65) * 1.3 + (lvl - 72) * 0.8))),
    width: hint?.width ?? (wingers >= 3 ? 65 : 45),
    crosses: aer > 14 ? 78 : aer > 6 ? 66 : wingers >= 3 ? 55 : 40,
    counter: pace > 74 && lvl < 76,
  };
  const slots = emptySlots(formation);
  // roles según los jugadores: extremos a pierna cambiada si lo son, ariete si hay uno alto
  const filled = pickLineup(slots, squad, false, maxExt, extOf);
  for (const s of filled) {
    const p = squad.find((x) => x.id === s.pid);
    if (!p) continue;
    const pos = slotPos(s);
    const roles = rolesFor(pos);
    let best = s.role, bv = -1;
    for (const r of roles) {
      const v = roleRating(p.attrs, p.positions, pos, r.key, p.foot, p.weak_foot) + (r.key === 'tm' ? Math.max(0, aerialThreat(p)) * 0.3 : 0);
      if (v > bv + 0.8) {
        bv = v;
        best = r.key;
      }
    }
    s.role = best;
  }
  const bench = pickBench(filled, squad);
  const fieldIds = filled.map((s) => s.pid).filter((x): x is number => x !== null);
  return { formation, slots: filled, bench, instr, takers: pickTakers(fieldIds.map((id) => squad.find((p) => p.id === id)!).filter((p) => p.positions[0] !== 'GK')), captain: fieldIds.map((id) => squad.find((p) => p.id === id)!).sort((a, b) => b.ovr - a.ovr)[0]?.id ?? null };
}

/** Descripción corta del estilo (para la previa y el informe del rival). */
export function styleText(i: Instructions, formation: string): string {
  const parts: string[] = [formation];
  parts.push(i.passing < 35 ? 'toque corto' : i.passing > 65 ? 'juego directo' : 'pase mixto');
  parts.push(i.press > 65 ? 'presión alta' : i.press < 35 ? 'bloque bajo' : 'presión media');
  parts.push(i.line > 65 ? 'línea adelantada' : i.line < 35 ? 'línea hundida' : 'línea media');
  if (i.counter) parts.push('contragolpe');
  if (i.crosses > 65) parts.push('muchos centros');
  return parts.join(' · ');
}
