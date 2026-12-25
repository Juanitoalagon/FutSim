// Prueba con datos reales: crea el mundo desde un archivo futsim-squads y simula temporadas.
// uso: scripts/run.sh scripts/realseason.ts <archivo.json> <país> [temporadas] [club corto]
import { readFileSync } from 'node:fs';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate } from '../src/core/schema';
import * as G from '../src/core/game';
import * as Q from '../src/core/queries';
import { createRealUniverse, parseSquadsFile, summarizeSquads } from '../src/core/realworld';
import { getWorld } from '../src/core/worldcfg';

const sqlite3: any = await sqlite3InitModule();
const db = wrapDb(new sqlite3.oo1.DB(':memory:'));
migrate(db);
const file = process.argv[2]!;
const country = process.argv[3] ?? 'Spain';
const seasons = Number(process.argv[4] ?? 1);
const pick = process.argv[5];
let t0 = Date.now();
const data = parseSquadsFile(readFileSync(file, 'utf8'));
const sum = summarizeSquads(data);
console.log('archivo:', sum.clubs, 'clubes', sum.players, 'jugadores', sum.withAttrs, 'con atributos;', sum.countries.map((c) => `${c.countryEs} (${c.leagues.map((l) => l.name + ' ' + l.clubs).join(', ')})`).join(' | '));
for (const w of sum.warnings) console.log('aviso:', w);
const r = createRealUniverse(db, data, 777, { country });
G.setDelegate(db, 'none');
console.log('mundo creado en', Date.now() - t0, 'ms', r, getWorld(db).l1, '/', getWorld(db).l2);
console.log('competiciones:', db.rows('SELECT id, name, kind, (SELECT COUNT(*) FROM club WHERE comp_id = competition.id) AS n FROM competition'));
const clubs = Q.clubList(db);
const me = (pick ? clubs.find((c) => c.short === pick) : null) ?? clubs[Math.floor(clubs.length / 2)]!;
G.chooseClub(db, me.id);
console.log('club elegido:', me.name, 'nivel', me.level);
console.log('entrenadores:', db.rows('SELECT c.name, cl.short, c.tactics, c.motivation, c.development, c.formation FROM coach c JOIN club cl ON cl.id = c.club_id WHERE cl.comp_id = 1 ORDER BY cl.level DESC LIMIT 6'));
console.log('cedidos fuera:', db.rows('SELECT COUNT(*) AS n FROM player WHERE loan_ext IS NOT NULL')[0], 'cedidos dentro:', db.rows('SELECT COUNT(*) AS n FROM player WHERE loan_from IS NOT NULL AND loan_ext IS NULL')[0]);
for (let s = 0; s < seasons; s++) {
  t0 = Date.now();
  let matches = 0;
  for (let i = 0; i < 400; i++) {
    const a = G.advance(db, 'match');
    matches += a.played;
    if (a.stop === 'match') {
      G.simulateMine(db);
      matches += 1;
      continue;
    }
    if (a.stop === 'season') break;
  }
  const secs = (Date.now() - t0) / 1000;
  const t1 = Q.table(db, 1), t2 = Q.table(db, 2);
  console.log(`\nTemporada ${s + 1}: ${matches} partidos con motor en ${secs.toFixed(1)} s`);
  console.log('1.ª:', t1.slice(0, 5).map((x) => `${x.short} ${x.pts}`).join(', '), '…', t1.slice(-3).map((x) => `${x.short} ${x.pts}`).join(', '));
  if (t2.length) console.log('2.ª:', t2.slice(0, 6).map((x) => `${x.short} ${x.pts}`).join(', '));
  console.log('Goleadores:', Q.leaders(db, 1, 'goals').slice(0, 5).map((l) => `${l.short} (${l.club}) ${l.v}`).join(', '));
  const g = db.rows<{ g: number; n: number }>('SELECT SUM(hg + ag) AS g, COUNT(*) AS n FROM fixture WHERE comp_id = 1 AND played = 1 AND label IS NULL AND stats IS NOT NULL')[0]!;
  console.log('goles/partido 1.ª:', (g.g / g.n).toFixed(2));
  const fx = db.rows<{ g: number; n: number }>('SELECT SUM(hg + ag) AS g, COUNT(*) AS n FROM fixture WHERE comp_id >= 100 AND played = 1')[0]!;
  if (fx.n) console.log('ligas extranjeras (rápidas):', fx.n, 'partidos,', (fx.g / fx.n).toFixed(2), 'goles/partido');
  const fc = db.rows<{ id: number; name: string }>("SELECT id, name FROM competition WHERE kind = 'foreign' LIMIT 3");
  for (const c of fc) {
    const t = Q.table(db, c.id);
    console.log(`  ${c.name}:`, t.slice(0, 4).map((x) => `${x.short} ${x.pts}`).join(', '));
  }
  const fin = Q.cupView(db).at(-1)?.games[0];
  if (fin) console.log('Final de Copa:', fin.home.short, fin.hg, '-', fin.ag, fin.away.short);
  console.log('Movimientos:', JSON.stringify(db.rows("SELECT season, kind, COUNT(*) n, ROUND(SUM(fee)/1e6) m, ROUND(MAX(fee)/1e6) mx FROM transfer GROUP BY season, kind")));
  for (const e of [10, 11, 12]) {
    const k = db.rows<any>("SELECT f.label, f.hg, f.ag, f.hp, f.ap, h.short AS h, a.short AS a FROM fixture f JOIN club h ON h.id = f.home_id JOIN club a ON a.id = f.away_id WHERE f.season = (SELECT season FROM universe) AND f.comp_id = ? AND f.round >= 14 ORDER BY f.round", [e]);
    console.log(e, 'liga:', Q.table(db, e).slice(0, 8).map((x) => `${x.short} ${x.pts}`).join(', '), '|', k.map((f) => `${f.label}: ${f.h} ${f.hg}-${f.ag} ${f.a}${f.hp !== null ? ` (${f.hp}-${f.ap})` : ''}`).join(' · '));
  }
  console.log('Presupuestos 1.ª (M€):', db.rows<any>('SELECT short, level, ROUND(budget/1e6) b, ROUND(wage_budget/1e6) w, (SELECT ROUND(SUM(wage)/1e6) FROM player WHERE club_id = club.id) s, (SELECT COUNT(*) FROM player WHERE club_id = club.id) n FROM club WHERE comp_id = 1 ORDER BY level DESC').map((c) => `${c.short} n${c.level} ${c.b}M ${c.s}/${c.w} x${c.n}`).join(', '));
  console.log('plantillas:', JSON.stringify(db.rows('SELECT MIN(n) mn, MAX(n) mx, AVG(n) av FROM (SELECT COUNT(*) n FROM player WHERE club_id IS NOT NULL AND retired=0 AND loan_ext IS NULL GROUP BY club_id)')), 'medias:', JSON.stringify(db.rows('SELECT MAX(ovr) mx, SUM(ovr>=85) a85, SUM(ovr>=80) a80, SUM(ovr>=75) a75, COUNT(*) n FROM player WHERE retired=0')), 'BD MB:', (Number(db.rows<any>('PRAGMA page_count')[0]!.page_count) * 4096 / 1e6).toFixed(1));
  t0 = Date.now();
  const notes = G.nextSeason(db);
  console.log('cambio de temporada', Date.now() - t0, 'ms');
  console.log(notes.slice(0, 8).join('\n'));
}
