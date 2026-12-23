/** Creación del universo, calendario y calendario de partidos. */
import { ATTR_KEYS, type Attrs, type Pos } from './attributes';
import { CLUBS, COMPS, LOWER_CLUBS, type ClubDef } from './clubs';
import { type GenPlayer, genSquad, genPlayer, marketValue, marketWage } from './generate';
import { Rng, mixSeed } from './rng';
import { type Db, getSetting, setSetting, transaction } from './schema';
import { SPAIN, setWorld } from './worldcfg';
import { ensureCoaches } from './coach';
import { buildEurope } from './europe';

export const START_YEAR = 2026;
/** Día 0 = 1 de agosto. */
export function dateOf(season: number, day: number): Date {
  return new Date(Date.UTC(season, 7, 1) + day * 86400000);
}
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
export function dayLabel(season: number, day: number, withWeekday = false): string {
  const d = dateOf(season, day);
  return `${withWeekday ? DIA[d.getUTCDay()] + ' ' : ''}${d.getUTCDate()} ${MES[d.getUTCMonth()]}${withWeekday ? '' : ' ' + d.getUTCFullYear()}`;
}
export const SEASON_END_DAY = 335;
/** Ventanas de fichajes: verano hasta el 1 de septiembre e invierno en enero. */
export function windowOpen(day: number): boolean {
  return day <= 31 || (day >= 153 && day <= 184) || day >= SEASON_END_DAY;
}

const WEEK0 = 14;
export const CUP_DAYS = [88, 123, 165, 186, 214, 263];
export const CUP_ROUND_NAME = ['Primera ronda', 'Dieciseisavos', 'Octavos', 'Cuartos', 'Semifinales', 'Final'];
/** Nombre de una ronda de Copa (la ronda previa se llama así aunque el cuadro sea pequeño). */
export function cupRoundName(round: number, prelim: number | null): string {
  if (round === prelim && round > 1) return 'Ronda previa';
  return CUP_ROUND_NAME[round - 1]!;
}
const CUP_WEEKS = new Set(CUP_DAYS.map((d) => Math.floor((d - WEEK0) / 7)));
/**
 * Días de las jornadas de una liga: fines de semana (sábado + offset) repartidos en «weeks» semanas;
 * si hay más jornadas que semanas, las que sobran van entre semana (martes), lejos de la Copa.
 */
export function leagueDaysFor(rounds: number, offset: number, weeks = 42): number[] {
  const out: number[] = [];
  if (rounds <= weeks) {
    const skip = weeks - rounds;
    const skipSet = new Set<number>();
    for (let k = 1; k <= skip; k++) skipSet.add(Math.round((k * weeks) / (skip + 1)));
    for (let w = 0; w < weeks && out.length < rounds; w++) if (!skipSet.has(w)) out.push(WEEK0 + 7 * w + offset);
    for (let w = 0; out.length < rounds; w++) if (skipSet.has(w)) out.push(WEEK0 + 7 * w + offset);
  } else {
    for (let w = 0; w < weeks; w++) out.push(WEEK0 + 7 * w + offset);
    const extra = rounds - weeks;
    const used = new Set<number>();
    for (let k = 1; k <= extra; k++) {
      let w = Math.round((k * weeks) / (extra + 1));
      while ((CUP_WEEKS.has(w) || used.has(w)) && w < weeks - 1) w++;
      used.add(w);
      out.push(WEEK0 + 7 * w + 3);
    }
  }
  return out.sort((a, b) => a - b);
}
/** Compatibilidad: España ficticia (20 y 22 equipos). */
export function leagueDays(comp: 1 | 2): number[] {
  return comp === 1 ? leagueDaysFor(38, 0, 42) : leagueDaysFor(42, 1, 43);
}
export const PLAYOFF_DAYS = [WEEK0 + 7 * 43 + 1, WEEK0 + 7 * 44 + 1];

