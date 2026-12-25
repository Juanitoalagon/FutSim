/**
 * Atributos de los jugadores (los 34 de EA SPORTS FC / FIFA Index), posiciones y
 * rendimiento de cada jugador en cada zona del campo (el «mapa de calor» de la pizarra).
 */

export const ATTRS = [
  // Ritmo
  ['acceleration', 'Aceleración', 'pac'],
  ['sprint_speed', 'Velocidad', 'pac'],
  // Tiro
  ['positioning', 'Colocación', 'sho'],
  ['finishing', 'Definición', 'sho'],
  ['shot_power', 'Potencia de tiro', 'sho'],
  ['long_shots', 'Tiros lejanos', 'sho'],
  ['volleys', 'Voleas', 'sho'],
  ['penalties', 'Penaltis', 'sho'],
  // Pase
  ['vision', 'Visión', 'pas'],
  ['crossing', 'Centros', 'pas'],
  ['fk_accuracy', 'Precisión de faltas', 'pas'],
  ['short_passing', 'Pase corto', 'pas'],
  ['long_passing', 'Pase largo', 'pas'],
  ['curve', 'Efecto', 'pas'],
  // Regate
  ['agility', 'Agilidad', 'dri'],
  ['balance', 'Equilibrio', 'dri'],
  ['reactions', 'Reacciones', 'dri'],
  ['ball_control', 'Control del balón', 'dri'],
  ['dribbling', 'Regate', 'dri'],
  ['composure', 'Compostura', 'dri'],
  // Defensa
  ['interceptions', 'Intercepciones', 'def'],
  ['heading', 'Precisión de cabeza', 'def'],
  ['def_awareness', 'Conciencia defensiva', 'def'],
  ['standing_tackle', 'Entrada de pie', 'def'],
  ['sliding_tackle', 'Entrada en carrera', 'def'],
  // Físico
  ['jumping', 'Salto', 'phy'],
  ['stamina', 'Resistencia', 'phy'],
  ['strength', 'Fuerza', 'phy'],
  ['aggression', 'Agresividad', 'phy'],
  // Portero
  ['gk_diving', 'Estirada', 'gk'],
  ['gk_handling', 'Paradas', 'gk'],
  ['gk_kicking', 'Saque', 'gk'],
  ['gk_positioning', 'Colocación (portero)', 'gk'],
  ['gk_reflexes', 'Reflejos', 'gk'],
] as const;

export type AttrKey = (typeof ATTRS)[number][0];
export const ATTR_KEYS: AttrKey[] = ATTRS.map((a) => a[0]);
export const ATTR_LABEL: Record<AttrKey, string> = Object.fromEntries(ATTRS.map((a) => [a[0], a[1]])) as Record<AttrKey, string>;
export const ATTR_GROUPS: [string, string, AttrKey[]][] = [
  ['pac', 'Ritmo', []],
  ['sho', 'Tiro', []],
  ['pas', 'Pase', []],
  ['dri', 'Regate', []],
  ['def', 'Defensa', []],
  ['phy', 'Físico', []],
  ['gk', 'Portería', []],
];
for (const [k, , g] of ATTRS) ATTR_GROUPS.find((x) => x[0] === g)![2].push(k);

export type Attrs = Record<AttrKey, number>;

/** Posiciones (códigos de EA). CF se trata como delantero. */
export const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'LM', 'RM', 'CAM', 'LW', 'RW', 'ST', 'CF'] as const;
export type Pos = (typeof POSITIONS)[number];
export const POS_ES: Record<Pos, string> = {
  GK: 'POR', CB: 'DFC', LB: 'LI', RB: 'LD', LWB: 'CAI', RWB: 'CAD', CDM: 'MCD', CM: 'MC',
  LM: 'MI', RM: 'MD', CAM: 'MCO', LW: 'EI', RW: 'ED', ST: 'DC', CF: 'SD',
};
export const POS_NAME: Record<Pos, string> = {
  GK: 'Portero', CB: 'Central', LB: 'Lateral izquierdo', RB: 'Lateral derecho', LWB: 'Carrilero izquierdo',
  RWB: 'Carrilero derecho', CDM: 'Mediocentro defensivo', CM: 'Mediocentro', LM: 'Interior izquierdo',
  RM: 'Interior derecho', CAM: 'Mediapunta', LW: 'Extremo izquierdo', RW: 'Extremo derecho', ST: 'Delantero centro', CF: 'Segundo delantero',
};
/** Español (FIFA Index en español) e inglés a código. */
export const POS_ALIASES: Record<string, Pos> = {
  POR: 'GK', DFC: 'CB', LI: 'LB', LD: 'RB', CAI: 'LWB', CAD: 'RWB', MCD: 'CDM', MC: 'CM', MI: 'LM', MD: 'RM',
  MCO: 'CAM', EI: 'LW', ED: 'RW', DC: 'ST', SD: 'CF', MP: 'CAM', PT: 'GK',
};
export function toPos(s: string): Pos | null {
  const t = s.trim().toUpperCase();
  if ((POSITIONS as readonly string[]).includes(t)) return t as Pos;
  return POS_ALIASES[t] ?? null;
}
/** Línea de cada posición: para ordenar plantillas y para la IA. */
export const POS_LINE: Record<Pos, 0 | 1 | 2 | 3> = {
  GK: 0, CB: 1, LB: 1, RB: 1, LWB: 1, RWB: 1, CDM: 2, CM: 2, LM: 2, RM: 2, CAM: 2, LW: 3, RW: 3, ST: 3, CF: 3,
};
export const POS_ORDER: Record<Pos, number> = {
  GK: 0, RB: 1, RWB: 2, CB: 3, LB: 4, LWB: 5, CDM: 6, CM: 7, RM: 8, LM: 9, CAM: 10, RW: 11, LW: 12, CF: 13, ST: 14,
};

