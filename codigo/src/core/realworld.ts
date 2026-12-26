/**
 * Partida con datos reales: lee el archivo de plantillas (formato «futsim-squads», el que genera
 * tools/extraer-fifacm.js) y crea el mundo: el país que eliges se juega entero con el motor
 * (1.ª, 2.ª y Copa) y el resto de ligas se simulan de forma rápida para que haya clasificaciones,
 * mercado y fichajes con todo el mundo. Los datos se quedan en el dispositivo.
 */
import { ATTR_KEYS, type AttrKey, type Attrs, type Foot, type Pos, toPos } from './attributes';
import { CLUBS, LOWER_CLUBS, type ClubDef, type Kit } from './clubs';
import { type CoachStyle, coachOverall, coachWage, genCoachRatings, insertCoach, seedFreeCoaches, styleFromEa } from './coach';
import { genPlayer, genSquad, marketWage } from './generate';
import { nationCode, norm } from './importer';
import { knownKit, mendName } from './kitfix';
import { expandWorld, setValues, type ExtraFile } from './expand';
import { Rng } from './rng';
import { type Db, getSetting, setSetting, transaction } from './schema';
import { fillSquad } from './season';
import { START_YEAR, assignShirts, buildFixtures, insertPlayer, wageBudgetFor, wipeWorld } from './world';
import { buildEurope } from './europe';
import { buildNations } from './nations';
import { buildCups } from './cups';
import { storeXIs } from './realxi';
import { countryEs, leagueBaseName, setWorld, worldFor } from './worldcfg';

/* ---------------- formato del archivo ---------------- */
export interface SqKit { hex: string; share: number }
export interface SqClub {
  id: number;
  name: string;
  league: string;
  country: string;
  lg: number;
  women?: boolean;
  stadium?: string | null;
  capacity?: number | null;
  manager?: string | null;
  ovr?: number | null;
  att?: number | null;
  mid?: number | null;
  def?: number | null;
  worth?: number | null;
  budget?: number | null;
  prestigeDom?: number | null;
  prestigeInt?: number | null;
  rival?: string | null;
  formation?: string | null;
  buildUp?: string | null;
  defApproach?: string | null;
  lineHeight?: number | null;
  setPieces?: Record<string, string | undefined>;
  xi?: { id: number; slot?: string; role?: string }[];
  squad: { id: number; number?: number | null }[];
  loanedOut?: { id: number }[];
  kits?: Record<string, SqKit[] | null>;
  kitRgb?: number[] | null;
}
export interface SqPlayer {
  id: number;
  name: string;
  full?: string;
  club?: string;
  clubId: number | null;
  loanFrom?: number | null;
  pos: string[];
  ovr: number;
  pot?: number | null;
  age?: number | null;
  foot?: string | null;
  wf?: number | null;
  sm?: number | null;
  height?: number | null;
  weight?: number | null;
  nation?: string;
  nationality?: string;
  number?: number | null;
  value?: number | null;
  wage?: number | null;
  until?: number | null;
  attrs: Record<string, number>;
  roles?: [string, string, number][];
  playstyles?: string[];
  playstylesPlus?: string[];
  wr?: string;
  personality?: string;
  temper?: string;
  clause?: number | null;
}
export interface SquadsFile {
  format: 'futsim-squads';
  version: number;
  source?: string;
  game?: string;
  extracted?: string;
  leagues?: { id: number; name: string; country: string; tier: number | null; women?: boolean }[];
  clubs: SqClub[];
  players: SqPlayer[];
}

export interface CountryOption {
  country: string;
  countryEs: string;
  leagues: { id: number; name: string; tier: number; clubs: number }[];
  clubs: number;
  players: number;
}
export interface SquadsSummary {
  ok: boolean;
  error?: string;
  source?: string;
  extracted?: string;
  clubs: number;
  players: number;
  withAttrs: number;
  leagues: number;
  countries: CountryOption[];
  warnings: string[];
}