export function shortName(name: string): string {
  const w = name.trim().split(/\s+/);
  if (w.length === 1) return w[0]!;
  const parts = ['de', 'del', 'da', 'van', 'von', 'di', 'dos', 'la', 'le', 'el'];
  let i = 1;
  let sur = w[i]!;
  while (parts.includes(sur.toLowerCase()) && i < w.length - 1) {
    i++;
    sur = `${sur} ${w[i]}`;
  }
  return `${w[0]![0]}. ${sur}`;
}

export interface ClubRow {
  id: number;
  name: string;
  full: string;
  short: string;
  city: string;
  stadium: string;
  capacity: number;
  comp_id: number;
  level: number;
  budget: number;
  wage_budget: number;
  kits: string;
  tactic: string | null;
  assistant: string | null;
  aliases: string | null;
}

export function insertPlayer(db: Db, g: GenPlayer & { short?: string; value?: number; wage?: number; source?: string; ext_id?: string; origin?: string }, clubId: number | null, season: number, clubLevel: number, shirt: number | null, contractYears: number): number {
  const age = season - g.birth_year;
  const value = g.value ?? marketValue(g.ovr, g.pot, age, g.positions[0]!);
  const wage = g.wage ?? marketWage(g.ovr, age, clubLevel);
  const cols = ['name', 'short', 'birth_year', 'nationality', 'height', 'weight', 'foot', 'weak_foot', 'skill_moves', 'positions', 'ovr', 'pot', 'value', 'wage', 'contract_end', 'club_id', 'shirt', 'origin', 'source', 'ext_id', 'face', ...ATTR_KEYS];
  const vals: unknown[] = [g.name, g.short ?? shortName(g.name), g.birth_year, g.nationality, g.height, g.weight, g.foot, g.weak_foot, g.skill_moves, g.positions.join(','), g.ovr, g.pot, value, wage, season + contractYears, clubId, shirt, g.origin ?? 'generado', g.source ?? null, g.ext_id ?? null, g.face, ...ATTR_KEYS.map((k) => g.attrs[k])];
  db.exec(`INSERT INTO player (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, vals);
  return Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
}

function clubInsert(db: Db, c: ClubDef, comp: number) {
  db.exec(
    'INSERT INTO club (name, full, short, city, stadium, capacity, comp_id, level, budget, wage_budget, kits, aliases) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
    [c.name, c.full, c.short, c.city, c.stadium, c.capacity, comp, c.level, Math.round(c.budgetM * 1e6), Math.round(wageBudgetFor(c.level, c.tier)), JSON.stringify({ home: c.home, away: c.away, style: c.style ?? null }), JSON.stringify([c.name, c.full, ...(c.aliases ?? [])])],
  );
  return Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
}
export function wageBudgetFor(level: number, tier: number): number {
  return 3e6 * Math.exp((level - 62) * 0.16) * (tier === 1 ? 1.4 : 1);
}

/** Dorsales 1-25 según la posición. */
export function assignShirts(db: Db, clubId: number) {
  const ps = db.rows<{ id: number; positions: string; ovr: number; shirt: number | null }>('SELECT id, positions, ovr, shirt FROM player WHERE club_id = ? AND retired = 0 ORDER BY loan_ext IS NOT NULL, ovr DESC', [clubId]);
  const used = new Set<number>();
  const pref: Record<string, number[]> = { GK: [1, 13, 25], CB: [4, 5, 3, 15, 24, 22], LB: [3, 12, 18], RB: [2, 12, 22], LWB: [3, 12], RWB: [2, 22], CDM: [6, 5, 16, 18], CM: [8, 6, 14, 16, 20], LM: [11, 17], RM: [7, 17], CAM: [10, 8, 14, 20], LW: [11, 7, 17, 19], RW: [7, 11, 17, 19], ST: [9, 19, 21, 23], CF: [9, 10, 19] };
  // si dos comparten dorsal, se lo queda el mejor
  const keep = new Set<number>();
  for (const p of ps) if (p.shirt && !used.has(p.shirt)) { used.add(p.shirt); keep.add(p.id); }
  for (const p of ps) {
    if (keep.has(p.id)) continue;
    const pos = p.positions.split(',')[0]!;
    let n = (pref[pos] ?? []).find((x) => !used.has(x));
    if (!n) for (let k = 2; k < 100; k++) if (!used.has(k)) {
      n = k;
      break;
    }
    used.add(n!);
    db.exec('UPDATE player SET shirt = ? WHERE id = ?', [n!, p.id]);
  }
}

/** Dorsal para quien haya llegado sin él (fichajes, cedidos) o repita el de un compañero. */
export function fillShirts(db: Db, clubId: number) {
  const r = db.rows<{ n: number; d: number }>('SELECT COUNT(*) AS n, COUNT(DISTINCT shirt) AS d FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [clubId])[0]!;
  if (r.n !== r.d) assignShirts(db, clubId);
}

export function createUniverse(db: Db, seed: number, name = 'Mi partida'): void {
  transaction(db, () => {
    wipeWorld(db);
    const rng = new Rng(seed);
    for (const c of COMPS) db.exec('INSERT INTO competition (id, code, name, short, kind, tier) VALUES (?,?,?,?,?,?)', [c.id, c.code, c.name, c.short, c.kind, c.tier]);
    db.exec("INSERT INTO competition (id, code, name, short, kind, tier) VALUES (4, 'L3', 'Primera Federación', '1ª RFEF', 'pool', 3)");
    const used = new Set<string>();
    const all = [...CLUBS.map((c) => [c, c.tier] as const), ...LOWER_CLUBS.map((c) => [c, 4] as const)];
    for (const [c, comp] of all) {
      const id = clubInsert(db, c, comp);
      const squad = genSquad(rng, c.level, START_YEAR, used, c.short === 'ATH' ? 3 : 1);
      for (const g of squad) insertPlayer(db, g, id, START_YEAR, c.level, null, rng.int(1, 4));
      assignShirts(db, id);
    }
    // agentes libres
    for (let i = 0; i < 70; i++) {
      const pos = rng.pick(['GK', 'CB', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CM', 'CAM', 'LW', 'RW', 'ST', 'ST'] as Pos[]);
      const age = rng.int(19, 34);
      const g = genPlayer(rng, pos, 56 + rng.next() * 14, age, START_YEAR, used);
      insertPlayer(db, g, null, START_YEAR, 60, null, 0);
    }
    db.exec('INSERT INTO universe (id, name, seed, created_at, season, day, user_club_id) VALUES (?,?,?,?,?,?,NULL)', [crypto.randomUUID(), name, seed, new Date().toISOString(), START_YEAR, 0]);
    setWorld(db, SPAIN);
    db.exec("UPDATE club SET country = 'Spain'");
    ensureCoaches(db, seed, START_YEAR);
    setSetting(db, 'revision', String(Number(getSetting(db, 'revision') ?? '0') + 1));
    buildFixtures(db, START_YEAR, seed);
    buildEurope(db, START_YEAR, seed, null);
  });
}

/** Liga a doble vuelta por el método del círculo, alternando local y visitante. */
export function roundRobin(ids: number[], rng: Rng): [number, number][][] {
  const t = rng.shuffle([...ids]);
  if (t.length % 2) t.push(-1);
  const n = t.length;
  const rounds: [number, number][][] = [];
  const arr = [...t];
  for (let r = 0; r < n - 1; r++) {
    const games: [number, number][] = [];
    for (let i = 0; i < n / 2; i++) {
      const a = arr[i]!, b = arr[n - 1 - i]!;
      if (a < 0 || b < 0) continue;
      games.push(r % 2 === 0 ? (i === 0 ? [a, b] : [b, a]) : i === 0 ? [b, a] : [a, b]);
    }
    rounds.push(games);
    arr.splice(1, 0, arr.pop()!);
  }
  const second = rounds.map((g) => g.map(([h, a]) => [a, h] as [number, number]));
  return [...rounds, ...second];
}

export function wipeWorld(db: Db) {
  for (const t of ['pseason', 'pmatch', 'fixture', 'news', 'transfer', 'history', 'ptrend', 'offer', 'coach', 'player', 'club', 'competition', 'universe']) db.exec(`DELETE FROM ${t}`);
}

/** Jornadas de liga ordinarias de una competición (sin play-off). */
export function regularRounds(db: Db, season: number, comp: number): number {
  return Number(db.rows<{ r: number | null }>('SELECT MAX(round) AS r FROM fixture WHERE season = ? AND comp_id = ? AND label IS NULL', [season, comp])[0]!.r ?? 0);
}

export function buildFixtures(db: Db, season: number, seed: number) {
  const rng = new Rng(mixSeed(seed, season));
  const comps = db.rows<{ id: number; kind: string }>("SELECT id, kind FROM competition WHERE kind IN ('league', 'foreign') ORDER BY id");
  for (const c of comps) {
    const ids = db.rows<{ id: number }>('SELECT id FROM club WHERE comp_id = ? ORDER BY id', [c.id]).map((r) => r.id);
    if (ids.length < 2) continue;
    const rounds = roundRobin(ids, rng);
    const days = c.id === 2 ? leagueDaysFor(rounds.length, 1, 43) : leagueDaysFor(rounds.length, 0, 42);
    rounds.forEach((games, r) => {
      for (const [h, a] of games) db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed) VALUES (?,?,?,?,?,?,?)', [season, c.id, r + 1, days[r]!, h, a, Math.floor(rng.next() * 2 ** 31)]);
    });
  }
  // Copa: cuadro de 32 (o menor si hay pocos equipos); una ronda previa entre los más modestos completa el cuadro
  const clubs = db.rows<{ id: number; level: number; comp_id: number }>('SELECT id, level, comp_id FROM club WHERE comp_id IN (1,2) ORDER BY comp_id DESC, level ASC');
  const T = clubs.length;
  if (T < 4) return;
  let B = 32;
  while (B > T) B /= 2;
  const bracketFirst = 7 - Math.log2(B); // ronda en la que empieza el cuadro (32 → 2)
  const nPrelim = 2 * (T - B);
  const first = nPrelim > 0 ? bracketFirst - 1 : bracketFirst;
  setSetting(db, `cup_first_${season}`, String(first));
  setSetting(db, `cup_prelim_${season}`, nPrelim > 0 ? String(first) : '');
  if (nPrelim > 0) {
    const r1 = clubs.slice(0, nPrelim);
    rng.shuffle(r1);
    for (let i = 0; i < r1.length; i += 2) {
      const [a, b] = [r1[i]!, r1[i + 1]!];
      const home = a.comp_id > b.comp_id || (a.comp_id === b.comp_id && a.level < b.level) ? a : b;
      const away = home === a ? b : a;
      db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,?)', [season, 3, first, CUP_DAYS[first - 1]!, home.id, away.id, Math.floor(rng.next() * 2 ** 31), cupRoundName(first, first)]);
    }
    setSetting(db, `cup_bye_${season}`, JSON.stringify(clubs.slice(nPrelim).map((c) => c.id)));
  } else {
    // sin ronda previa: sorteo directo del cuadro
    const all = rng.shuffle(clubs.map((c) => c.id));
    for (let i = 0; i + 1 < all.length; i += 2) db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,?)', [season, 3, first, CUP_DAYS[first - 1]!, all[i]!, all[i + 1]!, Math.floor(rng.next() * 2 ** 31), cupRoundName(first, null)]);
    setSetting(db, `cup_bye_${season}`, '[]');
  }
}

/** Atributos desde una fila de la base. */
export function attrsOf(row: Record<string, unknown>): Attrs {
  const a = {} as Attrs;
  for (const k of ATTR_KEYS) a[k] = Number(row[k] ?? 50);
  return a;
}
