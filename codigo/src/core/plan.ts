/**
 * El plan de partido: el entrenador estudia al rival (por dónde flojea, qué le hace daño) y propone dibujo, once,
 * estilo e instrucciones para aprovecharlo. Cuanto mejor es su táctica, más cosas ve y mejor las ajusta; uno flojo
 * se queda con lo evidente y a veces se equivoca de medida.
 */
import { Rng } from './rng';
import type { Clima } from './weather';
import { type Chances, FIT_KEYS, type FitKey, type Prof, chances, fitOf, fitTotal, profile, shapeAttFit, shapeDefFit } from './fit';
import {
  FORMATIONS, FORMATION_NAMES, SHAPE_ATT, SHAPE_DEF, type ShapeAtt, type ShapeDef, type Instructions, type SquadPlayer, type Tactic, changeFormation, emptySlots, pickBench, pickLineup, placeValue, slotPos,
  pickTakers,
} from './tactics';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const avg = (a: number[], d = 65) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : d);
const eyeOf = (coach: number) => clamp((coach - 42) / 48, 0.08, 1);
export interface PlanOpts {
  /** Táctica del entrenador (30-97). */
  coach: number;
  home: boolean;
  /** Nivel de los clubes: el tuyo y el del rival. */
  levels: [number, number];
  seed: number;
  /** Solo instrucciones: no toca el dibujo ni quién juega. */
  keepLineup?: boolean;
  maxExt?: number;
  isExt?: (p: SquadPlayer) => boolean;
  /** Cuánto cuesta alejarse del estilo propio (0: nada). */
  own?: number;
  prefer?: (slots: { row: number; col: number }[]) => ((pid: number, i: number) => number) | undefined;
  /** Lo que cuesta dejar el dibujo de siempre (los demás clubes, más; el tuyo, casi nada). */
  stay?: number;
  /** El tiempo que va a hacer. */
  clima?: Clima;
  /** Preparar también una segunda opción con otro dibujo. */
  second?: boolean;
}
export interface PlanNote { t: string; why: string }
/** `gain`: puntos de encaje que se ganan (o se pierden, si se equivoca) con el plan. */
export interface GamePlan { tactic: Tactic; notes: PlanNote[]; seen: number; missed: number; gain: number; alt?: { name: string; why: string; tactic: Tactic; notes: PlanNote[] } }

/** Qué órdenes mueve cada idea. */
const LEVERS: Record<FitKey, (keyof Instructions)[]> = {
  espalda: ['passing', 'tempo', 'counter'], aire: ['crosses', 'width'], lado: ['focus'], ancho: ['width'], salida: ['passing'], regate: ['dribble'], lejos: ['longShots'],
  presion: ['press'], linea: ['line'], bloque: ['compact'], mando: ['mentality'],
};
const GRID: Partial<Record<keyof Instructions, readonly (number | string | boolean)[]>> = {
  mentality: [1, 2, 3, 4, 5], passing: [15, 30, 40, 50, 60, 70, 85], tempo: [20, 35, 50, 65, 80], width: [20, 35, 50, 65, 80], crosses: [15, 30, 50, 70, 85], longShots: [15, 30, 50, 70, 85], dribble: [20, 35, 50, 65, 80],
  line: [20, 35, 45, 55, 65, 80], press: [20, 35, 45, 55, 65, 80], compact: [20, 35, 50, 65, 80], counter: [false, true], focus: ['mix', 'left', 'center', 'right'],
};

/** Lo mejor contra lo que se ha visto del rival, sin alejarse más de la cuenta de lo que el equipo sabe hacer (`own`). */
export function bestInstr(from: Instructions, c: Chances, own: number, only?: Set<keyof Instructions>): Instructions {
  let I = { ...from };
  const cost = (J: Instructions) => {
    let d = J.focus !== from.focus && J.focus !== 'mix' ? 0.35 : 0;
    d += J.counter !== from.counter ? 0.3 : 0;
    d += ((J.mentality - from.mentality) / 2) ** 2;
    for (const k of ['passing', 'tempo', 'width', 'crosses', 'longShots', 'dribble', 'line', 'press', 'compact'] as const) d += ((J[k] - from[k]) / 40) ** 2;
    return d * own;
  };
  let best = fitTotal(I, c) - cost(I);
  for (let pass = 0; pass < 2; pass++) for (const k of Object.keys(GRID) as (keyof Instructions)[]) {
    if (only && !only.has(k)) continue;
    for (const v of GRID[k]!) {
      const J = { ...I, [k]: v } as Instructions, t = fitTotal(J, c) - cost(J);
      if (t > best + 0.02) { best = t; I = J; }
    }
  }
  return I;
}