/* ---------------- normalización ---------------- */
const tierOf = (league: string) => Number(league.match(/\((\d)\)\s*$/)?.[1] ?? 1);

/** Arregla cabeceras mal leídas por el extractor (equipos a los que la web no pone estadio o entrenador). */
function fixClubs(list: SqClub[]): SqClub[] {
  const isLeague = (v: string | null | undefined) => !!v && /\(\d\)\s*$/.test(v);
  const good = list.filter((c) => !/^EA FC \d+$/.test(c.name) && isLeague(c.league));
  const lgCountry = new Map<number, string>();
  const lgName = new Map<number, string>();
  for (const c of good) {
    lgCountry.set(c.lg, c.country);
    lgName.set(c.lg, c.league);
  }
  return list.map((c) => {
    const x = { ...c };
    if (/^EA FC \d+$/.test(x.name) || !isLeague(x.league)) {
      // desplazado: el nombre está donde la liga
      const fields = [x.league, x.country, x.stadium, x.manager];
      x.name = /^EA FC \d+$/.test(x.name) ? x.league : x.name;
      x.league = lgName.get(x.lg) ?? fields.find(isLeague) ?? x.league;
      x.country = lgCountry.get(x.lg) ?? x.league.replace(/\s.*$/, '');
      if (isLeague(x.stadium) || x.stadium === x.country) x.stadium = null;
    }
    if (x.manager && /^(Rival Team|Domestic Prestige|League|Club|Manager)$/i.test(x.manager)) x.manager = null;
    if (x.manager && (isLeague(x.manager) || x.manager === x.country)) x.manager = null;
    if (x.stadium && (/^(Rival Team|Stadium|–|-)$/i.test(x.stadium) || isLeague(x.stadium))) x.stadium = null;
    return x;
  });
}

export function parseSquadsFile(text: string): SquadsFile {
  let d: SquadsFile;
  try {
    d = JSON.parse(text) as SquadsFile;
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!d || d.format !== 'futsim-squads' || !Array.isArray(d.clubs) || !Array.isArray(d.players)) throw new Error('No es un archivo de plantillas de FutSim (falta «format: futsim-squads»).');
  for (const p of d.players) for (const k of ['name', 'full'] as const) { const q = p as unknown as Record<string, unknown>; if (typeof q[k] === 'string') q[k] = mendName(q[k] as string); }
  d.clubs = fixClubs(d.clubs).filter((c) => !c.women && c.name && c.league);
  return d;
}

export function summarizeSquads(d: SquadsFile): SquadsSummary {
  const warnings: string[] = [];
  const byCountry = new Map<string, CountryOption>();
  const pc = new Map<number, number>();
  let withAttrs = 0;
  for (const p of d.players) {
    if (p.clubId != null) pc.set(p.clubId, (pc.get(p.clubId) ?? 0) + 1);
    if (Object.keys(p.attrs ?? {}).length >= 29) withAttrs++;
  }
  const leagues = new Map<number, { id: number; name: string; tier: number; clubs: number; country: string }>();
  for (const c of d.clubs) {
    const l = leagues.get(c.lg) ?? { id: c.lg, name: leagueBaseName(c.league, c.country), tier: tierOf(c.league), clubs: 0, country: c.country };
    l.clubs++;
    leagues.set(c.lg, l);
    const o = byCountry.get(c.country) ?? { country: c.country, countryEs: countryEs(c.country), leagues: [], clubs: 0, players: 0 };
    o.clubs++;
    o.players += pc.get(c.id) ?? 0;
    byCountry.set(c.country, o);
  }
  for (const l of leagues.values()) byCountry.get(l.country)!.leagues.push({ id: l.id, name: l.name, tier: l.tier, clubs: l.clubs });
  for (const o of byCountry.values()) o.leagues.sort((a, b) => a.tier - b.tier);
  const empty = d.clubs.filter((c) => (pc.get(c.id) ?? 0) < 14);
  if (empty.length) warnings.push(`${empty.length} club${empty.length > 1 ? 'es tienen' : ' tiene'} menos de 14 jugadores leídos; se completan con jugadores inventados.`);
  const noAttrs = d.players.length - withAttrs;
  if (noAttrs > 0) warnings.push(`${noAttrs} jugador${noAttrs > 1 ? 'es' : ''} sin atributos completos (se estiman desde la media).`);
  const countries = [...byCountry.values()].sort((a, b) => b.players - a.players);
  return { ok: true, source: d.source, extracted: d.extracted, clubs: d.clubs.length, players: d.players.length, withAttrs, leagues: leagues.size, countries, warnings };
}

