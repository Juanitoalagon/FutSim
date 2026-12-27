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
  'One Club Player': 'De un solo club', 'Career One Club Player': 'De un solo club', '1v1 Close Down': 'Achica bien',
};
export const styleEs = (st: string) => {
  const plus = st.endsWith('+');
  const b = st.replace(/\+$/, '');
  return (STYLE_ES[b] ?? b) + (plus ? '+' : '');
};
/* ---------------- lo que hace cada rasgo en el partido ---------------- */
/**
 * Bonificaciones de los rasgos (casi todas en puntos de atributo). Con «+» valen un 70 % más.
 * `pressed`: al pasar o irse con uno encima · `finesse`/`power`/`close`: tiro con rosca, de lejos y de cerca · `accel`: arrancada ·
 * `block`: tapar tiros · `save`: paradas · `gkpass`: saque del portero · `far`: saque de banda largo · `injury`: riesgo de lesión.
 */
export interface StyleBonus {
  aerial: number; header: number; cross: number; shot: number; pass: number; dribble: number; tackle: number; claim: number; setpiece: number; stamina: number;
  long: number; pressed: number; finesse: number; power: number; close: number; accel: number; pace: number; block: number; save: number; gkpass: number; far: number; injury: number; cut: number; volley: number;
}
const FX: Record<string, { fx: Partial<StyleBonus>; what: string }> = {
  'aerial fortress': { fx: { aerial: 5 }, what: 'Gana más balones por alto.' },
  'power header': { fx: { header: 6, aerial: 2 }, what: 'Remata de cabeza más fuerte.' },
  'precision header': { fx: { header: 6 }, what: 'Mete más goles de cabeza.' },
  'whipped pass': { fx: { cross: 6 }, what: 'Mejores centros.' },
  'dead ball': { fx: { setpiece: 8 }, what: 'Mejores faltas y córners.' },
  'long ball pass': { fx: { long: 6 }, what: 'Más preciso en los pases largos.' },
  'incisive pass': { fx: { pass: 4 }, what: 'Mejores pases al hueco y de gol.' },
  'pinged pass': { fx: { pass: 3, long: 2 }, what: 'Pases tensos: fallan menos.' },
  'tiki taka': { fx: { pass: 3, pressed: 2 }, what: 'Toca al primer toque sin perderla.' },
  inventive: { fx: { pass: 2, cross: 2, long: 2 }, what: 'Se inventa pases y centros que otros no ven.' },
  'finesse shot': { fx: { finesse: 8, shot: 1 }, what: 'Tiros con rosca mucho más peligrosos.' },
  'power shot': { fx: { power: 8, shot: 1 }, what: 'Más peligro desde fuera del área.' },
  'chip shot': { fx: { close: 4 }, what: 'Define mejor solo ante el portero.' },
  'low driven shot': { fx: { close: 5 }, what: 'Remata raso y ajustado: más gol de cerca.' },
  acrobatic: { fx: { volley: 9, header: 2 }, what: 'Voleas y remates difíciles.' },
  gamechanger: { fx: { shot: 3, dribble: 2 }, what: 'Decide partidos: mejor en el tiro y al irse.' },
  technical: { fx: { dribble: 4 }, what: 'Se va de más rivales.' },
  rapid: { fx: { pace: 5, dribble: 1 }, what: 'Corre casi igual con el balón que sin él.' },
  flair: { fx: { dribble: 2 }, what: 'Más recursos para regatear.' },
  trickster: { fx: { dribble: 3 }, what: 'Regates que descolocan.' },
  'press proven': { fx: { pressed: 8, dribble: 2 }, what: 'No la pierde aunque le aprieten.' },
  'first touch': { fx: { dribble: 2, pressed: 3 }, what: 'Controla y sale a la primera.' },
  enforcer: { fx: { dribble: 3, aerial: 1 }, what: 'Protege el balón con el cuerpo.' },
  'quick step': { fx: { accel: 9 }, what: 'Arranca antes: gana los primeros metros.' },
  relentless: { fx: { stamina: 8 }, what: 'Se cansa menos.' },
  'long throw': { fx: { far: 14 }, what: 'Saca de banda al área.' },
  intercept: { fx: { cut: 7, tackle: 1 }, what: 'Corta más pases.' },
  block: { fx: { block: 0.3, tackle: 1 }, what: 'Tapa más tiros y centros.' },
  jockey: { fx: { tackle: 3 }, what: 'Cuesta más irse de él.' },
  'slide tackle': { fx: { tackle: 3 }, what: 'Gana más entradas.' },
  anticipate: { fx: { tackle: 4 }, what: 'Llega antes al corte: roba más.' },
  bruiser: { fx: { tackle: 3, aerial: 1 }, what: 'Gana los choques.' },
  'cross claimer': { fx: { claim: 10 }, what: 'Sale a por los centros y se los queda.' },
  'far reach': { fx: { save: 3, claim: 3 }, what: 'Llega a balones más esquinados.' },
  deflector: { fx: { save: 3 }, what: 'Desvía más tiros.' },
  'quick reflexes': { fx: { save: 3 }, what: 'Para más de cerca.' },
  footwork: { fx: { save: 2, gkpass: 4 }, what: 'Seguro con los pies y al colocarse.' },
  'far throw': { fx: { gkpass: 10 }, what: 'Lanza el contraataque con el saque.' },
  'rush out': { fx: { claim: 3, save: 1 }, what: 'Sale rápido a achicar.' },
  '1v1 close down': { fx: { claim: 2, save: 2 }, what: 'Achica bien en el mano a mano.' },
  'injury prone': { fx: { injury: 0.6 }, what: 'Se lesiona más: conviene darle descanso.' },
  'career injury prone': { fx: { injury: 0.6 }, what: 'Se lesiona más: conviene darle descanso.' },
  'one club player': { fx: {}, what: 'Fiel a su club: renueva por menos y cuesta más que se vaya.' },
  'career one club player': { fx: {}, what: 'Fiel a su club: renueva por menos y cuesta más que se vaya.' },
};
const bare = (s: string) => s.replace(/\+$/, '').trim().toLowerCase();
/** Lo que hace el rasgo, en una frase. */
export const styleWhat = (st: string) => FX[bare(st)]?.what ?? '';
export const isLoyal = (styles: string[] | undefined) => !!styles?.some((s) => /one club player/i.test(s));
export function styleBonus(styles: string[] | undefined): StyleBonus {
  const b: StyleBonus = {
    aerial: 0, header: 0, cross: 0, shot: 0, pass: 0, dribble: 0, tackle: 0, claim: 0, setpiece: 0, stamina: 0,
    long: 0, pressed: 0, finesse: 0, power: 0, close: 0, accel: 0, pace: 0, block: 0, save: 0, gkpass: 0, far: 0, injury: 0, cut: 0, volley: 0,
  };
  for (const raw of styles ?? []) {
    const d = FX[bare(raw)];
    if (!d) continue;
    for (const k in d.fx) b[k as keyof StyleBonus] += d.fx[k as keyof StyleBonus]! * (raw.endsWith('+') ? 1.7 : 1);
  }
  return b;
}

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