/** Cómo lo cuenta el entrenador: qué cambia y por qué. */
export function explain(k: FitKey, I: Instructions, c: Chances, b: Prof): PlanNote | null {
  const up = (v: number) => v > 50;
  switch (k) {
    case 'espalda': return c.espalda > 0 ? { t: 'Balones a la espalda', why: b.I.line > 65 ? 'Defienden muy arriba y dejan metros detrás.' : 'Sus centrales son lentos para los nuestros de arriba.' }
      : { t: 'Tocar con paciencia', why: b.I.line < 35 ? 'Se encierran atrás: no hay espacio para correr, hay que moverlos.' : 'Sus centrales ganan a los nuestros a la carrera: mejor en corto.' };
    case 'aire': return c.aire > 0 ? { t: 'Colgar balones', why: 'Por alto somos mejores que sus centrales.' } : { t: 'Nada de centros a la olla', why: 'Sus centrales lo ganan todo por arriba: mejor por el suelo.' };
    case 'lado': return I.focus === 'center' ? { t: 'Atacar por el centro', why: 'Sus centrales y su medio son lo más flojo que tienen.' } : I.focus === 'mix' ? null : { t: `Cargar por la ${I.focus === 'left' ? 'izquierda' : 'derecha'}`, why: `Su lateral ${I.focus === 'left' ? 'derecho' : 'izquierdo'} sufre contra los nuestros de esa banda.` };
    case 'ancho': return up(I.width) ? { t: 'Abrir el campo', why: b.I.compact >= 58 ? 'Se juntan mucho por dentro: el sitio está en las bandas.' : 'Tienen más gente en el medio: hay que llevarlos fuera.' } : { t: 'Jugar por dentro', why: b.I.compact <= 42 ? 'Dejan huecos entre líneas.' : 'En el medio somos más que ellos.' };
    case 'salida': return up(I.passing) ? { t: 'Salida en largo', why: b.I.press > 65 ? 'Aprietan arriba y nuestra defensa sufriría sacándola en corto.' : 'Nuestra defensa no está para sacarla jugada.' } : { t: 'Salir jugando', why: b.I.press > 65 ? 'Presionan mucho, pero tenemos calidad para superarlos en corto.' : 'Tenemos buen pie atrás: que se note.' };
    case 'regate': return up(I.dribble) ? { t: 'Encarar', why: 'Nuestros extremos son mejores que sus laterales en el uno contra uno.' } : { t: 'Menos regate y más pase', why: 'Sus laterales defienden bien el uno contra uno.' };
    case 'lejos': return up(I.longShots) ? { t: 'Probar desde fuera', why: b.I.line < 35 ? 'Se van a encerrar y tenemos buen disparo.' : 'Tenemos buen disparo desde lejos.' } : { t: 'Llegar hasta el área', why: b.I.line > 65 ? 'Hay sitio detrás de su defensa: no hace falta tirar de lejos.' : 'No andamos bien de tiro lejano.' };
    case 'presion': return up(I.press) ? { t: 'Presión alta', why: b.I.passing < 35 ? 'Quieren sacarla jugada y se les puede robar arriba.' : 'Les cuesta sacar el balón cuando les aprietan.' } : { t: 'Esperar atrás', why: b.I.passing > 65 ? 'Juegan en largo: presionar arriba no sirve de nada.' : 'Salen bien de la presión: mejor no partirse.' };
    case 'linea': return up(I.line) ? { t: 'Adelantar la línea', why: 'Nuestros centrales aguantan la carrera: se les puede ahogar.' } : { t: 'Línea más atrás', why: b.I.counter || b.I.passing > 65 ? 'Buscan la espalda en cuanto pueden.' : 'Sus delanteros corren más que nuestros centrales.' };
    case 'bloque': return up(I.compact) ? { t: 'Cerrar el centro', why: 'Hacen daño por dentro: que tengan que irse fuera.' } : { t: 'Defender a lo ancho', why: 'Su peligro llega por las bandas.' };
    case 'mando': return I.mentality > 3 ? { t: 'Salir a mandar', why: 'Somos mejores: más gente arriba desde el principio.' } : { t: 'Orden y paciencia', why: 'Son superiores: primero, no conceder.' };
  }
}

