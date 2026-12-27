/**
 * Cómo encaja una forma de jugar contra otra: qué aprovechas del rival y qué le regalas. Lo usan el motor (de aquí
 * salen unos puntos de más o de menos al atacar y al defender), el entrenador para preparar el partido y la pantalla
 * de Táctica para enseñarlo. Todo se mide respecto al nivel del propio equipo: no premia ser mejor, sino acertar.
 */
import { type Attrs, type Foot, type Pos } from './attributes';
import { type Instructions, type ShapeAtt, type ShapeDef, type Tactic, aerialThreat, rawPlace, slotPos } from './tactics';

export interface FitPlayer { id: number; positions: Pos[]; attrs: Attrs; foot: Foot; weak_foot: number; height?: number; styles?: string[] }
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
interface On { p: FitPlayer; row: number; col: number; pos: Pos; v: number }
const avg = (a: number[], d = 65) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : d);
const defend = (p: FitPlayer) => p.attrs.def_awareness * 0.35 + p.attrs.standing_tackle * 0.3 + p.attrs.interceptions * 0.15 + p.attrs.sprint_speed * 0.2;
const hurt = (p: FitPlayer) => p.attrs.dribbling * 0.35 + p.attrs.sprint_speed * 0.25 + p.attrs.crossing * 0.12 + p.attrs.finishing * 0.28;

/** Lo que importa de un equipo, en números. */
export function profile(t: Pick<Tactic, 'slots' | 'instr'>, squad: FitPlayer[]) {
  const by = new Map(squad.map((p) => [p.id, p]));
  const on: On[] = t.slots.flatMap((s) => { const p = s.pid !== null ? by.get(s.pid) : undefined; const pos = slotPos(s); return p ? [{ p, row: s.row, col: s.col, pos, v: rawPlace(p, pos) }] : []; });
  const at = (f: (x: On) => boolean) => on.filter(f);
  const cbs = at((x) => x.row === 1 && x.col >= 1 && x.col <= 3), mids = at((x) => (x.row === 2 || x.row === 3) && x.col >= 1 && x.col <= 3);
  const v = avg(on.map((x) => x.v));
  const flankDef = (c: number) => { const d = at((x) => x.col === c && x.row <= 2 && x.row > 0); const help = at((x) => x.col === c && x.row === 3); return d.length ? Math.max(...d.map((x) => defend(x.p))) + (help.length ? 1.5 : 0) : v - 14 + (help.length ? 2 : 0); };
  const flankAtt = (c: number) => { const d = at((x) => x.col === c && x.row >= 3); return d.length ? Math.max(...d.map((x) => hurt(x.p))) : avg(at((x) => x.col === c && x.row > 0).map((x) => hurt(x.p) - 6), v - 14); };
  const wingback = (c: number) => { const d = at((x) => x.col === c && x.row <= 2 && x.row > 0); return d.length ? Math.max(...d.map((x) => (x.p.attrs.sprint_speed + x.p.attrs.crossing + x.p.attrs.stamina + x.p.attrs.dribbling) / 4)) : -1; };
  const st = at((x) => x.row === 5);
  return {
    I: t.instr, n: on.length, v, mids: mids.length + at((x) => x.row === 4 && x.col === 2).length * 0.6,
    cbDef: avg(cbs.map((x) => defend(x.p))), cbPace: avg(cbs.map((x) => x.p.attrs.sprint_speed)), cbAir: avg(cbs.map((x) => aerialThreat(x.p)), 0), cbPass: avg(at((x) => x.row <= 2 && x.row > 0).map((x) => (x.p.attrs.short_passing + x.p.attrs.composure) / 2)),
    midPass: avg(mids.map((x) => (x.p.attrs.short_passing + x.p.attrs.vision + x.p.attrs.ball_control) / 3)), midDef: avg(mids.map((x) => defend(x.p))),
    // para el que ataca: su izquierda es la derecha del que defiende
    def: { L: flankDef(0), R: flankDef(4) }, att: { L: flankAtt(0), R: flankAtt(4), C: avg([...st, ...at((x) => x.row === 4 && x.col >= 1 && x.col <= 3)].map((x) => hurt(x.p))) },
    stAir: st.length ? Math.max(...st.map((x) => aerialThreat(x.p))) : -8, pace: avg(at((x) => x.row >= 4).map((x) => x.p.attrs.sprint_speed)), run: avg(on.filter((x) => x.pos !== 'GK').map((x) => x.p.attrs.stamina)),
    cross: Math.max(v - 12, ...at((x) => x.col === 0 || x.col === 4).map((x) => x.p.attrs.crossing)), long: Math.max(v - 12, ...at((x) => x.row >= 2).map((x) => x.p.attrs.long_shots)),
    gk: on.find((x) => x.pos === 'GK')?.v ?? 60,
    // para las formas con balón y sin él: laterales que suben, medio que puede bajar, central que puede salir, bandas que trabajan
    fb: { L: wingback(0), R: wingback(4) }, back: cbs.length,
    drop: Math.max(v - 16, ...mids.map((x) => defend(x.p) * 0.75 + (aerialThreat(x.p) + 70) * 0.25)), step: Math.max(v - 14, ...cbs.map((x) => (x.p.attrs.short_passing + x.p.attrs.ball_control + x.p.attrs.composure) / 3)),
    work: avg(at((x) => (x.col === 0 || x.col === 4) && x.row >= 3).map((x) => x.p.attrs.stamina * 0.5 + x.p.attrs.def_awareness * 0.25 + x.p.attrs.standing_tackle * 0.25), v - 12), wings: at((x) => (x.col === 0 || x.col === 4) && x.row >= 3).length,
  };
}
export type Prof = ReturnType<typeof profile>;

