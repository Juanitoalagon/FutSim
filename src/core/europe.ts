/**
 * Competiciones europeas: Champions, Europa League y Conference. Fase de liga de 36 equipos (8 jornadas, 6 en la
 * Conference), play-off del 9.º al 24.º y eliminatorias a ida y vuelta hasta la final. Tus partidos se juegan con el
 * motor; los demás, en modo rápido.
 */
import { EURO_CLUBS } from './euroclubs';
import { genSquad, marketWage } from './generate';
import { nationCode, norm } from './importer';
import { addNews } from './news';
import { Rng, mixSeed } from './rng';
import { type Db, getSetting, setSetting } from './schema';
import { type FixtureRow, standings, winnerOf } from './season';
import { ensureCoaches } from './coach';
import { assignShirts, insertPlayer, wageBudgetFor } from './world';
import { euroSpots, getWorld } from './worldcfg';
import { book } from './finance';

export const EURO_IDS = [10, 11, 12] as const;
export type EuroId = (typeof EURO_IDS)[number];
export const isEuro = (comp: number) => comp >= 10 && comp <= 12;
const TEAMS = 36;

interface EuroDef { id: EuroId; code: string; name: string; short: string; rounds: number; days: number[]; final: number; where: string; start: number; win: number; stage: number[] }
/** Días (0 = 1 de agosto): miércoles sin Copa. Premios en euros. stage: octavos, cuartos, semis, final, campeón. */
const LP = [39, 60, 81, 95, 116, 130, 172, 179];
export const EURO: EuroDef[] = [
  { id: 10, code: 'UCL', name: 'Champions League', short: 'Champions', rounds: 8, days: LP, final: 308, where: 'Metropolitano (Madrid)', start: 18.6e6, win: 2.1e6, stage: [11e6, 12.5e6, 15e6, 18.5e6, 6.5e6] },
  { id: 11, code: 'UEL', name: 'Europa League', short: 'Europa League', rounds: 8, days: LP, final: 291, where: 'Fráncfort', start: 4.3e6, win: 0.45e6, stage: [1.75e6, 2.5e6, 4.2e6, 7e6, 6e6] },
  { id: 12, code: 'UECL', name: 'Conference League', short: 'Conference', rounds: 6, days: [60, 81, 95, 116, 130, 137], final: 298, where: 'Estambul', start: 3.2e6, win: 0.4e6, stage: [0.8e6, 1.3e6, 2.5e6, 4e6, 3e6] },
];
export const euroDef = (id: number) => EURO.find((e) => e.id === id)!;
/** Rondas a ida y vuelta: número de ronda de la ida → nombre y días. */
const KO: { r: number; name: string; days: [number, number] }[] = [
  { r: 9, name: 'Play-off', days: [200, 207] },
  { r: 11, name: 'Octavos', days: [221, 228] },
  { r: 13, name: 'Cuartos', days: [249, 256] },
  { r: 15, name: 'Semifinales', days: [270, 277] },
];
const FINAL_R = 17;

/** Datos de la ida cuando este partido es la vuelta: goles en el orden local-visitante de la vuelta. */
export function legInfo(db: Db, f: FixtureRow): { first: FixtureRow; agg: [number, number] } | null {
  if (!isEuro(f.comp_id) || !f.label?.endsWith('vuelta')) return null;
  const first = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND round = ? AND home_id = ? AND away_id = ?', [f.season, f.comp_id, f.round - 1, f.away_id, f.home_id])[0];
  return first && first.hg !== null ? { first, agg: [first.ag!, first.hg!] } : null;
}
/** Quién pasa la eliminatoria (con la vuelta jugada). */
function tieWinner(db: Db, back: FixtureRow): number {
  const agg = legInfo(db, back)?.agg ?? [0, 0];
  const h = back.hg! + agg[0], a = back.ag! + agg[1];
  if (h !== a) return h > a ? back.home_id : back.away_id;
  return (back.hp ?? 0) >= (back.ap ?? 0) ? back.home_id : back.away_id;
}