/** Lo que hace daño de lo que has puesto. */
export function against(k: FitKey, I: Instructions, c: Chances): string {
  const T: Record<Exclude<FitKey, 'lado'>, [string, string]> = {
    espalda: ['Tocas en corto y hay sitio a su espalda.', 'Muy directo contra una defensa que no deja espacio detrás.'],
    aire: ['Casi no centras y por alto les ganas.', 'Muchos centros contra centrales fuertes por arriba.'],
    ancho: ['Juegas estrecho y el sitio está en las bandas.', 'Muy abiertos: por dentro hay más sitio.'],
    salida: ['Salir en corto con esta defensa y su presión es un riesgo.', 'Rifas el balón teniendo buen pie atrás.'],
    regate: ['Los de banda podrían encarar más.', 'Mucho regate contra laterales que defienden bien.'],
    lejos: ['Se encierran: prueba más desde fuera.', 'Muchos tiros lejanos habiendo sitio más cerca.'],
    presion: ['Les dejas salir tranquilos, y es su punto débil.', 'Presionas a un equipo que sale bien o juega en largo.'],
    linea: ['Defiendes demasiado atrás para lo que corren.', 'Línea alta contra gente que busca la espalda.'],
    bloque: ['Muy abiertos, y hacen daño por dentro.', 'Muy juntos, y su peligro llega por las bandas.'],
    mando: ['Poca ambición para lo que eres.', 'Muy ofensivos contra un rival superior.'],
  };
  if (k === 'lado') return `Atacas por ${I.focus === 'left' ? 'la izquierda' : I.focus === 'right' ? 'la derecha' : 'el centro'}, donde mejor defienden.`;
  // en «salida» lo bueno es al revés: jugar en corto es bajar la barra
  return T[k][k === 'salida' ? (c.salida > 0 ? 1 : 0) : c[k] > 0 ? 0 : 1];
}

/** Lo que tiene un dibujo: centrales, gente por dentro, bandas de verdad y puntas. */
export function shapeStats(sl: readonly { row: number; col: number }[]) {
  const n = (f: (r: number, c: number) => boolean) => sl.filter((s) => f(s.row, s.col)).length;
  return {
    cb: n((r, c) => r === 1 && c >= 1 && c <= 3), five: n((r, c) => r <= 2 && r > 0 && (c === 0 || c === 4)) === 2 && n((r, c) => r === 1 && c >= 1 && c <= 3) >= 3,
    mid: n((r, c) => (r === 2 || r === 3) && c >= 1 && c <= 3) + n((r, c) => r === 4 && c >= 1 && c <= 3) * 0.6, wide: n((r, c) => r >= 3 && (c === 0 || c === 4)), st: n((r) => r === 5), ap: n((r, c) => r === 4 && c >= 1 && c <= 3),
  };
}
const slotsOf = (f: string) => FORMATIONS[f]!.map(([row, col]) => ({ row, col }));
/**
 * Lo bien que le va un dibujo a este partido (además de lo buenos que son los jugadores en sus puestos): tener uno más
 * en el medio, un central libre contra sus puntas, dos hombres por banda si hacen daño por fuera… y por qué.
 */