export type FitKey = 'espalda' | 'aire' | 'lado' | 'ancho' | 'salida' | 'regate' | 'lejos' | 'presion' | 'linea' | 'bloque' | 'mando';
export const FIT_KEYS: FitKey[] = ['espalda', 'aire', 'lado', 'ancho', 'salida', 'regate', 'lejos', 'presion', 'linea', 'bloque', 'mando'];
const DEFENCE: FitKey[] = ['presion', 'linea', 'bloque'];
export interface Fit { att: number; def: number; parts: Record<FitKey, number> }
/**
 * Lo que cuesta cada orden por sí sola, para que ninguna sea mejor siempre: apretar arriba o achicar deja menos
 * piernas para lo demás, salir a la contra regala el balón… Sale de jugar miles de partidos con órdenes al azar
 * (`scripts/azar.ts`) y quitar lo que ganaba cada una sin mirar al rival.
 */
export const COST = { line: 1.1, press: 1.6, press2: -1.8, compact: 1, counter: 1, dribble: 0.8, width: -0.4, mentality: 0.3, passing: 0.5, tempo: 0.4 };
const costDef = (I: Instructions) => COST.line * z(I.line) + COST.press * z(I.press) + COST.press2 * (z(I.press) ** 2 - 0.15) + COST.compact * z(I.compact);
const costAtt = (I: Instructions) => COST.counter * (I.counter ? 0.6 : -0.4) + COST.dribble * z(I.dribble) + COST.passing * z(I.passing) + COST.tempo * z(I.tempo) + COST.width * z(I.width) + COST.mentality * ((I.mentality - 3) / 2);
/** Lo que no depende de las órdenes: tener gente en el medio y un rematador que fije a los centrales. */
export const shapeOf = (a: Prof, b: Prof) => clamp((a.mids - b.mids) * 0.3, -0.6, 0.6) + clamp((a.stAir - b.stAir) * 0.018, -0.8, 0.8);

const z = (v: number) => clamp((v - 50) / 40, -1.1, 1.1);
const m = (x: number) => clamp(x, -1.7, 1.7);
/** Lo directo que juega (−1 toque … 1 a la espalda). */
const directness = (I: Instructions) => 0.6 * z(I.passing) + 0.2 * z(I.tempo) + (I.counter ? 0.25 : -0.25);