/* ---------------- conversión de jugadores ---------------- */
const EA_ATTR: Record<string, AttrKey> = {
  'acceleration': 'acceleration', 'sprint speed': 'sprint_speed', 'agility': 'agility', 'balance': 'balance', 'jumping': 'jumping', 'reactions': 'reactions',
  'stamina': 'stamina', 'strength': 'strength', 'aggression': 'aggression', 'att. position': 'positioning', 'composure': 'composure', 'interceptions': 'interceptions',
  'vision': 'vision', 'ball control': 'ball_control', 'crossing': 'crossing', 'curve': 'curve', 'def. awareness': 'def_awareness', 'dribbling': 'dribbling',
  'fk acc.': 'fk_accuracy', 'finishing': 'finishing', 'heading acc.': 'heading', 'long pass': 'long_passing', 'long shots': 'long_shots', 'penalties': 'penalties',
  'short pass': 'short_passing', 'shot power': 'shot_power', 'slide tackle': 'sliding_tackle', 'stand tackle': 'standing_tackle', 'volleys': 'volleys',
  'gk diving': 'gk_diving', 'gk handling': 'gk_handling', 'gk kicking': 'gk_kicking', 'gk positioning': 'gk_positioning', 'gk reflexes': 'gk_reflexes',
  'diving': 'gk_diving', 'handling': 'gk_handling', 'kicking': 'gk_kicking', 'reflexes': 'gk_reflexes',
};
export function attrsFromEa(raw: Record<string, number>, ovr: number, pos: Pos, rng: Rng): { attrs: Attrs; estimated: boolean } {
  const a = {} as Attrs;
  let have = 0;
  for (const [k, v] of Object.entries(raw ?? {})) {
    const key = EA_ATTR[k.toLowerCase()];
    if (key && Number.isFinite(v) && a[key] === undefined) {
      a[key] = Math.max(1, Math.min(99, Math.round(v)));
      have++;
    }
  }
  if (have >= 29) {
    for (const k of ATTR_KEYS) if (a[k] === undefined) a[k] = pos === 'GK' || !k.startsWith('gk_') ? 50 : 10;
    return { attrs: a, estimated: false };
  }
  // sin atributos: se estiman con el generador para esa media y posición
  const g = genPlayer(rng, pos, ovr, 26, START_YEAR, new Set());
  for (const k of ATTR_KEYS) if (a[k] === undefined) a[k] = g.attrs[k];
  return { attrs: a, estimated: true };
}