function shapeBonus(f: string, a: Prof, b: Prof, his: ReturnType<typeof shapeStats>, c: Chances, o: PlanOpts): { v: number; why: string } {
  const S = shapeStats(slotsOf(f)), diff = o.levels[0] - o.levels[1], parts: [number, string][] = [];
  const add = (v: number, why: string) => { if (v) parts.push([v, why]); };
  const over = clamp(S.mid - his.mid, -1.6, 1.4);
  add(over * (over > 0 ? 0.4 : 0.55) * (a.I.passing > 62 ? 0.6 : 1), over > 0 ? `Uno más que ellos por dentro (${his.mid >= 3 ? 'su medio es fuerte' : 'juegan con poca gente en el medio'}).` : 'Pierde el medio.');
  const free = S.cb - his.st;
  add(free === 1 ? 0.35 : free >= 2 ? -0.45 : -0.4, his.st >= 2 && S.cb >= 3 ? 'Tres centrales contra sus dos puntas: siempre sobra uno.' : 'Un central libre contra su delantero.');
  const danger = (b.att.L + b.att.R) / 2 - b.v; // cuánto peligro llevan por fuera
  const cover = S.five ? 2 : S.wide ? 2 : 1;
  if (his.wide >= 2 && danger > -5) add((cover - 1.5) * clamp(0.5 + (danger + 5) * 0.09, 0.3, 1.1), 'Su peligro está en las bandas: hacen falta dos por lado.');
  const soft = Math.max(c.L, c.R) + c.regate * 0.6;
  add(S.wide >= 2 ? clamp(soft * 0.4, -0.35, 0.7) : clamp(-soft * 0.25, -0.4, 0.3), S.wide >= 2 ? 'Sus laterales sufren: extremos abiertos para encararlos.' : 'Por fuera no hay nada que rascar: mejor por dentro.');
  if (his.cb >= 3) add(S.wide >= 2 && S.st + S.ap >= 2 ? 0.4 : S.st === 1 && S.wide < 2 ? -0.3 : 0, 'Contra tres centrales, gente abierta y uno que juegue entre líneas.');
  if (diff <= -6) add(S.five ? 0.35 + clamp(-diff - 6, 0, 8) * 0.07 : S.cb + S.wide + S.mid >= 6.5 ? 0.25 : S.st >= 2 && S.ap ? -0.6 : 0, S.five ? 'Son superiores: cinco atrás y a salir a la contra.' : 'Son superiores: mucha gente por detrás del balón.');
  if (diff >= 4) add(S.five ? -1 : clamp((S.st + S.ap + S.wide * 0.6 - 2) * 0.35, -0.4, 0.6), 'Somos mejores: un hombre más arriba para que no puedan salir.');
  if (a.stAir > b.cbAir + 8 && S.wide >= 1) add(0.35, 'Por arriba les ganamos: bandas para poner centros.');
  if (c.espalda > 0.6 && S.wide >= 2) add(0.3, 'Dejan campo a la espalda para nuestros rápidos.');
  const top = [...parts].sort((x, y) => y[0] - x[0])[0];
  return { v: parts.reduce((s, x) => s + x[0], 0), why: top && top[0] > 0.2 ? top[1] : 'Es el que mejor junta a los que están disponibles.' };
}

/**
 * Lo que el entrenador ve del rival: a los flojos se les escapan cosas (`blind`) y otras las miden mal (`seen`).
 * Con el mismo partido y el mismo entrenador siempre sale lo mismo.
 */
export function scout(a: Prof, b: Prof, coach: number, seed: number): { real: Chances; seen: Chances; blind: Set<FitKey> } {
  const rng = new Rng((seed ^ 0x2c1b3c6d) >>> 0), eye = eyeOf(coach);
  const real = chances(a, b), seen: Chances = { ...real }, blind = new Set<FitKey>();
  const roll = FIT_KEYS.map(() => rng.next());
  FIT_KEYS.forEach((k, i) => {
    const big = k === 'lado' ? Math.max(real.L, real.C, real.R) : Math.abs(real[k]);
    if (roll[i]! > clamp(0.4 + eye * 0.65 + (big - 0.8) * 0.25, 0.1, 1)) blind.add(k);
  });
  for (const k of Object.keys(seen) as (keyof Chances)[]) seen[k] += (rng.next() + rng.next() - 1) * (1 - eye) * 1.5;
  for (const k of blind) if (k === 'lado') seen.L = seen.R = seen.C = 0; else seen[k] = 0;
  return { real, seen, blind };
}

