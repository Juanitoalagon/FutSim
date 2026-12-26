/** Pone al día una partida de antes de la 2.3, también con la temporada a medias. */
import { leagueDaysFor } from './calendar';
import { buildCups } from './cups';
import { nationCode } from './importer';
import { setupLower } from './lower';
import { buildNations } from './nations';
import { addNews } from './news';
import type { SquadsFile } from './realworld';
import { Rng, mixSeed } from './rng';
import type { Db } from './schema';
import { type FixtureRow, getUniverse, quickPlay } from './season';
import { roundRobin } from './world';
import { getWorld } from './worldcfg';

export function upgrade23(db: Db, squads: SquadsFile | null) {
  const u = getUniverse(db)!, S = u.season, day = u.day;
  // Escocia, Gales e Irlanda del Norte iban con Inglaterra
  if (squads) for (const p of squads.players) { const c = nationCode(p.nation); if (/^X[SWN]$/.test(c)) db.exec("UPDATE player SET nationality = ? WHERE origin = 'real' AND ext_id = ? AND nationality = 'GB'", [c, String(p.id)]); }
  const cur = db.rows('SELECT 1 FROM fixture WHERE season = ? LIMIT 1', [S]).length > 0;
  // tercera categoría: sus grupos, con lo que ya se habría jugado
  if (setupLower(db, S, u.seed) && cur && !db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id IN (4, 6) LIMIT 1', [S]).length) {
    const rng = new Rng(mixSeed(u.seed, S * 11 + 23));
    for (const g of [4, 6]) {
      const ids = db.rows<{ id: number }>('SELECT id FROM club WHERE comp_id = ? ORDER BY id', [g]).map((r) => r.id), rounds = roundRobin(ids, rng), days = leagueDaysFor(rounds.length, 1, 42);
      rounds.forEach((games, r) => { for (const [h, a] of games) db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed) VALUES (?,?,?,?,?,?,?)', [S, g, r + 1, days[r]!, h, a, Math.floor(rng.next() * 2 ** 31)]); });
    }
    const lv = new Map(db.rows<{ id: number; level: number }>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
    for (const f of db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id IN (4, 6) AND day <= ?', [S, day])) quickPlay(db, f, lv);
  }
  if (cur) {
    makeRoom(db, S, day);
    buildCups(db, S, u.seed, day);
    buildNations(db, S, u.seed, day);
  }
  const third = getWorld(db).third;
  addNews(db, 'club', 'Novedades de la versión 2.3', `Selecciones con parones, ${third ? 'Primera Federación, ' : ''}Supercopas, dinero por cada ronda de Copa, histórico del club y dorsales a mano. En el partido puedes ver al rival y tu entrenador responde a sus cambios. Las jornadas que caían en un parón han cambiado de fecha.`);
}
/** Pasa las jornadas que faltan a los fines de semana sin selecciones. Lo jugado y lo de hoy no se toca. */
export function makeRoom(db: Db, S: number, day: number) {
  // Europa: la jornada que caía en el parón de octubre
  if (day < 60) db.exec('UPDATE fixture SET day = 74 WHERE season = ? AND played = 0 AND day = 60 AND comp_id BETWEEN 10 AND 12', [S]);
  const comps = db.rows<{ c: number }>('SELECT DISTINCT comp_id AS c FROM fixture WHERE season = ? AND label IS NULL AND (comp_id IN (1, 2) OR (comp_id >= 100 AND comp_id < 300))', [S]).map((r) => r.c);
  for (const c of comps) {
    const left = db.rows<{ round: number }>('SELECT round FROM fixture WHERE season = ? AND comp_id = ? AND label IS NULL GROUP BY round HAVING SUM(played) = 0 AND MIN(day) > ? ORDER BY MIN(day)', [S, c, day]).map((r) => r.round);
    if (!left.length) continue;
    const off = c === 2 ? 1 : 0, last = Number(db.rows<{ d: number | null }>('SELECT MAX(day) AS d FROM fixture WHERE season = ? AND comp_id = ? AND (played = 1 OR day <= ?)', [S, c, day])[0]!.d ?? day);
    // desde el primer fin de semana al que se llega con dos días de descanso
    let from = 0;
    while (14 + 7 * from + off <= Math.max(day, last + 1)) from++;
    const days = leagueDaysFor(left.length, off, c === 2 ? 43 : 42, from);
    left.forEach((r, i) => db.exec('UPDATE fixture SET day = ? WHERE season = ? AND comp_id = ? AND round = ? AND label IS NULL', [days[i]!, S, c, r]));
  }
}