/** Crea las competiciones y los clubes del resto de Europa si aún no están (partidas nuevas y anteriores a la 1.3). */
function ensureEurope(db: Db, season: number, rng: Rng): boolean {
  const w = getWorld(db);
  if (!euroSpots(w.country)[0]) return false;
  if (!db.rows('SELECT 1 FROM competition WHERE id = 10').length) {
    for (const e of EURO) db.exec("INSERT INTO competition (id, code, name, short, kind, tier) VALUES (?,?,?,?,'euro',0)", [e.id, e.code, e.name, e.short]);
    db.exec("INSERT INTO competition (id, code, name, short, kind, tier) VALUES (5, 'EUR', 'Resto de Europa', 'Europa', 'pool', 9)");
    // países que ya tienen liga en la partida: sus clubes son los de verdad
    const have = new Set(db.rows<{ country: string | null }>('SELECT DISTINCT country FROM club').map((r) => (r.country ?? 'Spain').replace('Türkiye', 'Turkey').replace('Czech Republic', 'Czechia').replace('Republic of Ireland', 'Ireland')));
    const names = new Set(db.rows<{ name: string }>('SELECT name FROM club').map((r) => norm(r.name)));
    const used = new Set(db.rows<{ name: string }>('SELECT name FROM player').map((r) => r.name));
    for (const c of EURO_CLUBS) {
      if (have.has(c.country) || names.has(norm(c.name))) continue;
      db.exec('INSERT INTO club (name, full, short, city, stadium, capacity, comp_id, level, budget, wage_budget, kits, aliases, country) VALUES (?,?,?,?,?,?,5,?,?,?,?,?,?)', [
        c.name, c.name, c.short, c.city, c.stadium, c.capacity, c.level, Math.round(2e6 * Math.exp((c.level - 65) * 0.18)), Math.round(wageBudgetFor(c.level, 1) * 0.8),
        JSON.stringify({ home: c.home, away: c.away, style: null }), JSON.stringify([c.name]), c.country,
      ]);
      const id = Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
      for (const g of genSquad(rng, c.level, season, used, 0, nationCode(c.country))) insertPlayer(db, { ...g, wage: marketWage(g.ovr, season - g.birth_year, c.level) }, id, season, c.level, null, rng.int(2, 5));
      assignShirts(db, id);
    }
    ensureCoaches(db, rng.int(1, 1e9), season);
  }
  return true;
}

/** Reparte las plazas y sortea la fase de liga. Usa la clasificación de la temporada anterior (o el nivel, en la primera). */
export function buildEurope(db: Db, season: number, seed: number, userClub: number | null): string[] {
  const rng = new Rng(mixSeed(seed, season * 101 + 7));
  if (!ensureEurope(db, season, rng)) return [];
  const w = getWorld(db);
  const level = new Map(db.rows<{ id: number; level: number }>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
  const country = new Map(db.rows<{ id: number; country: string | null }>('SELECT id, country FROM club').map((c) => [c.id, c.country ?? 'Spain']));
  const lists: number[][] = [[], [], []];
  const inn = new Set<number>();
  const put = (k: number, id: number | undefined) => { if (id !== undefined && !inn.has(id) && lists[k]!.length < TEAMS) { inn.add(id); lists[k]!.push(id); } };
  const champ = (id: number) => Number(getSetting(db, `euro_champ_${id}_${season - 1}`) ?? 0) || undefined;
  // los campeones de Champions y Europa League tienen plaza en la Champions; el de la Conference, en la Europa League
  put(0, champ(10));
  put(0, champ(11));
  const leagues = db.rows<{ id: number; country: string | null }>("SELECT id, country FROM competition WHERE (id = 1 OR (kind = 'foreign' AND tier = 1))");
  const orders: { order: number[]; spots: [number, number, number] }[] = [];
  for (const l of leagues) {
    const spots = euroSpots(l.id === 1 ? w.country : l.country ?? '');
    if (!spots[0]) continue;
    const last = standings(db, season - 1, l.id).map((r) => r.club_id);
    const order = last.length ? last : db.rows<{ id: number }>('SELECT id FROM club WHERE comp_id = ?', [l.id]).map((c) => ({ id: c.id, v: level.get(c.id)! + rng.next() * 2 })).sort((a, b) => b.v - a.v).map((c) => c.id);
    orders.push({ order, spots });
  }
  for (const { order, spots } of orders) for (const id of order.slice(0, spots[0])) put(0, id);
  put(1, champ(12));
  // el campeón de Copa va a la Europa League y ocupa una de las plazas de su país
  const cup = Number(getSetting(db, `cup_champ_${season - 1}`) ?? 0) || undefined;
  put(1, cup);
  const viaCup = cup !== undefined && lists[1]!.includes(cup);
  for (const k of [1, 2] as const) for (const { order, spots } of orders) {
    let n = spots[k] - (k === 1 && viaCup && orders[0]!.order === order ? 1 : 0);
    for (const id of order) { if (n <= 0) break; if (!inn.has(id)) { put(k, id); n--; } }
  }
  const pool = db.rows<{ id: number; level: number }>('SELECT id, level FROM club WHERE comp_id = 5').map((c) => ({ id: c.id, v: c.level + rng.next() * 4 })).sort((a, b) => b.v - a.v).map((c) => c.id);
  // si faltan, los siguientes de cada liga, repartidos por países
  const spare = Array.from({ length: 30 }, (_, i) => orders.map((o) => o.order.filter((x) => !inn.has(x))[i])).flat().filter((x): x is number => x !== undefined);
  for (const k of [0, 1, 2]) while (lists[k]!.length < TEAMS) {
    const id = pool.shift() ?? spare.shift();
    if (id === undefined) break;
    put(k, id);
  }
  const notes: string[] = [];
  EURO.forEach((e, k) => {
    const ids = lists[k]!;
    if (ids.length < TEAMS) return;
    const rounds = drawLeague(ids, e.rounds, country, level, rng);
    rounds.forEach((games, r) => {
      for (const [h, a] of games) db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed) VALUES (?,?,?,?,?,?,?)', [season, e.id, r + 1, e.days[r]!, h, a, Math.floor(rng.next() * 2 ** 31)]);
    });
    for (const id of ids) db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [Math.round(e.start * PRIZE), id]);
    if (userClub && ids.includes(userClub)) notes.push(`Jugarás la ${e.name}: ${((e.start * PRIZE) / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 1 })} M€ de entrada`);
  });
  return notes;
}
/** Parte del premio que va a fichajes (el resto son gastos del club). */
const PRIZE = 0.5;