const SHAPE_WHY: Record<Exclude<ShapeAtt | ShapeDef, 'base'>, string> = {
  laterales: 'Los dos laterales tienen piernas y centro para llegar arriba.', izquierda: 'Nuestro lateral izquierdo es el que mejor sube; el otro cierra.', derecha: 'Nuestro lateral derecho es el que mejor sube; el otro cierra.',
  dentro: 'Tenemos laterales con buen pie: uno más en el medio para mandar.', llegada: 'Sus centrales se quedan con uno solo: hay que meterles a otro en el área.', medio5: 'Nos ganan el medio: hay que juntar a cinco ahí.',
  salida3: 'Con tres atrás se sale mejor de su presión.', pivote: 'Un central con buen pie da uno más en el medio.',
  cinco: 'Hacen daño por dentro y tenemos un medio que sabe defender atrás.', extremos: 'Su peligro está en las bandas y los nuestros trabajan.', dos: 'Dos arriba listos para salir a la carrera.', cerrado: 'Son superiores: cerrar todo y esperar la nuestra.',
};
/** Dibujos que casi nadie usa: hay que tenerlo muy claro para sacarlos. */
const POCO: Record<string, number> = { '3-3-1-3': 1.3, '3-2-4-1': 1.1, '4-2-4': 1.2, '3-1-4-2': 0.8, '4-1-3-2': 0.7, '5-2-1-2': 0.7, '4-2-2-2': 0.6, '4-3-2-1': 0.5, '3-4-1-2': 0.4, '5-2-3': 0.5, '4-4-2 rombo': 0.4, '4-3-1-2': 0.4, '4-5-1': 0.2 };
export function gamePlan(mine: Tactic, squad: SquadPlayer[], theirs: Tactic, rivals: SquadPlayer[], o: PlanOpts): GamePlan {
  const rng = new Rng((o.seed ^ 0x5f3759df) >>> 0);
  // 0: no ve nada · 1: lo ve todo y lo mide bien
  const eye = eyeOf(o.coach);
  const b = profile(theirs, rivals);
  if (o.keepLineup) return finish({ ...mine, instr: { ...mine.instr } }, []);

  const fit = squad.filter((p) => p.available), by = new Map(fit.map((p) => [p.id, p]));
  const a0 = profile(mine, squad), his = shapeStats(theirs.slots), see = scout(a0, b, o.coach, o.seed).seen;
  const stay = o.stay ?? 0.15;
  const list = FORMATION_NAMES.map((f) => {
    const base = f === mine.formation ? mine.slots.map((s) => ({ ...s, pid: null })) : emptySlots(f), like = o.prefer?.(base);
    const slots = pickLineup(base, fit, false, o.maxExt, o.isExt, like);
    // cuentan los jugadores en su sitio; los que están fuera de él pesan más, que es por donde se rompe un dibujo
    const val = avg(slots.map((s, i) => { const p = s.pid !== null ? by.get(s.pid) : undefined; if (!p) return 30; const v = placeValue(p, slotPos(s)), odd = p.positions.includes(slotPos(s)) ? 0 : 5; return (v - odd) * (0.82 + 0.18 * Math.min(1, p.condition / 100)) + (like?.(p.id, i) ?? 0) * 0.3; }));
    const s = shapeBonus(f, a0, b, his, see, o);
    // un mal entrenador calcula peor lo que gana
    return { f, slots, why: s.why, v: val + s.v * (0.35 + eye * 0.75) - (f === mine.formation ? 0 : stay + (POCO[f] ?? 0)) + (rng.next() - 0.5) * (1 - eye) * 1.6 };
  }).sort((x, y) => y.v - x.v);
  const setUp = (x: (typeof list)[number]): Tactic => {
    let t: Tactic = { ...mine, instr: { ...mine.instr } };
    t = x.f !== mine.formation ? { ...changeFormation(t, x.f, squad), slots: x.slots } : { ...t, slots: x.slots };
    t.bench = pickBench(t.slots, squad);
    const all = new Map(squad.map((p) => [p.id, p]));
    const on = t.slots.map((s) => (s.pid !== null ? all.get(s.pid) : undefined)).filter((p): p is SquadPlayer => !!p && p.positions[0] !== 'GK');
    t.takers = pickTakers(on, mine.takers);
    if (!t.slots.some((s) => s.pid === t.captain)) t.captain = [...on].sort((x1, y) => y.ovr - x1.ovr)[0]?.id ?? null;
    return t;
  };
  const best = list[0]!;
  const out = finish(setUp(best), [{ t: best.f === mine.formation ? `Seguimos con el ${best.f}` : `Dibujo: ${best.f}`, why: best.why }]);
  if (o.second) {
    // la otra opción tiene que ser otra idea, no el mismo dibujo con otro nombre
    const S0 = shapeStats(slotsOf(best.f)), other = list.slice(1).find((x) => { const S = shapeStats(slotsOf(x.f)); return S.cb !== S0.cb || S.st !== S0.st || S.wide !== S0.wide; }) ?? list[1];
    if (other && other.v > best.v - 4) {
      const S = shapeStats(slotsOf(other.f)), g = finish(setUp(other), [{ t: `Dibujo: ${other.f}`, why: other.why }]);
      const name = S.five ? 'Más segura atrás' : S.st + S.ap + S.wide * 0.6 > S0.st + S0.ap + S0.wide * 0.6 + 0.3 ? 'Más ofensiva' : S.mid > S0.mid + 0.3 ? 'Más control en el medio' : S.cb > S0.cb ? 'Con tres centrales' : S.wide > S0.wide ? 'Más por las bandas' : S.st > S0.st ? 'Con dos puntas' : 'Otra idea';
      out.alt = { name, why: other.why, tactic: g.tactic, notes: g.notes };
    }
  }
  return out;

  function finish(t: Tactic, notes: PlanNote[]): GamePlan {
    const a = profile(t, squad);
    const { real, seen, blind } = scout(a, b, o.coach, o.seed);
    const before = fitOf(t.instr, real).parts;
    const touch = new Set<keyof Instructions>();
    for (const k of FIT_KEYS) if (!blind.has(k)) for (const l of LEVERS[k]) touch.add(l);
    t.instr = bestInstr(t.instr, seen, o.own ?? 0.25, touch);
    if ((o.clima === 'diluvio' || o.clima === 'nieve') && Math.min(mine.instr.passing, t.instr.passing) < 62) { t.instr = { ...t.instr, passing: Math.max(66, t.instr.passing) }; notes.push({ t: 'Más balón largo', why: o.clima === 'nieve' ? 'Va a nevar: el pase raso se frena.' : 'Va a caer mucha agua: en corto se pierde.' }); }
    // cómo se coloca con balón y sin él: solo se cambia si se nota
    const look = <K extends string>(keys: K[], now: K, v: (k: K) => number): K => {
      let best = now, bv = v(now) + 0.25 + (o.own ?? 0.25) * 0.4;
      for (const k of keys) { const x = v(k) + (rng.next() - 0.5) * (1 - eye) * 1.4; if (x > bv) { bv = x; best = k; } }
      return best;
    };
    if (rng.chance(0.45 + eye * 0.55)) {
      const sa = look(Object.keys(SHAPE_ATT) as ShapeAtt[], t.instr.shapeAtt ?? 'base', (k) => shapeAttFit(k, a, b));
      const sd = look(Object.keys(SHAPE_DEF) as ShapeDef[], t.instr.shapeDef ?? 'base', (k) => shapeDefFit(k, a, b));
      if (sa !== (t.instr.shapeAtt ?? 'base')) notes.push({ t: `Con balón: ${SHAPE_ATT[sa][0].toLowerCase()}`, why: sa === 'base' ? 'Contra este rival, mejor no descolocarse.' : SHAPE_WHY[sa] });
      if (sd !== (t.instr.shapeDef ?? 'base')) notes.push({ t: `Sin balón: ${SHAPE_DEF[sd][0].toLowerCase()}`, why: sd === 'base' ? 'No hace falta más ayuda atrás.' : SHAPE_WHY[sd] });
      t.instr = { ...t.instr, shapeAtt: sa, shapeDef: sd };
    }
    const after = fitOf(t.instr, seen).parts, was = fitOf(mine.instr, seen).parts;
    const gains = FIT_KEYS.filter((k) => !blind.has(k)).map((k) => ({ k, v: after[k] - was[k] })).filter((x) => x.v >= 0.22 && after[x.k] > 0.1).sort((x, y) => y.v - x.v);
    for (const x of gains) { const n = explain(x.k, t.instr, seen, b); if (n && !(x.k === 'salida' && notes.some((q) => q.t === 'Más balón largo')) && !notes.some((q) => q.t === n.t)) notes.push(n); }
    const f1 = fitOf(t.instr, real), gain = f1.att + f1.def - Object.values(before).reduce((x, y) => x + y, 0);
    return { tactic: t, notes: notes.slice(0, 8), seen: FIT_KEYS.length - blind.size, missed: blind.size, gain };
  }
}