/** Lo que se ve de este rival, sin contar todavía cómo juegas tú (positivo = conviene hacerlo más). */
export function chances(a: Prof, b: Prof) {
  const A = (x: number) => x - a.v, B = (x: number) => x - b.v;
  const L = A(a.att.L) - B(b.def.R) - 3.3, R = A(a.att.R) - B(b.def.L) - 3.4, C = (A(a.att.C) - (B(b.cbDef) * 0.6 + B(b.midDef) * 0.4) - 1.1) * 1.3;
  const thr = (A(b.att.C + a.v - b.v) + 4.5) / 2.8 - ((B(b.att.L) + B(b.att.R)) / 2 + 3.6) / 3.8;
  return {
    espalda: m((A(a.pace) - B(b.cbPace) - 10.8) / 10.5 + z(b.I.line) * 0.9),
    aire: m((a.stAir - b.cbAir + 5) / 17 * 0.85 + (A(a.cross) + 1.1) / 4 * 0.35),
    L: m((L - (R + C) / 2) / 5), R: m((R - (L + C) / 2) / 5), C: m((C - (L + R) / 2) / 5),
    ancho: m(z(b.I.compact) * 0.8 - (a.mids - b.mids) * 0.9),
    salida: m(((A(a.cbPass) + 6.6) / 2.4) * (0.45 + 0.35 * z(b.I.press)) - 0.25 * z(b.I.press)),
    regate: m((L + R) / 2 / 4.2),
    lejos: m((A(a.long) + 0.1) / 3.75 * 0.65 - z(b.I.line) * 0.7),
    presion: m(-(B(b.cbPass) + 6.6) / 2.4 * 0.6 + (A(a.run) + 3.5) / 3.5 * 0.45 - z(b.I.passing) * 0.45),
    linea: m(-(B(b.pace) - A(a.cbPace) - 10.8) / 10.5 - directness(b.I) * 0.7),
    bloque: m(thr * 0.5 + (b.I.focus === 'center' ? 0.6 : b.I.focus === 'mix' ? 0 : -0.6) - z(b.I.width) * 0.5),
    mando: m((a.v - b.v) / 4),
  };
}
export type Chances = ReturnType<typeof chances>;