/**
 * Emparejamientos de la fase de liga: nadie repite rival ni juega contra otro de su país, todos juegan la mitad en casa
 * y los rivales salen repartidos entre fuertes y flojos.
 */
export function drawLeague(ids: number[], rounds: number, country: Map<number, string>, level: Map<number, number>, rng: Rng): [number, number][][] {
  const pot = new Map<number, number>([...ids].sort((a, b) => level.get(b)! - level.get(a)!).map((id, i) => [id, Math.floor(i / (ids.length / 4))]));
  const met = new Set<string>();
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const seen = new Map<number, number[]>(ids.map((i) => [i, [0, 0, 0, 0]]));
  const home = new Map<number, number>(ids.map((i) => [i, 0]));
  const cost = (a: number, b: number) => (met.has(key(a, b)) ? 1000 : 0) + (country.get(a) === country.get(b) ? 300 : 0) + 3 * (seen.get(a)![pot.get(b)!]! ** 2 + seen.get(b)![pot.get(a)!]! ** 2);
  const out: [number, number][][] = [];
  for (let r = 0; r < rounds; r++) {
    const t = rng.shuffle([...ids]);
    const n = t.length / 2;
    const c = Array.from({ length: n }, (_, i) => cost(t[i * 2]!, t[i * 2 + 1]!));
    // mejora por intercambios entre parejas
    for (let it = 0; it < 6000; it++) {
      const i = rng.int(0, n - 1), j = rng.int(0, n - 1);
      if (i === j) continue;
      const [a, b, x, y] = [t[i * 2]!, t[i * 2 + 1]!, t[j * 2]!, t[j * 2 + 1]!];
      const c1 = cost(a, y), c2 = cost(x, b);
      if (c1 + c2 < c[i]! + c[j]!) {
        t[i * 2 + 1] = y;
        t[j * 2 + 1] = b;
        c[i] = c1;
        c[j] = c2;
      }
    }
    const games: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      let a = t[i * 2]!, b = t[i * 2 + 1]!;
      if (home.get(b)! < home.get(a)! || (home.get(b) === home.get(a) && rng.chance(0.5))) [a, b] = [b, a];
      home.set(a, home.get(a)! + 1);
      met.add(key(a, b));
      seen.get(a)![pot.get(b)!]!++;
      seen.get(b)![pot.get(a)!]!++;
      games.push([a, b]);
    }
    out.push(games);
  }
  return out;
}

const pay = (db: Db, clubs: number[], eur: number) => {
  if (!clubs.length || !eur) return;
  db.exec(`UPDATE club SET budget = budget + ? WHERE id IN (${clubs.join(',')})`, [Math.round(eur * PRIZE)]);
  const me = db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m;
  if (me && clubs.includes(me)) book(db, 'premio', eur * PRIZE, 'Europa');
};

