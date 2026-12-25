// Muchas temporadas en segundos: resultados rápidos (sin motor) para vigilar mercado, edades, medias, dinero y tamaño.
// uso: scripts/run.sh scripts/largo.ts <archivo.json> [temporadas] [club corto]
import { readFileSync } from 'node:fs';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate } from '../src/core/schema';
import { createRealUniverse, parseSquadsFile } from '../src/core/realworld';
import * as G from '../src/core/game';
import { afterMatchDay, dailyUpdate, getUniverse, nextEventDay, quickPlay, type FixtureRow, seasonFinished } from '../src/core/season';

const sqlite3: any = await sqlite3InitModule();
const db = wrapDb(new sqlite3.oo1.DB(':memory:'));
migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 99, { country: 'Spain' });
const me = db.rows<{ id: number }>('SELECT id FROM club WHERE short = ?', [process.argv[4] ?? 'BET'])[0]!.id;
G.chooseClub(db, me);
const one = (q: string) => db.rows<any>(q)[0]!;
const show = (tag: string) => {
  const m = one('SELECT MAX(ovr) mx, SUM(ovr>=85) a, SUM(ovr>=80) b, SUM(ovr>=75) c, SUM(ovr>=70) d, COUNT(*) n, ROUND(AVG(2026 + 0 - birth_year),1) x FROM player WHERE retired=0 AND club_id IS NOT NULL');
  const sq = one('SELECT MIN(n) mn, MAX(n) mx FROM (SELECT COUNT(*) n FROM player WHERE club_id IS NOT NULL AND retired=0 AND loan_ext IS NULL GROUP BY club_id)');
  const u = getUniverse(db)!;
  const age = one(`SELECT ROUND(AVG(${u.season} - birth_year),1) x FROM player WHERE retired=0 AND club_id IS NOT NULL`).x;
  const lv = db.rows<any>('SELECT short, level, ROUND(budget/1e6) b FROM club WHERE comp_id = 1 ORDER BY level DESC');
  console.log(`${tag}: máx ${m.mx} ≥85 ${m.a} ≥80 ${m.b} ≥75 ${m.c} ≥70 ${m.d} n ${m.n} libres ${one('SELECT COUNT(*) n FROM player WHERE club_id IS NULL AND retired=0').n} edad ${age} plantillas ${sq.mn}-${sq.mx} | ${lv.slice(0, 5).map((c) => `${c.short}${c.level}/${c.b}M`).join(' ')} … ${lv.slice(-3).map((c) => `${c.short}${c.level}/${c.b}M`).join(' ')} | BD ${(one('PRAGMA page_count').page_count * 4096 / 1e6).toFixed(1)} MB`);
};
show('inicio');
for (let s = 0; s < Number(process.argv[3] ?? 6); s++) {
  const t0 = Date.now();
  for (let g = 0; g < 500; g++) {
    const u = getUniverse(db)!;
    if (seasonFinished(db, u)) break;
    const d = nextEventDay(db, u);
    if (d === null) { db.exec('UPDATE universe SET day = 335'); afterMatchDay(db, u.day); continue; }
    if (d > u.day) dailyUpdate(db, u.day, d);
    db.exec('UPDATE universe SET day = ?', [d]);
    const lv = new Map(db.rows<any>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
    for (const f of db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND day = ? AND played = 0', [u.season, d])) quickPlay(db, f, lv);
    afterMatchDay(db, d);
  }
  const u = getUniverse(db)!;
  const tr = db.rows<any>('SELECT kind, COUNT(*) n, ROUND(SUM(fee)/1e6) m, ROUND(MAX(fee)/1e6) mx FROM transfer WHERE season = ? AND day > 0 GROUP BY kind', [u.season]);
  const of = one(`SELECT COUNT(*) n FROM news WHERE kind='oferta' AND season=${u.season}`).n;
  const t1 = Date.now();
  const notes = G.nextSeason(db);
  show(`${u.season} (${t1 - t0} + ${Date.now() - t1} ms)`);
  console.log('   ', tr.map((t) => `${t.kind} ${t.n} (${t.m} M€, máx ${t.mx})`).join(', '), '| ofertas a ti', of, '|', notes.filter((n) => /campeón|Jugarás|Objetivo|salva/.test(n)).join(' · ').slice(0, 230));
}
