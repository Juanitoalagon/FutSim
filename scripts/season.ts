import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate } from '../src/core/schema';
import * as G from '../src/core/game';
import * as Q from '../src/core/queries';
const sqlite3: any = await sqlite3InitModule();
const raw = new sqlite3.oo1.DB(':memory:');
const db = wrapDb(raw);
migrate(db);
let t0 = Date.now();
G.newGame(db, 12345);
console.log('universo creado', Date.now() - t0, 'ms', db.rows('SELECT COUNT(*) n FROM player')[0]);
const clubs = Q.clubList(db);
const zgz = clubs.find((c) => c.short === 'GET')!;
G.chooseClub(db, zgz.id);
const seasons = Number(process.argv[2] ?? 1);
for (let s = 0; s < seasons; s++) {
  t0 = Date.now();
  let matches = 0;
  for (let i = 0; i < 200; i++) {
    const r = G.advance(db, 'match');
    matches += r.played;
    if (r.stop === 'match') { G.simulateMine(db); matches += 1; continue; }
    if (r.stop === 'season') break;
  }
  const secs = (Date.now() - t0) / 1000;
  const t1 = Q.table(db, 1), t2 = Q.table(db, 2);
  console.log(`Temporada simulada: ${matches} partidos en ${secs.toFixed(1)} s`);
  console.log('LaLiga:', t1.slice(0, 5).map((r) => `${r.short} ${r.pts}`).join(', '), '…', t1.slice(-3).map((r) => `${r.short} ${r.pts}`).join(', '));
  console.log('Segunda:', t2.slice(0, 6).map((r) => `${r.short} ${r.pts}`).join(', '));
  const me = t1.find((r) => r.me) ?? t2.find((r) => r.me);
  console.log('Mi club:', me);
  console.log('Pichichi:', Q.leaders(db, 1, 'goals').slice(0, 3).map((l) => `${l.short} (${l.club}) ${l.v}`).join(', '));
  console.log('Copa:', Q.cupView(db).map((r) => `${r.name}:${r.games.length}`).join(' '));
  const fin = Q.cupView(db).at(-1)?.games[0];
  if (fin) console.log('Final:', fin.home.short, fin.hg, '-', fin.ag, fin.away.short, fin.hp !== null ? `(${fin.hp}-${fin.ap})` : '');
  console.log('Fichajes IA:', db.rows("SELECT COUNT(*) n FROM transfer WHERE kind = 'traspaso'")[0]);
  const notes = G.nextSeason(db);
  console.log(notes.join('\n'));
  console.log('nueva temporada', db.rows('SELECT season, day FROM universe')[0], 'jugadores', db.rows('SELECT COUNT(*) n FROM player WHERE retired = 0 AND club_id IS NOT NULL')[0]);
}
