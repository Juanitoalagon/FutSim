/**
 * Archivo adicional de plantillas: ligas completas (Portugal, Championship, Turquía), el resto de clubes europeos,
 * clubes de fuera de Europa, las figuras de las demás ligas y los jugadores de Primera Federación.
 * Se aplica a una partida nueva o a una en marcha sin tocar tu equipo ni lo que ya se ha jugado.
 */
import { leagueDaysFor } from './calendar';
import { styleFromEa } from './coach';
import { genPlayer, marketValue, marketWage } from './generate';
import { norm } from './importer';
import { fitWages, kitsOfFile, playerWriter, shortCode, type SqClub, type SqPlayer } from './realworld';
import { Rng, mixSeed } from './rng';
import type { Pos } from './attributes';
import type { Db } from './schema';
import { type FixtureRow, fillSquad, quickPlay } from './season';
import { assignShirts } from './shirts';
import { ensureCoaches } from './coach';
import { START_YEAR, insertPlayer, leagueRounds, wageBudgetFor } from './world';
import { countryEs, leagueBaseName } from './worldcfg';
import { MINI, WORLD, ensureWorldClubs } from './worldclubs';

/** liga: con calendario · eu: clubes europeos sin liga · world: resto del mundo · mini: solo sus figuras. */
export type ExtraClub = SqClub & { set: 'liga' | 'eu' | 'world' | 'mini'; as?: string };
/** [nombre, puesto, edad, altura, país, dorsal, media, partidos, goles, asistencias, pie] */
export type ThirdPlayer = [string, string, number, number | null, string, number | null, number, number, number, number, string?];
export interface ExtraFile {
  format: 'futsim-extra';
  version: number;
  extracted?: string;
  clubs: ExtraClub[];
  players: SqPlayer[];
  third?: { name: string; aliases?: string[]; players: ThirdPlayer[] }[];
}
export function parseExtra(text: string): ExtraFile {
  let d: ExtraFile;
  try { d = JSON.parse(text) as ExtraFile; } catch { throw new Error('El archivo no es un JSON válido.'); }
  if (d?.format !== 'futsim-extra' || !Array.isArray(d.clubs) || !Array.isArray(d.players)) throw new Error('No es un archivo adicional de FutSim.');
  return d;
}

/** Junta dos archivos adicionales (por ejemplo, uno solo con Primera Federación y otro con las ligas): manda el último. */
export function mergeExtra(a: ExtraFile | null, b: ExtraFile): ExtraFile {
  if (!a) return b;
  const cl = new Set(b.clubs.map((c) => c.id)), pl = new Set(b.players.map((p) => p.id)), th = new Set((b.third ?? []).map((t) => norm(t.name)));
  const clubs = a.clubs.filter((c) => !cl.has(c.id)), keep = new Set(clubs.map((c) => c.id));
  return { ...b, clubs: [...clubs, ...b.clubs], players: [...a.players.filter((p) => (p.clubId == null || keep.has(p.clubId)) && !pl.has(p.id)), ...b.players], third: [...(a.third ?? []).filter((t) => !th.has(norm(t.name))), ...(b.third ?? [])] };
}

export interface ExpandReport { leagues: string[]; clubs: number; players: number; third: number; free: number }
/** Media aproximada unos años después: los jóvenes se acercan a su potencial y los veteranos bajan. */
const grown = (o: number, pot: number | null | undefined, age: number, years: number) => {
  let v = o;
  for (let y = 0; y < years; y++) { const g = age + y; v += g < 24 ? Math.max(0, ((pot ?? o + 3) - v) * 0.3) : g >= 31 ? -1 : 0; }
  return Math.round(v);
};
const tierOf = (l: string) => Number(l.match(/\((\d)\)\s*$/)?.[1] ?? 1);