type W = Partial<Record<AttrKey, number>>;
/** Pesos de la media por posición (parecidos a los de EA). */
export const WEIGHTS: Record<Pos, W> = {
  GK: { gk_diving: 21, gk_handling: 21, gk_positioning: 21, gk_reflexes: 21, reactions: 11, gk_kicking: 5 },
  CB: { def_awareness: 14, standing_tackle: 17, sliding_tackle: 13, heading: 10, strength: 10, interceptions: 13, aggression: 7, reactions: 5, short_passing: 5, ball_control: 4, jumping: 3, sprint_speed: 2 },
  LB: { sliding_tackle: 14, standing_tackle: 11, interceptions: 12, def_awareness: 8, stamina: 8, reactions: 8, crossing: 9, heading: 4, ball_control: 7, short_passing: 7, sprint_speed: 7, acceleration: 5 },
  RB: {},
  LWB: { crossing: 12, dribbling: 4, ball_control: 8, short_passing: 10, interceptions: 12, def_awareness: 7, standing_tackle: 8, sliding_tackle: 11, stamina: 10, reactions: 8, sprint_speed: 6, acceleration: 4 },
  RWB: {},
  CDM: { short_passing: 14, long_passing: 10, interceptions: 14, def_awareness: 14, standing_tackle: 12, sliding_tackle: 5, ball_control: 10, reactions: 7, vision: 4, strength: 6, stamina: 6, aggression: 5 },
  CM: { short_passing: 17, long_passing: 13, vision: 13, ball_control: 14, dribbling: 7, reactions: 8, interceptions: 5, positioning: 6, standing_tackle: 5, stamina: 6, long_shots: 4 },
  LM: { crossing: 10, dribbling: 15, ball_control: 13, short_passing: 11, long_passing: 5, positioning: 8, acceleration: 7, sprint_speed: 6, reactions: 7, vision: 7, stamina: 5, agility: 3 },
  RM: {},
  CAM: { short_passing: 16, vision: 14, ball_control: 15, dribbling: 13, positioning: 9, reactions: 7, finishing: 7, long_shots: 5, agility: 3, shot_power: 3, acceleration: 4, sprint_speed: 4 },
  LW: { finishing: 10, dribbling: 16, ball_control: 14, crossing: 9, short_passing: 9, positioning: 9, acceleration: 7, sprint_speed: 6, agility: 3, reactions: 7, vision: 6, long_shots: 4 },
  RW: {},
  ST: { finishing: 18, positioning: 13, heading: 10, shot_power: 10, reactions: 8, dribbling: 7, ball_control: 10, volleys: 2, long_shots: 3, acceleration: 4, sprint_speed: 5, strength: 5 },
  CF: { finishing: 11, positioning: 13, heading: 2, shot_power: 5, reactions: 9, dribbling: 14, ball_control: 15, vision: 8, short_passing: 9, long_shots: 4, acceleration: 5, sprint_speed: 5 },
};
WEIGHTS.RB = WEIGHTS.LB;
WEIGHTS.RWB = WEIGHTS.LWB;
WEIGHTS.RM = WEIGHTS.LM;
WEIGHTS.RW = WEIGHTS.LW;
const WSUM: Record<string, number> = {};
for (const p of POSITIONS) WSUM[p] = Object.values(WEIGHTS[p]).reduce((a, b) => a + (b ?? 0), 0);

/** Media en una posición, solo por atributos (como EA). */
export function ratingAt(a: Attrs, pos: Pos): number {
  const w = WEIGHTS[pos];
  let s = 0;
  for (const k in w) s += (a[k as AttrKey] ?? 50) * (w[k as AttrKey] ?? 0);
  return s / WSUM[pos]!;
}