/** Tras cada día de partidos: siguiente ronda en cuanto se acaba la anterior. */
export function euroProgress(db: Db, u: { season: number; seed: number; user_club_id: number | null }) {
  for (const e of EURO) {
    const S = u.season;
    const pend = db.rows<{ total: number; left: number; r: number }>('SELECT COUNT(*) AS total, SUM(played = 0) AS left, MAX(round) AS r FROM fixture WHERE season = ? AND comp_id = ?', [S, e.id])[0]!;
    if (!pend.total || Number(pend.left) > 0) continue;
    const rng = new Rng(mixSeed(u.seed, S * 1000 + e.id * 50 + pend.r));
    const me = u.user_club_id;
    const say = (t: string, b: string) => addNews(db, 'europa', t, b);
    /** Eliminatorias: [juega la vuelta en casa, el otro]. */
    const ties = (k: number, pairs: [number, number][]) => {
      const { r, name, days } = KO[k]!;
      for (const [strong, weak] of pairs) {
        db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,?)', [S, e.id, r, days[0], weak, strong, Math.floor(rng.next() * 2 ** 31), `${name} · ida`]);
        db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,?)', [S, e.id, r + 1, days[1], strong, weak, Math.floor(rng.next() * 2 ** 31), `${name} · vuelta`]);
      }
      const mine = pairs.find((p) => p.includes(me ?? -1));
      if (mine && me) {
        const rival = mine[0] === me ? mine[1] : mine[0];
        const nm = db.rows<{ name: string }>('SELECT name FROM club WHERE id = ?', [rival])[0]!.name;
        say(`${e.name}: ${name.toLowerCase()} contra ${nm}`, `Ida y vuelta. ${mine[0] === me ? 'La vuelta es en tu campo.' : 'La vuelta es en el suyo.'} Si acaba empatada, prórroga y penaltis.`);
      }
    };
    if (pend.r === e.rounds) {
      // fin de la fase de liga: premios por puntos y cuadro
      const t = standings(db, S, e.id);
      for (const row of t) pay(db, [row.club_id], row.pg * e.win + (row.pe * e.win) / 3);
      const id = t.map((x) => x.club_id);
      const pos = id.indexOf(me ?? -1) + 1;
      if (pos) say(`${e.name}: acabas ${pos}º la fase de liga`, pos <= 8 ? 'Directo a octavos.' : pos <= 24 ? 'Jugarás el play-off para entrar en octavos.' : 'Eliminado. Quedas fuera de Europa por esta temporada.');
      setSetting(db, `euro_top_${e.id}_${S}`, JSON.stringify(id.slice(0, 8)));
      const lo = rng.shuffle(id.slice(16, 24));
      ties(0, id.slice(8, 16).map((s, i) => [s, lo[i]!]));
      continue;
    }
    if (pend.r === FINAL_R) {
      if (getSetting(db, `euro_champ_${e.id}_${S}`)) continue;
      const f = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND round = ?', [S, e.id, FINAL_R])[0]!;
      const win = winnerOf(f);
      setSetting(db, `euro_champ_${e.id}_${S}`, String(win));
      pay(db, [win], e.stage[4]!);
      say(`${db.rows<{ name: string }>('SELECT name FROM club WHERE id = ?', [win])[0]!.name}, campeón de la ${e.name}`, win === me ? '¡Campeones! Una noche para la historia del club.' : `Final disputada en ${e.where}.`);
      continue;
    }
    // acaba una vuelta: ganadores a la siguiente ronda
    const back = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND round = ? ORDER BY id', [S, e.id, pend.r]);
    const won = back.map((f) => tieWinner(db, f));
    if (me && back.some((f) => f.home_id === me || f.away_id === me)) say(won.includes(me) ? `${e.name}: ¡pasas la eliminatoria!` : `${e.name}: eliminado`, won.includes(me) ? 'Seguimos vivos.' : 'Hasta aquí ha llegado el equipo.');
    const k = KO.findIndex((x) => x.r + 1 === pend.r);
    if (k === 3) {
      pay(db, won, e.stage[3]!);
      db.exec("INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,'Final')", [S, e.id, FINAL_R, e.final, won[0]!, won[1]!, Math.floor(rng.next() * 2 ** 31)]);
      if (won.includes(me ?? -1)) say(`¡Finalistas de la ${e.name}!`, `La final se juega en ${e.where}, a partido único.`);
      continue;
    }
    if (k === 0) {
      const top = JSON.parse(getSetting(db, `euro_top_${e.id}_${S}`) ?? '[]') as number[];
      pay(db, [...top, ...won], e.stage[0]!);
      const lo = rng.shuffle([...won]);
      ties(1, top.map((s, i) => [s, lo[i]!]));
    } else {
      pay(db, won, e.stage[k]!);
      ties(k + 1, pairUp(rng.shuffle([...won])));
    }
  }
}
const pairUp = (a: number[]) => Array.from({ length: a.length / 2 }, (_, i) => [a[i * 2]!, a[i * 2 + 1]!] as [number, number]);
export const euroFinalPlace = (comp: number) => euroDef(comp).where;