/* ---------------- colores ---------------- */
export const kitsOfFile = (c: SqClub): { home: Kit; away: Kit } => ({
  home: knownKit(c.name) ?? kitFrom(c.kits?.home, c.kitRgb) ?? { shirt: '#dddddd', shirt2: '#333333', shorts: '#333333', socks: '#dddddd', pattern: 'solid' },
  away: kitFrom(c.kits?.away ?? c.kits?.third, null) ?? { shirt: '#222222', shirt2: '#eeeeee', shorts: '#222222', socks: '#222222', pattern: 'solid' },
});
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const rgbHex = (r: number[]) => '#' + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const dist = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
/** Las fotos de las camisetas tienen sombras: se aclara el color base. */
function lift(rgb: number[]): number[] {
  const mx = Math.max(...rgb);
  const mn = Math.min(...rgb);
  if (mx < 40) return rgb; // negro
  if (mx - mn < 18) return rgb.map((v) => Math.min(250, v * 1.25)); // gris/blanco
  const f = Math.min(1.45, 225 / mx);
  return rgb.map((v) => v * f);
}
const lum = (c: number[]) => 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
function kitFrom(colors: SqKit[] | null | undefined, primary?: number[] | null): Kit | null {
  const cs = (colors ?? []).map((c) => lift(hexRgb(c.hex)));
  const main = primary && primary.length === 3 ? primary : cs[0];
  if (!main) return null;
  const second = cs.find((c) => dist(c, main) > 90) ?? (lum(main) > 150 ? [25, 25, 35] : [245, 245, 245]);
  const shorts = cs.length >= 3 ? cs[2]! : lum(main) > 200 ? main : second;
  return { shirt: rgbHex(main), shirt2: rgbHex(second), shorts: rgbHex(shorts), socks: rgbHex(main), pattern: 'solid' };
}

/* ---------------- nombres cortos ---------------- */
const STOP = new Set(['fc', 'cf', 'cd', 'sd', 'ud', 'rcd', 'rc', 'afc', 'sc', 'as', 'ss', 'us', 'ac', 'sv', 'vfb', 'vfl', 'tsg', 'fk', 'sk', 'if', 'bk', 'ca', 'club', 'de', 'del', 'la', 'el', 'real', 'deportivo', 'sporting', 'olympique', 'stade', 'racing', 'athletic', 'atletico', '1', 'borussia', 'internacional', 'united', 'city']);
export function shortCode(name: string, used: Set<string>): string {
  const words = norm(name).split(' ').filter(Boolean);
  const main = words.filter((w) => !STOP.has(w) && !/^\d/.test(w));
  const base = (main[0] ?? words[words.length - 1] ?? 'CLB').toUpperCase();
  const cands = [base.slice(0, 3), main.length > 1 ? (main[0]![0]! + main[1]!.slice(0, 2)).toUpperCase() : '', (base.slice(0, 2) + base.slice(-1))];
  for (const c of cands) if (c.length === 3 && !used.has(c)) { used.add(c); return c; }
  for (let i = 0; i < 26; i++) {
    const c = base.slice(0, 2) + String.fromCharCode(65 + i);
    if (!used.has(c)) { used.add(c); return c; }
  }
  return base.slice(0, 3);
}

function matchDef(defs: ClubDef[], name: string): ClubDef | null {
  const n = norm(name);
  const strip = (s: string) => norm(s).replace(/\b(fc|cf|cd|ud|sd|rc|rcd|real club|club|de|del|futbol|balompie|sad|s a d)\b/g, ' ').replace(/\s+/g, ' ').trim();
  const ns = strip(name);
  for (const d of defs) if ([d.name, d.full, ...(d.aliases ?? [])].some((a) => norm(a) === n)) return d;
  for (const d of defs) if ([d.name, d.full, ...(d.aliases ?? [])].some((a) => strip(a) === ns && ns.length > 2)) return d;
  return null;
}

const ALLOWED: Pos[] = ['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST', 'CF'];

