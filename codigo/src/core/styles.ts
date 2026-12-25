/** Estilos de juego: qué son, quién los puede aprender y cómo se consiguen jugando y entrenando. */
import { type AttrKey, type Attrs, POS_LINE, type Pos } from './attributes';
import { addNews } from './news';
import type { Db } from './schema';

/** PlayStyles de EA en español (los que no están se dejan tal cual). */
const STYLE_ES: Record<string, string> = {
  'Aerial Fortress': 'Dominio aéreo', 'Power Header': 'Cabezazo potente', 'Precision Header': 'Cabezazo preciso', 'Whipped Pass': 'Centro tenso', 'Dead Ball': 'Balón parado',
  'Long Ball Pass': 'Pase largo', 'Incisive Pass': 'Pase incisivo', 'Pinged Pass': 'Pase tenso', 'Tiki Taka': 'Tiki-taka', 'Finesse Shot': 'Tiro colocado', 'Power Shot': 'Tiro potente',
  'Chip Shot': 'Vaselina', 'Low Driven Shot': 'Tiro raso', 'Acrobatic': 'Acrobático', 'Technical': 'Técnico', 'Rapid': 'Rápido', 'Flair': 'Fantasía', 'Trickster': 'Filigranas',
  'Press Proven': 'Resiste la presión', 'First Touch': 'Primer toque', 'Intercept': 'Intercepción', 'Block': 'Bloqueo', 'Jockey': 'Temporización', 'Slide Tackle': 'Entrada en plancha',
  'Anticipate': 'Anticipación', 'Bruiser': 'Duro', 'Relentless': 'Incansable', 'Quick Step': 'Arrancada', 'Long Throw': 'Saque de banda largo', 'Gamechanger': 'Desequilibrante',
  'Inventive': 'Creativo', 'Enforcer': 'Fuerte en el choque', 'Cross Claimer': 'Domina los centros', 'Far Reach': 'Gran envergadura', 'Rush Out': 'Sale bien', 'Footwork': 'Juego de pies',
  'Far Throw': 'Saque largo', 'Deflector': 'Desvía', 'Quick Reflexes': 'Reflejos rápidos', 'Career Injury Prone': 'Propenso a lesiones', 'Injury Prone': 'Propenso a lesiones',
};
export const styleEs = (st: string) => {
  const plus = st.endsWith('+');
  const b = st.replace(/\+$/, '');
  return (STYLE_ES[b] ?? b) + (plus ? '+' : '');
};
type Stat = 'goals' | 'shots' | 'key_passes' | 'crosses' | 'dribbles_ok' | 'tackles_ok' | 'interceptions' | 'clearances' | 'saves' | 'passes_ok' | 'minutes';
export interface StyleDef { how: string; keys: AttrKey[]; stat: Stat; per: number; lines: number[]; train?: string }
/** `per`: lo que hay que hacer en un partido para avanzar a buen ritmo. */
export const STYLES: Record<string, StyleDef> = {
  'Finesse Shot': { how: 'marcar y tirar mucho, con buen efecto', keys: ['curve', 'finishing'], stat: 'shots', per: 3, lines: [2, 3], train: 'tiro' },
  'Power Shot': { how: 'tirar mucho, con potencia', keys: ['shot_power', 'long_shots'], stat: 'shots', per: 3, lines: [2, 3], train: 'tiro' },
  'Low Driven Shot': { how: 'marcar goles', keys: ['finishing', 'composure'], stat: 'goals', per: 0.6, lines: [3], train: 'tiro' },
  'Incisive Pass': { how: 'dar pases de gol', keys: ['vision', 'short_passing'], stat: 'key_passes', per: 2, lines: [2, 3], train: 'pase' },
  'Tiki Taka': { how: 'acertar muchos pases', keys: ['short_passing', 'ball_control'], stat: 'passes_ok', per: 65, lines: [1, 2], train: 'pase' },
  'Whipped Pass': { how: 'poner centros', keys: ['crossing', 'curve'], stat: 'crosses', per: 3, lines: [1, 2, 3], train: 'pase' },
  'Dead Ball': { how: 'poner centros y tirar, con buen golpeo de falta', keys: ['fk_accuracy', 'curve'], stat: 'crosses', per: 3.5, lines: [1, 2, 3], train: 'parado' },
  Technical: { how: 'irse de rivales', keys: ['dribbling', 'ball_control'], stat: 'dribbles_ok', per: 3, lines: [2, 3], train: 'regate' },
  Rapid: { how: 'irse de rivales a la carrera', keys: ['sprint_speed', 'dribbling'], stat: 'dribbles_ok', per: 3.2, lines: [1, 2, 3], train: 'velocidad' },
  'First Touch': { how: 'jugar muchos balones', keys: ['ball_control', 'composure'], stat: 'passes_ok', per: 50, lines: [2, 3], train: 'regate' },
  Intercept: { how: 'cortar pases', keys: ['interceptions', 'def_awareness'], stat: 'interceptions', per: 3, lines: [1, 2], train: 'defensa' },
  Anticipate: { how: 'ganar entradas', keys: ['standing_tackle', 'def_awareness'], stat: 'tackles_ok', per: 4, lines: [1, 2], train: 'defensa' },
  'Slide Tackle': { how: 'ganar entradas', keys: ['sliding_tackle', 'aggression'], stat: 'tackles_ok', per: 4.5, lines: [1, 2], train: 'defensa' },
  Bruiser: { how: 'ganar entradas y despejar', keys: ['strength', 'aggression'], stat: 'clearances', per: 3.5, lines: [1], train: 'fisico' },
  'Aerial Fortress': { how: 'despejar por alto', keys: ['heading', 'jumping'], stat: 'clearances', per: 4, lines: [1], train: 'aereo' },
  'Precision Header': { how: 'rematar mucho, con buen juego aéreo', keys: ['heading', 'jumping'], stat: 'shots', per: 3, lines: [3], train: 'aereo' },
  Relentless: { how: 'jugar todos los minutos', keys: ['stamina', 'aggression'], stat: 'minutes', per: 90, lines: [1, 2, 3], train: 'fisico' },
  'Cross Claimer': { how: 'jugar y parar, con buenas manos', keys: ['gk_handling', 'jumping'], stat: 'saves', per: 4, lines: [0], train: 'porteria' },
  'Far Reach': { how: 'hacer paradas', keys: ['gk_diving', 'gk_reflexes'], stat: 'saves', per: 4, lines: [0], train: 'porteria' },
};
const MAX = 8, YEAR = 2;
export interface StyleBook { p: Record<string, number>; y?: [number, number] }
export const parseBook = (v: unknown): StyleBook => { try { return v ? (JSON.parse(String(v)) as StyleBook) : { p: {} }; } catch { return { p: {} }; } };
const base = (s: string) => s.replace(/\+$/, '').trim().toLowerCase();
const plain = (k: string) => k.toLowerCase();
export const hasStyle = (list: string[], k: string) => list.find((s) => base(s) === plain(k));
/** ¿Está para aprenderlo? Tiene que ser de los suyos: atributos buenos para el nivel que tiene. */
export function canLearn(a: Attrs, pos: Pos, ovr: number, k: string, plus = false): boolean {
  const d = STYLES[k]!;
  if (!d.lines.includes(POS_LINE[pos])) return false;
  const v = d.keys.reduce((s, q) => s + a[q], 0) / d.keys.length;
  return v >= (plus ? Math.max(82, ovr + 1) : Math.max(62, ovr - 5));
}
interface P { id: number; short: string; ovr: number; styles: string[]; book: StyleBook }
/** Apunta el avance; si llega, lo aprende (o mejora el que ya tenía). Devuelve lo aprendido. */
function advance(db: Db, p: P, gain: Record<string, number>, a: Attrs, pos: Pos, season: number): string | null {
  const b = p.book;
  if (b.y?.[0] !== season) b.y = [season, 0];
  let got: string | null = null;
  for (const k in gain) {
    const have = hasStyle(p.styles, k), plus = !!have;
    if (have?.endsWith('+') || (!have && p.styles.length >= MAX) || !canLearn(a, pos, p.ovr, k, plus)) continue;
    b.p[k] = (b.p[k] ?? 0) + gain[k]! * (plus ? 0.45 : 1) * (p.styles.length > 4 ? 0.7 : 1);
    if (b.p[k]! >= 1 && !got) {
      if (b.y![1] >= YEAR) { b.p[k] = 0.99; continue; }
      delete b.p[k];
      b.y![1]++;
      p.styles = plus ? p.styles.map((s) => (s === have ? `${k}+` : s)) : [...p.styles, k];
      got = plus ? `${k}+` : k;
    }
  }
  db.exec('UPDATE player SET sprog = ?, styles = ? WHERE id = ?', [JSON.stringify(b), JSON.stringify(p.styles), p.id]);
  return got;
}
const tell = (db: Db, short: string, got: string) => {
  const k = got.replace(/\+$/, ''), d = STYLES[k]!, name = styleEs(k);
  addNews(db, 'progreso', got.endsWith('+') ? `${short} domina «${name}»` : `${short} aprende «${name}»`, got.endsWith('+') ? 'Ya lo hacía bien; ahora es de los mejores en eso.' : `Lo ha conseguido a base de ${d.how}.`);
};
/** Tras un partido, lo que ha hecho cuenta para los estilos que le van. */
export function styleMatch(db: Db, p: P, a: Attrs, pos: Pos, st: Record<Stat, number>, season: number) {
  const gain: Record<string, number> = {};
  for (const k in STYLES) {
    const d = STYLES[k]!;
    if (!d.lines.includes(POS_LINE[pos])) continue;
    const v = st[d.stat] / d.per;
    if (v > 0.25) gain[k] = Math.min(2.2, v) * 0.017;
  }
  if (!Object.keys(gain).length) return;
  const got = advance(db, p, gain, a, pos, season);
  if (got) tell(db, p.short, got);
}
/** El plan individual también empuja los estilos de ese grupo. */
export function styleTrain(db: Db, p: P, a: Attrs, pos: Pos, train: string, mul: number, season: number) {
  const gain: Record<string, number> = {};
  for (const k in STYLES) if (STYLES[k]!.train === train && canLearn(a, pos, p.ovr, k, !!hasStyle(p.styles, k))) gain[k] = 0.013 * mul;
  if (!Object.keys(gain).length) return;
  const got = advance(db, p, gain, a, pos, season);
  if (got) tell(db, p.short, got);
}
/** Lo que está cerca de aprender, para la ficha. */
export function learning(book: StyleBook, styles: string[], a: Attrs, pos: Pos, ovr: number): { k: string; name: string; how: string; p: number; plus: boolean }[] {
  return Object.keys(STYLES).filter((k) => { const h = hasStyle(styles, k); return !h?.endsWith('+') && canLearn(a, pos, ovr, k, !!h); })
    .map((k) => ({ k, name: styleEs(k), how: STYLES[k]!.how, p: Math.min(0.99, book.p[k] ?? 0), plus: !!hasStyle(styles, k) }))
    .sort((x, y) => y.p - x.p || Number(x.plus) - Number(y.plus)).slice(0, 4);
}
/** Los de la IA, una vez al año: algunos de los que van para arriba ganan un estilo de los suyos. */
export function aiLearns(rnd: () => number, a: Attrs, pos: Pos, ovr: number, styles: string[]): string[] | null {
  if (styles.length >= 6 || rnd() > 0.09) return null;
  const can = Object.keys(STYLES).filter((k) => !hasStyle(styles, k) && canLearn(a, pos, ovr, k));
  return can.length ? [...styles, can[Math.floor(rnd() * can.length)]!] : null;
}