export function expandWorld(db: Db, x: ExtraFile, S: number, day: number, seed: number): ExpandReport {
  const rng = new Rng(mixSeed(seed, 2424)), rep: ExpandReport = { leagues: [], clubs: 0, players: 0, third: 0, free: 0 };
  ensureWorldClubs(db, S, seed);
  const me = db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m ?? -1;
  const byExt = new Map(db.rows<{ id: number; e: string }>('SELECT id, ext_id AS e FROM club WHERE ext_id IS NOT NULL').map((c) => [c.e, c.id]));
  const pool = new Map(db.rows<{ id: number; name: string }>('SELECT id, name FROM club WHERE comp_id IN (5, 15)').map((c) => [norm(c.name), c.id]));
  const known = new Set(db.rows<{ e: string }>("SELECT ext_id AS e FROM player WHERE ext_id IS NOT NULL AND origin = 'real'").map((r) => r.e));
  const squads = new Map<number, SqPlayer[]>();
  // las edades del archivo son de la primera temporada: si la partida va por delante, han pasado los años
  const late = S - START_YEAR;
  for (const p0 of x.players) if (p0.clubId != null && (!late || (p0.age ?? 25) + late <= 37)) { const p = late ? { ...p0, age: (p0.age ?? 25) + late, ovr: grown(p0.ovr, p0.pot, p0.age ?? 25, late) } : p0; const k = p0.clubId; (squads.get(k) ?? squads.set(k, []).get(k)!).push(p); }
  const writer = playerWriter(db, S, seed ^ 0x2424, 'fifaindex.com');
  const touched: number[] = [], fresh: { id: number; mini: boolean }[] = [];

  // ligas con calendario que aún no están
  const comps = new Map<number, number>(), leagues = new Map<number, ExtraClub[]>();
  for (const c of x.clubs) if (c.set === 'liga') (leagues.get(c.lg) ?? leagues.set(c.lg, []).get(c.lg)!).push(c);
  for (const [lg, list] of leagues) {
    const f = list[0]!, tier = tierOf(f.league);
    // si esa liga ya se juega (o es la del país en el que juegas), no se toca
    if (list.length < 10 || db.rows('SELECT 1 FROM competition WHERE ext_id = ? OR (id IN (1, 2) AND country = ?)', [lg, f.country]).length) continue;
    const id = Math.max(99, ...db.rows<{ id: number }>('SELECT id FROM competition WHERE id BETWEEN 100 AND 299').map((r) => r.id)) + 1, nm = leagueBaseName(f.league, f.country);
    db.exec("INSERT INTO competition (id, code, name, short, kind, tier, country, ext_id) VALUES (?,?,?,?,'foreign',?,?,?)", [id, `F${lg}`, `${nm} (${countryEs(f.country)})`, nm, tier, f.country, lg]);
    comps.set(lg, id);
    rep.leagues.push(nm);
  }

  const place = (c: ExtraClub, comp: number): number => {
    const old = byExt.get(String(c.id)) ?? (c.as ? pool.get(norm(c.as)) : undefined) ?? pool.get(norm(c.name));
    const kits = JSON.stringify({ ...kitsOfFile(c), style: styleFromEa(c) }), lvl = c.ovr ?? 68;
    if (old !== undefined) {
      // el que ya estaba inventado: mismo club, con sus datos y (luego) sus jugadores
      const was = db.rows<{ kits: string }>('SELECT kits FROM club WHERE id = ?', [old])[0]!;
      db.exec('UPDATE club SET comp_id = ?, ext_id = ?, stadium = COALESCE(?, stadium), capacity = COALESCE(?, capacity), kits = ?, country = ? WHERE id = ?', [comp, String(c.id), c.stadium ?? null, c.capacity ?? null, c.as ? JSON.stringify({ ...(JSON.parse(was.kits) as object), style: styleFromEa(c) }) : kits, c.country, old]);
      return old;
    }
    const used = new Set(db.rows<{ s: string }>('SELECT short AS s FROM club WHERE comp_id = ?', [comp]).map((r) => r.s));
    db.exec('INSERT INTO club (name, full, short, city, stadium, capacity, comp_id, level, budget, wage_budget, kits, aliases, country, ext_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [
      c.name, c.name, shortCode(c.name, used), countryEs(c.country), c.stadium ?? 'Estadio municipal', c.capacity ?? 15000, comp, lvl, c.budget ?? Math.round(2e6 * Math.exp((lvl - 65) * 0.18)), Math.round(wageBudgetFor(lvl, 1) * 0.6), kits, JSON.stringify([c.name]), c.country, String(c.id),
    ]);
    const id = Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
    fresh.push({ id, mini: comp === MINI });
    return id;
  };
  for (const c of x.clubs) {
    const comp = c.set === 'liga' ? comps.get(c.lg) : c.set === 'eu' ? (db.rows('SELECT 1 FROM competition WHERE id = 5').length ? 5 : undefined) : c.set === 'world' ? WORLD : MINI;
    if (comp === undefined) continue;
    // los de una liga que ya está en la partida (o el tuyo) se quedan como están
    const ext = byExt.get(String(c.id));
    if (ext !== undefined) continue;
    const list = (squads.get(c.id) ?? []).filter((p) => !known.has(String(p.id)));
    if (!list.length) continue;
    const id = place(c, comp);
    if (id === me) continue;
    if (comp !== MINI && list.length < 16) swapMade(db, id, list); else clearMade(db, id);
    for (const p of list) { known.add(String(p.id)); writer.add(p, id, null, c.ovr ?? 68); rep.players++; }
    if (comp === MINI) db.exec('UPDATE club SET prestige = ?, rival = ? WHERE id = ?', [list.length, null, id]);
    touched.push(id);
    rep.clubs++;
  }
  // sin equipo de verdad: agentes libres (van al final, para que nadie se los lleve al completar plantillas)
  const free = x.players.filter((p) => p.clubId == null && p.loanFrom == null && !known.has(String(p.id)));
  writer.end();
  setValues(db, S, 'club_id IS NOT NULL AND (value IS NULL OR value <= 0)');
  db.exec(`UPDATE club SET rival = (SELECT group_concat(nationality) FROM player WHERE club_id = club.id) WHERE comp_id = ${MINI} AND rival IS NULL`);

  // Primera Federación: los de verdad en lugar de los inventados
  if (x.third) {
    const clubs = db.rows<{ id: number; name: string; full: string; level: number }>("SELECT id, name, full, level FROM club WHERE country = 'Spain' AND (ext_id IS NULL OR comp_id IN (4, 6, 7))");
    for (const t of x.third) {
      const names = new Set([t.name, ...(t.aliases ?? [])].map(norm)), c = clubs.find((k) => names.has(norm(k.name)) || names.has(norm(k.full)));
      if (!c || c.id === me) continue;
      clearMade(db, c.id);
      const used = new Set<string>();
      for (const [name, pos, a0, h, nat, num, o0, , goals, assists, foot] of t.players) {
        const age = a0 + late, ovr = grown(o0, null, a0, late);
        if (age > 37 && late) continue;
        // si ya está en la partida (ha fichado por otro, o venía en las plantillas), no se duplica
        const p0 = pos as Pos, g = genPlayer(rng, p0, ovr, age, S, used, nat);
        if (db.rows('SELECT 1 FROM player WHERE origin = ? AND (name = ? OR short = ?) AND ABS(birth_year - ?) <= 1 LIMIT 1', ['real', name, name, S - age]).length) continue;
        g.name = name;
        if (h) { g.height = h; g.weight = Math.max(60, h - 106); }
        if (foot) g.foot = foot === 'I' ? 'I' : 'D';
        // quien marca o asiste más de lo normal, lo nota en sus atributos
        if (p0 !== 'GK') { const G = Math.min(8, goals), A = Math.min(7, assists); g.attrs.finishing = Math.min(80, g.attrs.finishing + G); g.attrs.positioning = Math.min(80, g.attrs.positioning + G); g.attrs.vision = Math.min(80, g.attrs.vision + A); g.attrs.crossing = Math.min(80, g.attrs.crossing + A); }
        const id = insertPlayer(db, { ...g, wage: marketWage(g.ovr, age, c.level) }, c.id, S, c.level, num, rng.int(1, 3));
        db.exec("UPDATE player SET origin = 'real', source = 'besoccer.com', short = ? WHERE id = ?", [name, id]);
        rep.third++;
      }
      touched.push(c.id);
    }
  }

  // plantillas cortas, niveles, dorsales y entrenadores
  for (const id of touched) {
    const comp = db.rows<{ c: number }>('SELECT comp_id AS c FROM club WHERE id = ?', [id])[0]!.c, mini = comp === MINI;
    if (!mini) fillSquad(db, id, S, rng, false);
    const top = db.rows<{ o: number }>('SELECT ovr AS o FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL ORDER BY ovr DESC LIMIT 14', [id]).map((r) => r.o);
    if (top.length) db.exec('UPDATE club SET level = ? WHERE id = ?', [Math.round(top.reduce((a, b) => a + b, 0) / top.length) - (mini ? 3 : 0), id]);
    assignShirts(db, id);
  }
  ensureCoaches(db, rng.int(1, 1e9), S);
  fitWages(db);

  // calendario de las ligas nuevas, con lo que ya se habría jugado
  if (day > 0 || comps.size) {
    const lv = new Map(db.rows<{ id: number; level: number }>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
    for (const comp of comps.values()) {
      if (db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = ? LIMIT 1', [S, comp]).length) continue;
      const ids = db.rows<{ id: number }>('SELECT id FROM club WHERE comp_id = ? ORDER BY id', [comp]).map((r) => r.id);
      if (ids.length < 4) continue;
      const rounds = leagueRounds(ids, rng), days = leagueDaysFor(rounds.length, 0, 42);
      rounds.forEach((g, r) => { for (const [h, a] of g) db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed) VALUES (?,?,?,?,?,?,?)', [S, comp, r + 1, days[r]!, h, a, Math.floor(rng.next() * 2 ** 31)]); });
      for (const f of db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND day <= ? AND played = 0', [S, comp, day])) quickPlay(db, f, lv);
    }
  }
  if (free.length) {
    const w = playerWriter(db, S, seed ^ 0x3535, 'fifaindex.com');
    for (const p of free) {
      const age = (p.age ?? 30) + late;
      if (late && age > 38) continue;
      w.add({ ...p, age, ovr: grown(p.ovr, p.pot, p.age ?? 30, late), wage: null, number: null }, null, null, 68);
      rep.free++;
    }
    w.end();
    db.exec("UPDATE player SET contract_end = ? WHERE club_id IS NULL AND origin = 'real' AND retired = 0 AND loan_ext IS NULL", [S]);
    setValues(db, S, "club_id IS NULL AND origin = 'real' AND retired = 0 AND (value IS NULL OR value <= 0)");
  }
  void fresh;
  return rep;
}

/** Valor de mercado de quien no lo trae en el archivo. */
export function setValues(db: Db, S: number, where: string) {
  for (const p of db.rows<{ id: number; ovr: number; pot: number; birth_year: number; positions: string }>(`SELECT id, ovr, pot, birth_year, positions FROM player WHERE ${where}`)) db.exec('UPDATE player SET value = ? WHERE id = ?', [marketValue(p.ovr, p.pot, S - p.birth_year, p.positions.split(',')[0] as Pos), p.id]);
}
/** De un club solo se conocen unos cuantos: cada uno ocupa el sitio del inventado de su línea que más se le parece. */
function swapMade(db: Db, club: number, list: SqPlayer[]) {
  const line = (p: string) => (p === 'GK' ? 0 : /B$/.test(p) ? 1 : /M$/.test(p) ? 2 : 3);
  const made = db.rows<{ id: number; ovr: number; positions: string }>("SELECT id, ovr, positions FROM player WHERE club_id = ? AND origin != 'real' AND retired = 0 AND loan_from IS NULL", [club]);
  for (const p of list) {
    const l = line(p.pos[0] ?? 'CM'), c = made.filter((m) => line(m.positions.split(',')[0]!) === l).sort((a, b) => Math.abs(a.ovr - p.ovr) - Math.abs(b.ovr - p.ovr))[0];
    if (!c) continue;
    made.splice(made.indexOf(c), 1);
    db.exec('UPDATE player SET retired = 1, club_id = NULL, shirt = NULL WHERE id = ?', [c.id]);
  }
}
/** Quita a los inventados de un club: los que ya han jugado se retiran (sus números siguen en el historial) y el resto se borra. */
function clearMade(db: Db, club: number) {
  const mine = `club_id = ${club} AND origin != 'real' AND loan_from IS NULL AND id NOT IN (SELECT player_id FROM transfer)`;
  db.exec(`DELETE FROM player WHERE ${mine} AND id NOT IN (SELECT player_id FROM pmatch) AND id NOT IN (SELECT player_id FROM pseason) AND id NOT IN (SELECT player_id FROM nstat) AND id NOT IN (SELECT player_id FROM award)`);
  db.exec(`UPDATE player SET retired = 1, club_id = NULL, shirt = NULL WHERE club_id = ${club} AND origin != 'real' AND loan_from IS NULL`);
}