/** Escribe jugadores de un archivo de plantillas. `add` devuelve si hubo que estimar sus atributos. */
export function playerWriter(db: Db, S: number, seed: number, source: string) {
  const cols = ['name', 'short', 'birth_year', 'nationality', 'height', 'weight', 'foot', 'weak_foot', 'skill_moves', 'positions', 'ovr', 'pot', 'value', 'wage', 'contract_end', 'club_id', 'shirt', 'origin', 'source', 'ext_id', 'face', 'styles', 'roles', 'loan_from', 'loan_ext', 'work_rate', 'persona', ...ATTR_KEYS];
  const ins = db.prepare(`INSERT INTO player (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  const prng = new Rng(seed ^ 0x9e37);
  return {
    add(p: SqPlayer, here: number | null, owner: number | null, level: number): boolean {
      const positions = [...new Set((p.pos ?? []).map((x) => toPos(x)).filter((x): x is Pos => !!x && ALLOWED.includes(x)))];
      if (!positions.length) positions.push('CM');
      const ovr = Math.max(40, Math.min(99, Math.round(p.ovr || 60)));
      const { attrs, estimated } = attrsFromEa(p.attrs, ovr, positions[0]!, prng);
      const age = p.age ?? 25;
      const loanExt = here == null && owner != null ? p.club ?? 'otro club' : null;
      const styles = [...(p.playstylesPlus ?? []).map((x) => x + '+'), ...(p.playstyles ?? [])];
      const foot: Foot = (p.foot ?? 'Right').toLowerCase().startsWith('l') ? 'I' : 'D';
      const wage = p.wage ? Math.round((p.wage * 52) / 1e3) * 1e3 : marketWage(ovr, age, level);
      // la web da «Nombre completo | Conocido como» o, si no hay apodo, «Nombre | Apellido»
      let full = p.full && p.full.length <= 40 ? p.full : p.name;
      let short = p.name;
      if (p.full && !p.full.includes(' ') && !p.name.split(' ').includes(p.full)) {
        full = `${p.full} ${p.name}`;
        short = p.name;
      }
      const tall = p.height ?? (positions[0] === 'GK' ? 190 : positions[0] === 'CB' ? 187 : positions[0] === 'ST' ? 184 : 179) + Math.round((prng.next() - 0.5) * 10);
      ins.run([
        full, short, S - age, nationCode(p.nationality ?? p.nation), tall, p.weight ?? tall - 106, foot, p.wf ?? 3, p.sm ?? 2,
        positions.join(','), ovr, Math.max(ovr, p.pot ?? ovr), p.value ?? 0, wage, Math.max(S, (p.until ?? S + 3) - 1), here ?? owner, p.number ?? null, 'real', source, String(p.id),
        Math.floor(prng.next() * 1e9), styles.length ? JSON.stringify(styles) : null, p.roles?.length ? JSON.stringify(p.roles) : null,
        here != null && owner != null && owner !== here ? owner : loanExt ? owner : null, loanExt, p.wr ?? null, [p.personality, p.temper].filter(Boolean).join('|') || null, ...ATTR_KEYS.map((k) => attrs[k]),
      ]);
      return estimated;
    },
    end: () => ins.finalize(),
  };
}

/** Las ligas completas del archivo adicional entran con las del principal. */
export function withLeagues(base: SquadsFile, x: ExtraFile): SquadsFile {
  const have = new Set(base.clubs.map((c) => c.id)), clubs = x.clubs.filter((c) => c.set === 'liga' && !have.has(c.id)), ids = new Set(clubs.map((c) => c.id)), known = new Set(base.players.map((p) => p.id));
  return { ...base, clubs: [...base.clubs, ...clubs], players: [...base.players, ...x.players.filter((p) => p.clubId != null && ids.has(p.clubId) && !known.has(p.id))] };
}

/* ---------------- creación del mundo ---------------- */
export interface RealOptions {
  country: string;
  name?: string;
}

export function createRealUniverse(db: Db, base: SquadsFile, seed: number, opt: RealOptions, extra: ExtraFile | null = null): { clubs: number; players: number; estimated: number; generated: number } {
  const rng = new Rng(seed);
  const S = START_YEAR;
  const d = extra ? withLeagues(base, extra) : base;
  const clubs = d.clubs;
  const leagues = new Map<number, { id: number; name: string; country: string; tier: number; clubs: SqClub[] }>();
  for (const c of clubs) {
    const l = leagues.get(c.lg) ?? { id: c.lg, name: c.league, country: c.country, tier: tierOf(c.league), clubs: [] };
    l.clubs.push(c);
    leagues.set(c.lg, l);
  }
  const mine = [...leagues.values()].filter((l) => l.country === opt.country).sort((a, b) => a.tier - b.tier);
  if (!mine.length) throw new Error(`No hay ligas de ${opt.country} en el archivo.`);
  const L1 = mine[0]!, L2 = mine[1] && mine[1].tier === L1.tier + 1 ? mine[1] : null;
  const lower = mine.filter((l) => l !== L1 && l !== L2);
  const useSpanishPool = opt.country === 'Spain' && !lower.length;
  const cfg = worldFor(opt.country, L1.name, L2?.name ?? null, L1.clubs.length, L2?.clubs.length ?? 0, lower.length > 0 || useSpanishPool);
  cfg.source = `${d.source ?? 'archivo'}${d.extracted ? ' · ' + d.extracted.slice(0, 10) : ''}`;

  let estimated = 0, generated = 0, nPlayers = 0;
  transaction(db, () => {
    wipeWorld(db);
    const comp = (id: number, code: string, name: string, short: string, kind: string, tier: number, country: string | null, ext: number | null) =>
      db.exec('INSERT INTO competition (id, code, name, short, kind, tier, country, ext_id) VALUES (?,?,?,?,?,?,?,?)', [id, code, name, short, kind, tier, country, ext]);
    comp(1, 'L1', cfg.l1, cfg.l1Short, 'league', 1, opt.country, L1.id);
    if (L2) comp(2, 'L2', cfg.l2!, cfg.l2Short!, 'league', 2, opt.country, L2.id);
    comp(3, 'CUP', cfg.cup, cfg.cupShort, 'cup', 0, opt.country, null);
    if (lower.length || useSpanishPool) comp(4, 'L3', cfg.pool ?? 'Categorías inferiores', cfg.pool ?? 'Inferior', 'pool', 3, opt.country, null);
    const compOfLeague = new Map<number, number>([[L1.id, 1]]);
    if (L2) compOfLeague.set(L2.id, 2);
    for (const l of lower) compOfLeague.set(l.id, 4);
    let next = 100;
    const foreign = [...leagues.values()].filter((l) => !compOfLeague.has(l.id)).sort((a, b) => a.country.localeCompare(b.country) || a.tier - b.tier);
    for (const l of foreign) {
      const nm = `${leagueBaseName(l.name, l.country)}`;
      comp(next, `F${l.id}`, `${nm} (${countryEs(l.country)})`, nm, 'foreign', l.tier, l.country, l.id);
      compOfLeague.set(l.id, next++);
    }

    // clubes
    const dbClub = new Map<number, number>();
    const usedShort = new Map<number, Set<string>>();
    const defs = [...CLUBS, ...LOWER_CLUBS];
    for (const c of clubs) {
      const cid = compOfLeague.get(c.lg)!;
      const def = c.country === 'Spain' ? matchDef(defs, c.name) : null;
      const us = usedShort.get(cid) ?? usedShort.set(cid, new Set()).get(cid)!;
      const short = def?.short && !us.has(def.short) ? (us.add(def.short), def.short) : shortCode(c.name, us);
      const lvl = c.ovr ?? 65;
      const home = def?.home ?? knownKit(c.name) ?? kitFrom(c.kits?.home, c.kitRgb) ?? { shirt: '#dddddd', shirt2: '#333333', shorts: '#333333', socks: '#dddddd', pattern: 'solid' as const };
      const away = def?.away ?? kitFrom(c.kits?.away ?? c.kits?.third, null) ?? { shirt: '#222222', shirt2: '#eeeeee', shorts: '#222222', socks: '#222222', pattern: 'solid' as const };
      const style: CoachStyle = styleFromEa(c);
      const tier = cid === 1 ? 1 : 2;
      const budget = c.budget ?? Math.round(2e6 * Math.exp((lvl - 65) * 0.18));
      db.exec('INSERT INTO club (name, full, short, city, stadium, capacity, comp_id, level, budget, wage_budget, kits, aliases, country, ext_id, prestige, rival) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [
        def?.name ?? c.name, c.name, short, def?.city ?? countryEs(c.country), def?.stadium ?? c.stadium ?? 'Estadio municipal', def?.capacity ?? c.capacity ?? 15000, cid, lvl,
        budget, Math.round(wageBudgetFor(lvl, tier) * (c.country === 'Spain' || ['England', 'Germany', 'Italy', 'France'].includes(c.country) ? 1 : 0.6)),
        JSON.stringify({ home, away, style }), JSON.stringify([c.name, ...(def ? [def.name, def.full, ...(def.aliases ?? [])] : [])]), c.country, String(c.id),
        c.prestigeDom ?? null, c.rival ?? null,
      ]);
      dbClub.set(c.id, Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id));
    }
    // clubes inventados de Primera Federación (España sin 3.ª categoría en los datos)
    if (useSpanishPool) {
      const used = new Set<string>();
      for (const c of LOWER_CLUBS) {
        if (clubs.some((x) => x.country === 'Spain' && matchDef([c], x.name))) continue;
        db.exec('INSERT INTO club (name, full, short, city, stadium, capacity, comp_id, level, budget, wage_budget, kits, aliases, country) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)', [
          c.name, c.full, c.short, c.city, c.stadium, c.capacity, 4, c.level, Math.round(c.budgetM * 1e6), Math.round(wageBudgetFor(c.level, 2)), JSON.stringify({ home: c.home, away: c.away, style: c.style ?? null }), JSON.stringify([c.name, c.full, ...(c.aliases ?? [])]), 'Spain',
        ]);
        const id = Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
        for (const g of genSquad(rng, c.level, S, used)) insertPlayer(db, g, id, S, c.level, null, rng.int(1, 3));
        assignShirts(db, id);
      }
    }

    // jugadores
    const levelOf = new Map(clubs.map((c) => [dbClub.get(c.id)!, c.ovr ?? 65]));
    const write = playerWriter(db, S, seed, d.source ?? 'archivo');
    const seen = new Set<number>();
    for (const p of d.players) {
      if (seen.has(p.id)) continue;
      const owner = p.loanFrom != null ? dbClub.get(p.loanFrom) ?? null : null;
      const here = p.clubId != null ? dbClub.get(p.clubId) ?? null : null;
      if (here == null && owner == null) continue;
      seen.add(p.id);
      if (write.add(p, here, owner, levelOf.get(here ?? owner!) ?? 65)) estimated++;
      nPlayers++;
    }
    write.end();
    storeXIs(db, clubs);
    // valores de mercado que falten
    setValues(db, S, 'value IS NULL OR value <= 0');

    // entrenadores reales (y libres inventados para el mercado)
    for (const c of clubs) {
      const id = dbClub.get(c.id)!;
      const q = 48 + ((c.ovr ?? 65) - 68) * 1.8 + (c.prestigeInt ?? c.prestigeDom ?? 5) * 1.2 + (rng.next() - 0.5) * 8;
      const r = genCoachRatings(rng, q);
      const st = styleFromEa(c);
      const nat = nationCode(c.country);
      if (c.manager) insertCoach(db, { name: c.manager, nationality: nat, birth_year: S - rng.int(38, 64), ...r, formation: st.formation, style: JSON.stringify(st), club_id: id, wage: coachWage(coachOverall(r)), contract_end: S + rng.int(1, 3), origin: 'real' });
    }
    // clubes sin entrenador en los datos: uno inventado
    for (const c of db.rows<{ id: number; level: number; kits: string; country: string | null }>('SELECT id, level, kits, country FROM club WHERE id NOT IN (SELECT club_id FROM coach WHERE club_id IS NOT NULL)')) {
      const st = (JSON.parse(c.kits).style as CoachStyle | null) ?? { formation: '4-3-3', press: 50, line: 50, passing: 50, tempo: 50, width: 50 };
      const r = genCoachRatings(rng, 40 + (c.level - 60) * 1.6 + rng.next() * 10);
      const nat = c.country ? nationCode(c.country) : 'ES';
      insertCoach(db, { name: makeCoachName(rng, nat), nationality: nat, birth_year: S - rng.int(38, 64), ...r, formation: st.formation, style: JSON.stringify(st), club_id: c.id, wage: coachWage(coachOverall(r)), contract_end: S + rng.int(1, 3), origin: 'generado' });
    }
    seedFreeCoaches(db, rng, S, 30);

    // agentes libres inventados (el mercado necesita algo más que los clubes)
    const used = new Set<string>();
    for (let i = 0; i < 120; i++) {
      const pos = rng.pick(['GK', 'CB', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CM', 'CAM', 'LW', 'RW', 'ST', 'ST'] as Pos[]);
      insertPlayer(db, genPlayer(rng, pos, 56 + rng.next() * 16, rng.int(19, 34), S, used), null, S, 60, null, 0);
    }
    db.exec('INSERT INTO universe (id, name, seed, created_at, season, day, user_club_id, real_data) VALUES (?,?,?,?,?,?,NULL,?)', [crypto.randomUUID(), opt.name ?? 'Partida real', seed, new Date().toISOString(), S, 0, cfg.source]);
    setWorld(db, cfg);
    // plantillas cortas se completan; nivel real de cada club (media de sus 14 mejores)
    for (const c of db.rows<{ id: number; n: number }>('SELECT c.id, COUNT(p.id) AS n FROM club c LEFT JOIN player p ON p.club_id = c.id AND p.loan_ext IS NULL GROUP BY c.id')) {
      if (Number(c.n) < 20) {
        const before = Number(c.n);
        fillSquad(db, c.id, S, rng, false);
        generated += Math.max(0, db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM player WHERE club_id = ? AND loan_ext IS NULL', [c.id])[0]!.n - before);
      }
    }
    recomputeLevels(db);
    fitWages(db);
    for (const c of db.rows<{ id: number }>('SELECT DISTINCT club_id AS id FROM player WHERE club_id IS NOT NULL AND shirt IS NULL')) assignShirts(db, c.id);
    setSetting(db, 'revision', String(Number(getSetting(db, 'revision') ?? '0') + 1));
    buildFixtures(db, S, seed);
    buildEurope(db, S, seed, null);
    buildCups(db, S, seed);
    if (extra) expandWorld(db, extra, S, 0, seed);
    buildNations(db, S, seed);
  });
  return { clubs: clubs.length, players: nPlayers, estimated, generated };
}

function makeCoachName(rng: Rng, nat: string): string {
  // nombres inventados (no se usan nombres reales salvo los del archivo)
  const g = genPlayer(rng, 'CM', 60, 45, START_YEAR, new Set(), nat);
  return g.name;
}

/** Un club que ya paga más de lo que diría su nivel tiene, al menos, ese límite salarial (si no, no podrías ni renovar). */
export function fitWages(db: Db) {
  db.exec('UPDATE club SET wage_budget = MAX(wage_budget, COALESCE((SELECT CAST(SUM(wage) * 1.06 AS INTEGER) FROM player WHERE club_id = club.id AND retired = 0 AND loan_ext IS NULL), 0)) WHERE comp_id != 5');
}

/** Nivel de cada club = media de sus 14 mejores jugadores disponibles. */
export function recomputeLevels(db: Db) {
  const rows = db.rows<{ club_id: number; ovr: number }>('SELECT club_id, ovr FROM player WHERE club_id IS NOT NULL AND retired = 0 AND loan_ext IS NULL ORDER BY club_id, ovr DESC');
  const tops = new Map<number, number[]>();
  for (const r of rows) {
    const a = tops.get(r.club_id) ?? tops.set(r.club_id, []).get(r.club_id)!;
    if (a.length < 14) a.push(r.ovr);
  }
  for (const [id, a] of tops) db.exec('UPDATE club SET level = ? WHERE id = ?', [Math.round(a.reduce((x, y) => x + y, 0) / a.length), id]);
}