/** Coordenadas de cada posición en la pizarra (fila desde la portería propia, columna de izquierda a derecha). */
export const POS_COORD: Record<Pos, [number, number]> = {
  GK: [0, 2], CB: [1, 2], LB: [1, 0], RB: [1, 4], LWB: [2, 0], RWB: [2, 4], CDM: [2, 2],
  CM: [3, 2], LM: [3, 0], RM: [3, 4], CAM: [4, 2], LW: [4, 0], RW: [4, 4], ST: [5, 2], CF: [5, 2],
};

/** Zonas de la pizarra: 6 filas x 5 columnas. Cada zona corresponde a una posición. */
export const ZONE_ROWS = 6;
export const ZONE_COLS = 5;
export function zonePos(row: number, col: number): Pos | null {
  if (row === 0) return col === 2 ? 'GK' : null;
  if (row === 1) return col === 0 ? 'LB' : col === 4 ? 'RB' : 'CB';
  if (row === 2) return col === 0 ? 'LWB' : col === 4 ? 'RWB' : 'CDM';
  if (row === 3) return col === 0 ? 'LM' : col === 4 ? 'RM' : 'CM';
  if (row === 4) return col === 0 ? 'LW' : col === 4 ? 'RW' : 'CAM';
  if (row === 5) return col === 0 || col === 4 ? null : 'ST';
  return null;
}

/** Lo familiar que le resulta a un jugador una posición, según las que figura (0-1). */
export function familiarity(listed: Pos[], q: Pos): number {
  if (!listed.length) return 0.8;
  if (listed[0] === q || (q === 'CF' && listed[0] === 'ST') || (q === 'ST' && listed[0] === 'CF')) return 1;
  if (listed.includes(q)) return 0.97;
  if (q === 'GK' || listed[0] === 'GK') return listed.includes('GK') && q === 'GK' ? 1 : 0.2;
  let best = 0;
  const [qr, qc] = POS_COORD[q];
  for (const p of listed) {
    const [pr, pc] = POS_COORD[p];
    const dr = Math.abs(pr - qr);
    // la banda contraria es el mismo oficio, pero no el mismo sitio: algo se pierde
    const sideP = pc === 2 ? 0 : 1, sideQ = qc === 2 ? 0 : 1;
    const dc = sideP === sideQ ? (pc === qc ? 0 : 0.9) : 1;
    const f = Math.exp(-(dr * dr * 0.11 + dc * dc * 0.16));
    best = Math.max(best, f * (p === listed[0] ? 1 : 0.97));
  }
  return Math.max(0.35, Math.min(0.96, best));
}

export type Foot = 'D' | 'I';

/** Rendimiento real en una posición: atributos, familiaridad y pie para el lateral. */
export function suitability(a: Attrs, listed: Pos[], q: Pos, foot: Foot = 'D', weakFoot = 3): number {
  const base = ratingAt(a, q);
  const fam = familiarity(listed, q);
  let side = 1;
  // un diestro de lateral o carrilero izquierdo pierde algo (centra con la mala); en extremo no importa (va hacia dentro)
  if ((q === 'LB' || q === 'LWB' || q === 'LM') && foot === 'D') side = 1 - (5 - weakFoot) * 0.008;
  if ((q === 'RB' || q === 'RWB' || q === 'RM') && foot === 'I') side = 1 - (5 - weakFoot) * 0.008;
  return base * (0.7 + 0.3 * fam) * side;
}

/** Medias por grupo (como en la carta: RIT, TIR, PAS, REG, DEF, FÍS). */
export function cardStats(a: Attrs): Record<'pac' | 'sho' | 'pas' | 'dri' | 'def' | 'phy', number> {
  return {
    pac: Math.round(a.acceleration * 0.45 + a.sprint_speed * 0.55),
    sho: Math.round(a.finishing * 0.45 + a.positioning * 0.05 + a.shot_power * 0.2 + a.long_shots * 0.2 + a.volleys * 0.05 + a.penalties * 0.05),
    pas: Math.round(a.short_passing * 0.35 + a.vision * 0.2 + a.crossing * 0.2 + a.long_passing * 0.15 + a.curve * 0.05 + a.fk_accuracy * 0.05),
    dri: Math.round(a.dribbling * 0.5 + a.ball_control * 0.35 + a.agility * 0.1 + a.balance * 0.05),
    def: Math.round(a.def_awareness * 0.3 + a.standing_tackle * 0.3 + a.sliding_tackle * 0.1 + a.interceptions * 0.2 + a.heading * 0.1),
    phy: Math.round(a.strength * 0.5 + a.stamina * 0.25 + a.aggression * 0.2 + a.jumping * 0.05),
  };
}

export function attrColor(v: number): string {
  return v >= 85 ? 'a4' : v >= 75 ? 'a3' : v >= 65 ? 'a2' : v >= 50 ? 'a1' : 'a0';
}
