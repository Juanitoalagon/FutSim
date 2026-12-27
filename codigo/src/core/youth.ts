/** Cantera: torneos de fútbol 7 entre canteras y chavales de fuera que se pueden fichar. */
import { type Pos } from './attributes';
import { type GenPlayer, genPlayer } from './generate';
import { addNews } from './news';
import { Rng, mixSeed } from './rng';
import { type Db, getSetting, setSetting, transaction } from './schema';
import { type Prospect, clubNat, facility } from './career';
import { book } from './finance';
import type { Universe } from './season';
import { shortName } from './world';
import { roleRating, rolesFor } from './tactics';
import { COUNTRY_ES } from './names';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const uni = (db: Db) => db.rows<Universe>('SELECT * FROM universe LIMIT 1')[0]!;
const posOf = (p: { positions: string }) => p.positions.split(',')[0] as Pos;
export const YOUTH_POS: Pos[] = ['GK', 'LB', 'CB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'];

/** Un juvenil inventado de la edad y el puesto que toque. */
export function youngster(db: Db, rng: Rng, pos: Pos, season: number, level: number, ac: number, used: Set<string>, nat?: string): GenPlayer {
  const age = rng.int(15, 17);
  const g = genPlayer(rng, pos, clamp(level * 0.42 + 21 + ac * 0.9 + (age - 15) * 2.4 + rng.next() * 6, 42, 66), age, season, used, nat);
  g.pot = Math.round(clamp(level * 0.5 + 27 + ac * 1.2 + (rng.next() ** 2.2) * (20 + ac), g.ovr + 6, 94));
  return g;
}
export function addProspect(db: Db, g: GenPlayer, season: number): number {
  db.exec('INSERT INTO prospect (name, short, birth_year, positions, ovr, pot, data, season) VALUES (?,?,?,?,?,?,?,?)', [g.name, shortName(g.name), g.birth_year, g.positions.join(','), g.ovr, g.pot, JSON.stringify(g), season]);
  return Number(db.rows<{ id: number }>('SELECT MAX(id) AS id FROM prospect')[0]!.id);
}
/** Que haya al menos uno de cada puesto (al empezar cada temporada). */
export function fillAcademy(db: Db, season: number, rng: Rng): string[] {
  const u = uni(db), me = u.user_club_id!;
  const have = new Set(db.rows<Prospect>('SELECT * FROM prospect').map(posOf));
  const level = db.rows<{ level: number }>('SELECT level FROM club WHERE id = ?', [me])[0]!.level, used = new Set(db.rows<{ name: string }>('SELECT name FROM player').map((r) => r.name));
  const names: string[] = [];
  for (const pos of YOUTH_POS) {
    if (have.has(pos)) continue;
    const g = youngster(db, rng, pos, season, level, facility(db, 'academy'), used, rng.chance(0.85) ? clubNat(db, me) : undefined);
    addProspect(db, g, season);
    names.push(g.name);
  }
  return names;
}