/** Cuánto suma o resta cada cosa con estas instrucciones. */
export function fitOf(I: Instructions, c: Chances): Fit {
  const side = I.focus === 'left' ? c.L : I.focus === 'right' ? c.R : I.focus === 'center' ? c.C : 0;
  const parts: Record<FitKey, number> = {
    espalda: 1 * directness(I) * c.espalda,
    aire: 0.9 * (0.8 * z(I.crosses) + 0.2 * z(I.width)) * c.aire,
    lado: I.focus === 'mix' ? 0 : 0.75 * side - 0.12,
    ancho: 0.6 * z(I.width) * c.ancho,
    salida: -0.7 * z(I.passing) * c.salida,
    regate: 0.6 * z(I.dribble) * c.regate,
    lejos: 0.5 * z(I.longShots) * c.lejos,
    presion: 0.95 * z(I.press) * c.presion,
    linea: 0.95 * z(I.line) * c.linea,
    bloque: 0.8 * z(I.compact) * c.bloque,
    mando: 0.6 * ((I.mentality - 3) / 2) * c.mando,
  };
  let att = 0, def = 0;
  for (const k of FIT_KEYS) if (k === 'mando') { att += parts[k] / 2; def += parts[k] / 2; } else if (DEFENCE.includes(k)) def += parts[k]; else att += parts[k];
  return { att, def, parts };
}
/** Lo que gana o pierde cada forma con balón y sin él según quién la hace y contra quién (centrado: 0 es lo normal). */
export const SHAPE_COST: Record<ShapeAtt | ShapeDef, number> = { base: 0, laterales: 3.6, izquierda: 2.1, derecha: 2.1, salida3: 1.3, pivote: 0.3, dentro: 1, llegada: 1.6, medio5: -1.4, cinco: -1.8, extremos: -1.1, dos: -3.6, cerrado: -2.3 };
/** Lo que saldría de media contra cualquiera: se quita para que solo cuente que esa forma le vaya a este partido. */
const USUAL: Record<ShapeAtt | ShapeDef, number> = { base: 0, laterales: -0.8, izquierda: -0.55, derecha: -0.5, salida3: -0.55, pivote: -0.6, dentro: -0.6, llegada: -0.6, medio5: -0.6, cinco: -0.65, extremos: -1, dos: -0.8, cerrado: -0.8 };
export function shapeAttFit(k: ShapeAtt, a: Prof, b: Prof): number {
  const up = (x: number) => (x < 0 ? -3 : (x - a.v + 1) / 5), risk = ((b.pace - b.v) - (a.cbPace - a.v) - 10.8) / 14;
  switch (k) {
    case 'base': return 0;
    case 'laterales': return m((up(a.fb.L) + up(a.fb.R)) * 0.55 - risk * 0.8) - USUAL.laterales;
    case 'izquierda': return m(up(a.fb.L) * 0.9 - up(a.fb.R) * 0.35 - risk * 0.35) - USUAL.izquierda;
    case 'derecha': return m(up(a.fb.R) * 0.9 - up(a.fb.L) * 0.35 - risk * 0.35) - USUAL.derecha;
    case 'salida3': return m((up(a.fb.L) + up(a.fb.R)) * 0.3 + z(b.I.press) * 0.6 - (a.back >= 3 ? 2 : 0)) - USUAL.salida3;
    case 'pivote': return m((a.step - a.v + 3) / 5 + (b.mids - a.mids) * 0.5 - risk * 0.4) - USUAL.pivote;
    case 'dentro': return m((a.step - a.v + 3) / 6 + (up(a.fb.L) + up(a.fb.R)) * 0.12 + (b.mids - a.mids) * 0.45 - risk * 0.4 - (a.wings ? 0 : 1.5)) - USUAL.dentro;
    case 'llegada': return m((a.att.C - a.v + 4.5) / 5 - risk * 0.45 + (b.v - a.v < 0 ? 0.3 : -0.2)) - USUAL.llegada;
  }
}
export function shapeDefFit(k: ShapeDef, a: Prof, b: Prof): number {
  const middle = (b.att.C - b.v + 4.5) / 4, sides = ((b.att.L + b.att.R) / 2 - b.v + 3.6) / 4, better = (b.v - a.v) / 5;
  switch (k) {
    case 'base': return 0;
    case 'cinco': return m((a.drop - a.v + 4) / 5 + middle * 0.6 + better * 0.4 - (a.back >= 3 ? 2 : 0)) - USUAL.cinco;
    case 'extremos': return m(sides * 0.8 + (a.work - a.v + 8) / 7) - USUAL.extremos - (a.wings ? 0 : 2);
    case 'dos': return m((a.pace - a.v - 6) / 6 - better * 0.5 - middle * 0.4) - USUAL.dos;
    case 'cerrado': return m(better * 0.9 + (a.work - a.v + 8) / 9 + middle * 0.3) - USUAL.cerrado;
    case 'medio5': return m((b.mids - a.mids) * 0.5 + middle * 0.3 + (a.work - a.v + 8) / 10 + better * 0.2) - USUAL.medio5;
  }
}
export const fitFor = (a: Prof, b: Prof): Fit => {
  const f = fitOf(a.I, chances(a, b)), s = shapeOf(a, b);
  return { att: f.att - costAtt(a.I) + s + shapeAttFit(a.I.shapeAtt ?? 'base', a, b) - SHAPE_COST[a.I.shapeAtt ?? 'base'], def: f.def - costDef(a.I) + s + shapeDefFit(a.I.shapeDef ?? 'base', a, b) - SHAPE_COST[a.I.shapeDef ?? 'base'], parts: f.parts };
};

/** Lo que se nota de verdad en el campo: lo que suma cada cosa, menos lo que se pierde por irse a los extremos. */
export const fitTotal = (I: Instructions, c: Chances): number => {
  const f = fitOf(I, c);
  return f.att + f.def - 0.9 * ((I.mentality - 3) / 2) ** 2 - 1 * z(I.press) ** 2 - 0.8 * z(I.compact) ** 2 - 0.5 * z(I.line) ** 2 - 0.35 * (z(I.passing) ** 2 + z(I.tempo) ** 2 + z(I.width) ** 2 + z(I.crosses) ** 2 + z(I.dribble) ** 2 + z(I.longShots) ** 2);
};
/** Del encaje a goles esperados de diferencia por partido, para explicarlo sin exagerar. */
export const FIT_XG = 0.12;