/* ---------------- torneos ---------------- */
const CUP7 = ['Torneo de la Vendimia', 'Memorial del Barrio', 'Copa Primavera', 'Torneo de Reyes', 'Trofeo de la Huerta', 'Copa de los Pueblos', 'Torneo del Pilar', 'Trofeo San Jorge', 'Copa Ribera', 'Torneo de las Fiestas'];
export interface F7Player { id: number; short: string; pos: Pos; g: number; a: number; r: number; up: number; mp: number }
export interface F7Cup {
  name: string; place: string; champion: string; mvp: string | null; won: boolean;
  group: { n: string; me: boolean; pts: number; gf: number; gc: number }[];
  games: { round: string; vs: string; gf: number; gc: number; pens?: boolean; scorers: string[] }[];
  squad: F7Player[];
}
export const F7_EVERY = 5;
const weekOf = (day: number) => Math.floor(day / 7);
/** Cuándo es el siguiente torneo: cada cinco semanas, de agosto a mayo. */
export const nextF7 = (day: number): number | null => { for (let w = weekOf(day) + 1; w * 7 <= 315; w++) if (w % F7_EVERY === 3 && w > 4) return w * 7; return null; };
const CALL = 10;
/** Convocatoria: la que hayas elegido y, si falta gente, los que menos han jugado de cada zona. */
export function f7Call(db: Db, all = db.rows<Prospect & { f7: string | null }>('SELECT * FROM prospect')): { ids: number[]; auto: boolean } {
  let mine: number[] | null = null;
  try { mine = JSON.parse(getSetting(db, 'f7call') ?? 'null') as number[] | null; } catch { /* automática */ }
  const here = new Set(all.map((p) => p.id));
  const out = (mine ?? []).filter((id) => here.has(id)).slice(0, CALL);
  const auto = !mine;
  const played = (p: { f7: string | null }) => (p.f7 ? (JSON.parse(p.f7) as { mp: number }).mp : 0);
  const zone = (p: Prospect) => (posOf(p) === 'GK' ? 0 : ['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(posOf(p)) ? 1 : ['CDM', 'CM', 'CAM', 'LM', 'RM'].includes(posOf(p)) ? 2 : 3);
  const want = [1, 3, 3, 3];
  const rest = all.filter((p) => !out.includes(p.id)).sort((a, b) => played(a) - played(b) || b.pot - a.pot || a.id - b.id);
  for (let z = 0; z < 4; z++) for (const p of rest) {
    if (out.length >= CALL || all.filter((q) => out.includes(q.id) && zone(q) === z).length >= want[z]!) break;
    if (zone(p) === z && !out.includes(p.id)) out.push(p.id);
  }
  for (const p of rest) if (out.length < CALL && !out.includes(p.id)) out.push(p.id);
  return { ids: out, auto };
}
export function setF7Call(db: Db, ids: number[] | null) {
  setSetting(db, 'f7call', ids ? JSON.stringify(ids.slice(0, CALL)) : 'null');
}
const goals = (rng: Rng, l: number) => { let k = 0, p = Math.exp(-l), s = p; const x = rng.next(); while (x > s && k < 12) { k++; p *= l / k; s += p; } return k; };
/** Un fin de semana de torneo: grupo de cuatro, semifinal y final. Quien juega mejora; quien destaca, más. */
export function playF7(db: Db, day: number): F7Cup | null {
  const u = uni(db);
  if (!u.user_club_id) return null;
  const all = db.rows<Prospect & { f7: string | null }>('SELECT * FROM prospect');
  if (all.length < 7) return null;
  const rng = new Rng(mixSeed(u.seed, u.season * 1300 + day));
  const call = f7Call(db, all).ids.map((id) => all.find((p) => p.id === id)!);
  const me = db.rows<{ short: string; level: number; comp_id: number }>('SELECT short, level, comp_id FROM club WHERE id = ?', [u.user_club_id])[0]!;
  const others = rng.shuffle(db.rows<{ name: string; level: number }>('SELECT name, level FROM club WHERE id != ? AND comp_id IN (1, 2) ORDER BY id', [u.user_club_id])).slice(0, 7);
  // fuerza de cada cantera: las de los grandes suelen ser mejores, pero no siempre
  const base = [...call].sort((a, b) => b.ovr - a.ovr).slice(0, 7).reduce((s, p) => s + p.ovr, 0) / 7;
  const str = others.map((c) => 30 + c.level * 0.42 + rng.next() * 11);
  const sq: F7Player[] = call.map((p) => ({ id: p.id, short: p.short, pos: posOf(p), g: 0, a: 0, r: 0, up: 0, mp: 0 }));
  const games: F7Cup['games'] = [];
  const mine = (round: string, vs: string, s: number, ko: boolean) => {
    // de cada partido salen siete titulares; los demás entran un rato
    const d = (base - s) / 9;
    let gf = goals(rng, clamp(2.4 * Math.exp(d), 0.4, 8)), gc = goals(rng, clamp(2.4 * Math.exp(-d), 0.4, 8));
    const scorers: string[] = [];
    const w = (p: F7Player) => ({ GK: 0.02, CB: 0.5, LB: 0.6, RB: 0.6, CDM: 0.8, CM: 1.3, CAM: 2.2, LM: 2, RM: 2, LW: 2.6, RW: 2.6, ST: 3.6 } as Record<string, number>)[p.pos] ?? 1;
    const pick = (f: (p: F7Player) => number) => { let x = rng.next() * sq.reduce((t, p) => t + f(p), 0); for (const p of sq) { x -= f(p); if (x <= 0) return p; } return sq[0]!; };
    const add = new Map<F7Player, number>();
    for (let i = 0; i < gf; i++) { const p = pick((q) => w(q) * Math.exp((all.find((z) => z.id === q.id)!.ovr - base) * 0.09)); p.g++; scorers.push(p.short); add.set(p, (add.get(p) ?? 0) + 0.8); if (rng.chance(0.65)) { const a = pick((q) => (q === p ? 0 : w(q) + 0.8)); a.a++; add.set(a, (add.get(a) ?? 0) + 0.45); } }
    for (const p of sq) { p.mp++; p.r += clamp(6.3 + (gf - gc) * 0.13 + (add.get(p) ?? 0) + (rng.next() - 0.5) * 1.1 + (['GK', 'CB', 'LB', 'RB'].includes(p.pos) ? (gc === 0 ? 0.6 : -gc * 0.06) : 0), 4, 10); }
    let win = gf > gc, pens = false;
    if (ko && gf === gc) { pens = true; win = rng.chance(0.5 + clamp(d, -1, 1) * 0.1); }
    games.push({ round, vs, gf, gc, ...(pens ? { pens } : {}), scorers });
    if (!win && gf > gc) gc = gf;
    void gf;
    return { win, gf: games[games.length - 1]!.gf, gc: games[games.length - 1]!.gc };
  };
  const G = [{ n: me.short, me: true, pts: 0, gf: 0, gc: 0, s: base }, ...others.slice(0, 3).map((c, i) => ({ n: c.name, me: false, pts: 0, gf: 0, gc: 0, s: str[i]! }))];
  const put = (a: (typeof G)[number], b: (typeof G)[number], x: number, y: number) => { a.gf += x; a.gc += y; b.gf += y; b.gc += x; a.pts += x > y ? 3 : x === y ? 1 : 0; b.pts += y > x ? 3 : x === y ? 1 : 0; };
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    if (i === 0) { const r = mine(`Grupo, partido ${j}`, G[j]!.n, G[j]!.s, false); put(G[0]!, G[j]!, r.gf, r.gc); } else { const d = (G[i]!.s - G[j]!.s) / 9; put(G[i]!, G[j]!, goals(rng, clamp(2.2 * Math.exp(d), 0.4, 8)), goals(rng, clamp(2.2 * Math.exp(-d), 0.4, 8))); }
  }
  G.sort((a, b) => b.pts - a.pts || b.gf - b.gc - a.gf + a.gc || b.gf - a.gf);
  const at = G.findIndex((g) => g.me), side = others.slice(3).map((c, i) => ({ n: c.name, s: str[i + 3]! })).sort((a, b) => b.s + rng.next() * 8 - a.s - rng.next() * 8);
  let place = at === 2 ? 'Tercero de grupo' : 'Último de grupo', won = false, champion = side[0]!.n;
  if (at < 2) {
    const semi = mine('Semifinal', side[at === 0 ? 1 : 0]!.n, side[at === 0 ? 1 : 0]!.s, true);
    if (semi.win) {
      const rv = side[at === 0 ? 0 : 1]!, fin = mine('Final', rv.n, rv.s, true);
      won = fin.win;
      place = won ? 'Campeones' : 'Subcampeones';
      champion = won ? me.short : rv.n;
    } else place = 'Semifinalistas';
  }
  const ac = facility(db, 'academy');
  for (const p of sq) {
    p.r = Math.round((p.r / p.mp) * 10) / 10;
    const q = all.find((z) => z.id === p.id)!, gap = Math.max(0, q.pot - q.ovr);
    p.up = Math.round((0.05 + clamp(p.r - 5.6, 0, 3) * 0.08 + p.mp * 0.015) * clamp(gap / 14, 0.15, 1.4) * (0.85 + ac * 0.06) * 100) / 100;
    const old = q.f7 ? (JSON.parse(q.f7) as { mp: number; g: number; a: number; r: number }) : { mp: 0, g: 0, a: 0, r: 0 };
    db.exec('UPDATE prospect SET ovr = MIN(pot, ovr + ?), f7 = ? WHERE id = ?', [p.up, JSON.stringify({ mp: old.mp + p.mp, g: old.g + p.g, a: old.a + p.a, r: Math.round(((old.r * old.mp + p.r * p.mp) / (old.mp + p.mp)) * 100) / 100 }), p.id]);
  }
  sq.sort((a, b) => b.r - a.r);
  const cup: F7Cup = { name: rng.pick(CUP7), place, champion, won, mvp: won || (sq[0]?.r ?? 0) > 8.2 ? sq[0]!.short : null, group: G.map(({ s: _s, ...g }) => g), games, squad: sq };
  db.exec('INSERT INTO f7 (season, day, data) VALUES (?,?,?)', [u.season, day, JSON.stringify(cup)]);
  db.exec('DELETE FROM f7 WHERE id NOT IN (SELECT id FROM f7 ORDER BY id DESC LIMIT 20)');
  const star = sq[0]!;
  addNews(db, 'cantera', won ? `¡La cantera gana el ${cup.name}!` : `Fútbol 7: ${place.toLowerCase()} en el ${cup.name}`, `${star.short}, el mejor de los nuestros (${star.g} gol${star.g === 1 ? '' : 'es'}, nota ${star.r.toFixed(1).replace('.', ',')}). Lo tienes en Club › Cantera.`);
  if (won) setSetting(db, 'f7won', String(Number(getSetting(db, 'f7won') ?? '0') + 1));
  return cup;
}

/* ---------------- fichar para la cantera ---------------- */
export interface YouthTarget { id: number; name: string; short: string; pos: Pos; positions: Pos[]; age: number; ovr: number; lo: number; hi: number; fee: number; from: string; nat: string; face: number; height: number; foot: string }
interface Kept { g: GenPlayer; fee: number; from: string }
/** Lista de los ojeadores: cambia cada cuatro semanas. Con mejores ojeadores hay más donde elegir y se ve mejor el potencial. */
export function youthMarket(db: Db): YouthTarget[] {
  const u = uni(db), me = u.user_club_id!, sc = facility(db, 'scouting'), month = u.season * 20 + Math.floor(u.day / 28), want = getSetting(db, 'youthpos') ?? '';
  const key = `${month}|${want}|${sc}`;
  let list: Kept[] = [];
  let old: { k: string; l: Kept[] } | null = null;
  try { old = JSON.parse(getSetting(db, 'youthlist') ?? 'null') as { k: string; l: Kept[] } | null; } catch { /* se hace otra vez */ }
  if (old && old.k === key) list = old.l;
  else {
    const rng = new Rng(mixSeed(u.seed, month * 31 + want.length * 7 + (want.charCodeAt(0) || 0) + (want.charCodeAt(1) || 0) * 3 + sc));
    const level = db.rows<{ level: number }>('SELECT level FROM club WHERE id = ?', [me])[0]!.level;
    const used = new Set(db.rows<{ name: string }>('SELECT name FROM player UNION SELECT name FROM prospect').map((r) => r.name));
    const clubs = db.rows<{ name: string }>('SELECT name FROM club WHERE id != ? AND level <= ? ORDER BY id', [me, level + 4]).map((c) => c.name);
    for (let i = 0; i < 5 + sc; i++) {
      const pos = want ? (want as Pos) : rng.pick(YOUTH_POS);
      const g = youngster(db, rng, pos, u.season, level + 2, sc * 0.6 + 1.5, used, rng.chance(0.55) ? clubNat(db, me) : undefined);
      const fee = Math.round((60e3 * Math.exp((g.pot - 66) * 0.145 + (g.ovr - 52) * 0.07) * (0.8 + rng.next() * 0.5)) / 1e4) * 1e4;
      list.push({ g, fee: clamp(fee, 3e4, 12e6), from: clubs.length ? rng.pick(clubs) : 'un equipo de barrio' });
    }
    setSetting(db, 'youthlist', JSON.stringify({ k: key, l: list }));
  }
  return list.map((k, i) => seen(u, sc, k, i));
}
/** Lo que se sabe de él: cuanto mejores los ojeadores, más estrecha la horquilla de su potencial. */
function seen(u: Universe, sc: number, { g, fee, from }: Kept, i: number): YouthTarget {
  const w = Math.max(3, 9 - sc * 1.1), sh = (((g.face * 2654435761) >>> 0) / 2 ** 32 - 0.5) * w * 0.8;
  return { id: i, name: g.name, short: shortName(g.name), pos: g.positions[0]!, positions: g.positions, age: u.season - g.birth_year, ovr: g.ovr, lo: Math.max(g.ovr, Math.round(g.pot + sh - w / 1.8)), hi: Math.min(95, Math.round(g.pot + sh + w / 1.8)), fee, from, nat: g.nationality, face: g.face, height: Math.round(g.height), foot: g.foot };
}
export const ACADEMY_MAX = 22;
export function signYouth(db: Db, name: string): { ok: boolean; msg: string } {
  const u = uni(db), me = u.user_club_id!;
  const old = JSON.parse(getSetting(db, 'youthlist') ?? 'null') as { k: string; l: Kept[] } | null, tl = trips(db);
  const it = old?.l.find((x) => x.g.name === name) ?? tl.flatMap((x) => x.list ?? []).find((x) => x.g.name === name);
  if (!it) return { ok: false, msg: 'Ese chaval ya no está disponible.' };
  const c = db.rows<{ budget: number }>('SELECT budget FROM club WHERE id = ?', [me])[0]!;
  if (it.fee > c.budget) return { ok: false, msg: 'No te llega el dinero.' };
  if (Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM prospect')[0]!.n) >= ACADEMY_MAX) return { ok: false, msg: `La cantera está llena (${ACADEMY_MAX}). Sube o deja marchar a alguno.` };
  transaction(db, () => {
    addProspect(db, it.g, u.season);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [it.fee, me]);
    book(db, 'cantera', -it.fee, shortName(it.g.name));
    if (old?.l.includes(it)) { old.l = old.l.filter((x) => x !== it); setSetting(db, 'youthlist', JSON.stringify(old)); }
    else { for (const x of tl) if (x.list) x.list = x.list.filter((y) => y !== it); saveTrips(db, tl.filter((x) => !x.list || x.list.length)); }
    addNews(db, 'cantera', `${it.g.name} llega a la cantera`, `${u.season - it.g.birth_year} años, del ${it.from}.`);
  });
  return { ok: true, msg: `${shortName(it.g.name)} ya es de tu cantera.` };
}

/* ---------------- ojeadores de viaje ---------------- */
export interface Region { k: string; name: string; what: string; nats: string[]; weeks: number; cost: number; up: number }
/** Dónde se puede mirar: lo lejano tarda más y cuesta más; a cambio hay más donde elegir. */
export const REGIONS: Region[] = [
  { k: 'casa', name: 'Tu país', what: 'Cerca y barato. No ocupan plaza de extranjero.', nats: [], weeks: 3, cost: 1, up: 0 },
  { k: 'iberia', name: 'Portugal', what: 'Buenas escuelas y jugadores muy hechos.', nats: ['PT'], weeks: 3, cost: 1.4, up: 0.6 },
  { k: 'francia', name: 'Francia y Bélgica', what: 'De lo mejor del mundo, y los clubes lo saben: salen caros.', nats: ['FR', 'FR', 'BE'], weeks: 4, cost: 2.4, up: 1.6 },
  { k: 'centro', name: 'Alemania y Países Bajos', what: 'Bien formados y con buen pie.', nats: ['DE', 'NL', 'NL', 'AT', 'CH'], weeks: 4, cost: 2, up: 1 },
  { k: 'italia', name: 'Italia', what: 'Escuela de porteros y defensas.', nats: ['IT'], weeks: 4, cost: 1.8, up: 0.8 },
  { k: 'islas', name: 'Islas Británicas', what: 'Ritmo y juego aéreo.', nats: ['GB', 'GB', 'IE'], weeks: 4, cost: 2.4, up: 1.1 },
  { k: 'norte', name: 'Países nórdicos', what: 'Poco vistos y a buen precio.', nats: ['DK', 'SE', 'NO', 'FI', 'IS'], weeks: 4, cost: 1.6, up: 0.6 },
  { k: 'este', name: 'Europa del Este y Balcanes', what: 'Técnicos y con carácter, baratos.', nats: ['HR', 'RS', 'PL', 'CZ', 'UA', 'RO', 'SI', 'BA', 'HU'], weeks: 5, cost: 1.5, up: 0.7 },
  { k: 'brasil', name: 'Brasil', what: 'Regate y descaro por todas partes. Ocupan plaza de extracomunitario.', nats: ['BR'], weeks: 6, cost: 3, up: 2.2 },
  { k: 'plata', name: 'Argentina y Uruguay', what: 'Competitivos desde niños. Extracomunitarios.', nats: ['AR', 'AR', 'UY'], weeks: 6, cost: 2.7, up: 1.8 },
  { k: 'andes', name: 'Colombia, Ecuador y Venezuela', what: 'Potencia y velocidad, menos vistos.', nats: ['CO', 'EC', 'VE', 'PY'], weeks: 6, cost: 2, up: 1.2 },
  { k: 'africaO', name: 'África occidental', what: 'Mucho talento sin descubrir. El que más arriba puede llegar, y el más difícil de medir.', nats: ['SN', 'CI', 'ML', 'GN', 'NG', 'GH', 'CM'], weeks: 7, cost: 1.9, up: 2 },
  { k: 'magreb', name: 'Marruecos y Argelia', what: 'Cerca y con muy buena técnica.', nats: ['MA', 'MA', 'DZ'], weeks: 4, cost: 1.5, up: 1.1 },
  { k: 'asia', name: 'Japón y Corea', what: 'Disciplinados y con los dos pies. Un mercado poco visto.', nats: ['JP', 'JP', 'KR'], weeks: 7, cost: 2.4, up: 0.9 },
  { k: 'mexico', name: 'México', what: 'Fichajes con experiencia pronto.', nats: ['MX'], weeks: 6, cost: 2, up: 0.8 },
];
export interface Trip { id: number; region: string; pos: string; role: string; from: number; at: number; cost: number; list?: Kept[]; seen?: boolean }
const today = (u: Universe) => u.season * 400 + u.day;
const trips = (db: Db): Trip[] => { try { return JSON.parse(getSetting(db, 'trips') ?? '[]') as Trip[]; } catch { return []; } };
const saveTrips = (db: Db, l: Trip[]) => setSetting(db, 'trips', JSON.stringify(l));
/** Cuántos pueden estar fuera a la vez. */
export const scoutsOf = (db: Db) => { const n = facility(db, 'scouting'); return n >= 5 ? 3 : n >= 2 ? 2 : 1; };
export function tripCost(db: Db, r: Region): number {
  const c = db.rows<{ wage_budget: number }>('SELECT wage_budget FROM club WHERE id = ?', [uni(db).user_club_id])[0]!;
  return Math.round(clamp(c.wage_budget * 0.0012, 8e3, 1.2e5) * r.cost / 1e3) * 1e3;
}
export const tripWeeks = (db: Db, r: Region) => Math.max(2, r.weeks - (facility(db, 'scouting') >= 4 ? 1 : 0));
export function sendScout(db: Db, region: string, pos: string, role: string): { ok: boolean; msg: string } {
  const r = REGIONS.find((x) => x.k === region), u = uni(db), l = trips(db);
  if (!r) return { ok: false, msg: 'Elige una región.' };
  if (l.filter((t) => !t.list).length >= scoutsOf(db)) return { ok: false, msg: 'Todos tus ojeadores están de viaje. Mejora «Ojeadores» para mandar a más.' };
  const cost = tripCost(db, r), c = db.rows<{ budget: number }>('SELECT budget FROM club WHERE id = ?', [u.user_club_id])[0]!;
  if (cost > c.budget) return { ok: false, msg: 'No te llega el dinero para el viaje.' };
  transaction(db, () => {
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [cost, u.user_club_id]);
    book(db, 'cantera', -cost, `Viaje: ${r.name}`);
    saveTrips(db, [...l, { id: Math.max(0, ...l.map((t) => t.id)) + 1, region, pos, role, from: today(u), at: today(u) + tripWeeks(db, r) * 7, cost }]);
  });
  return { ok: true, msg: `Sale para ${r.name}. Vuelve en ${tripWeeks(db, r)} semanas.` };
}
/** Una vez por semana: el que vuelve trae su informe; los informes viejos caducan a los dos meses. */
export function weekScouts(db: Db, u: Universe, day: number) {
  const l = trips(db); if (!l.length) return;
  const now = u.season * 400 + day, sc = facility(db, 'scouting');
  let ch = false;
  for (const t of l) if (!t.list && now >= t.at) {
    const r = REGIONS.find((x) => x.k === t.region) ?? REGIONS[0]!, rng = new Rng(mixSeed(u.seed, t.at * 13 + t.id * 7919 + t.region.length));
    const level = db.rows<{ level: number }>('SELECT level FROM club WHERE id = ?', [u.user_club_id])[0]!.level, home = clubNat(db, u.user_club_id!);
    const used = new Set(db.rows<{ name: string }>('SELECT name FROM player UNION SELECT name FROM prospect').map((x) => x.name));
    const role = t.role && t.pos && rolesFor(t.pos as Pos).some((x) => x.key === t.role) ? t.role : '';
    const gs: GenPlayer[] = [];
    // se ve a muchos y se queda con los que cumplen: por eso compensa mandar a alguien a por algo concreto
    for (let i = 0; i < (t.pos ? 11 + sc * 2 : 9 + sc * 2); i++) gs.push(youngster(db, rng, t.pos ? (t.pos as Pos) : rng.pick(YOUTH_POS), u.season, level + 2, sc * 0.6 + 1.2 + r.up, used, r.nats.length ? rng.pick(r.nats) : home));
    const fit = (g: GenPlayer) => { if (!role) return 0; const all = rolesFor(t.pos as Pos).map((x) => ({ k: x.key, v: roleRating(g.attrs, g.positions, t.pos as Pos, x.key, g.foot, g.weak_foot) })), top = Math.max(...all.map((x) => x.v)); return (all.find((x) => x.k === role)!.v - top) * 1.4; };
    const pick = gs.map((g) => ({ g, s: g.pot * 0.8 + g.ovr * 0.25 + fit(g) + rng.next() * 5 })).sort((a, b) => b.s - a.s).slice(0, 3 + Math.ceil(sc / 2));
    t.list = pick.map(({ g }) => ({ g, fee: clamp(Math.round((52e3 * Math.exp((g.pot - 66) * 0.135 + (g.ovr - 52) * 0.07) * (0.6 + r.cost * 0.16) * (0.8 + rng.next() * 0.45)) / 1e4) * 1e4, 2e4, 10e6), from: COUNTRY_ES[g.nationality] ?? r.name }));
    addNews(db, 'cantera', `Informe del ojeador: ${r.name}`, `Ha visto a ${t.list.length} chavales${t.pos ? ` de ${POS_NAME[t.pos as Pos].toLowerCase()}` : ''} que merecen la pena. Los tienes en Club › Cantera › Ojeadores.`);
    ch = true;
  }
  const keep = l.filter((t) => !t.list || now - t.at < 56);
  if (ch || keep.length !== l.length) saveTrips(db, keep);
}
const POS_NAME: Record<string, string> = { GK: 'Portero', LB: 'Lateral izquierdo', RB: 'Lateral derecho', CB: 'Central', CDM: 'Mediocentro defensivo', CM: 'Mediocentro', CAM: 'Mediapunta', LW: 'Extremo izquierdo', RW: 'Extremo derecho', ST: 'Delantero' };
export function scoutView(db: Db) {
  const u = uni(db), sc = facility(db, 'scouting'), l = trips(db), now = today(u);
  return {
    max: scoutsOf(db), level: sc,
    regions: REGIONS.map((r) => ({ k: r.k, name: r.name, what: r.what, weeks: tripWeeks(db, r), cost: tripCost(db, r) })),
    out: l.filter((t) => !t.list).map((t) => ({ id: t.id, name: REGIONS.find((r) => r.k === t.region)?.name ?? '', pos: t.pos, role: t.role, days: Math.max(1, t.at - now), p: clamp((now - t.from) / Math.max(1, t.at - t.from), 0, 1) })),
    done: l.filter((t) => t.list).reverse().map((t) => ({ id: t.id, name: REGIONS.find((r) => r.k === t.region)?.name ?? '', pos: t.pos, role: t.role, left: Math.max(0, 56 - (now - t.at)), list: t.list!.map((k, i) => seen(u, sc + 1, k, i)) })),
  };
}
