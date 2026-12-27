// Qué cambia el tiempo: los mismos partidos con sol, lluvia, lluvia fuerte y nieve; y cómo juega el pase corto o largo en cada uno.
// uso: scripts/run.sh scripts/clima.ts <archivo.json> [N] [diluvio,nieve]
import { readFileSync } from 'node:fs';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate } from '../src/core/schema';
import { simulateMatch, setCalibration } from '../src/core/engine';
import { createRealUniverse, parseSquadsFile } from '../src/core/realworld';
import { teamsFor, type FixtureRow } from '../src/core/season';
import { CLIMA, type Clima } from '../src/core/weather';
setCalibration('real');
const sqlite3: any = await sqlite3InitModule(), db = wrapDb(new sqlite3.oo1.DB(':memory:'));
migrate(db); createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' });
const all = db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id'), N = Number(process.argv[3] ?? 80), solo = process.argv[4]?.split(','), cuenta: Record<string, number> = {};
const teams = all.map((f, i) => { if (i >= N) return null; const t = teamsFor(db, f); t.home.ai = t.away.ai = true; return t; });
import { weatherOf } from '../src/core/weather';
for (const f of all) { const c = weatherOf(db, f); cuenta[c] = (cuenta[c] ?? 0) + 1; }
console.log('liga entera:', JSON.stringify(cuenta));
for (const c of Object.keys(CLIMA) as Clima[]) {
  if (c === 'nubes' || (solo && !solo.includes(c))) continue;
  let x = 0, g = 0, s = 0, ok = 0, p = 0, en = 0, k = 0, ls = 0, lw = 0;
  for (let i = 0; i < N; i++) {
    const t = structuredClone(teams[i]!); t.home.clima = c;
    const r = simulateMatch(t.home, t.away, all[i]!.seed); g += r.hg + r.ag;
    for (const q of r.stats) { s += q.shots; x += q.xg; ok += q.passes_ok; p += q.passes; } en += r.stats[0].fouls + r.stats[1].fouls; k++;
    // el local, en corto contra en largo (la IA quieta para que no lo cambie)
    for (const [v, w] of [[25, 0], [75, 1]] as const) { const u = structuredClone(t); u.home.ai = false; u.home.tactic.instr.passing = v; const z = simulateMatch(u.home, u.away, all[i]!.seed + 7), pt = z.stats[0].xg - z.stats[1].xg; if (w) lw += pt; else ls += pt; }
  }
  console.log(`${c.padEnd(8)} goles ${(g / k).toFixed(2)}  xG ${(x / k).toFixed(2)}  tiros ${(s / k).toFixed(1)}  pase ${((ok / p) * 100).toFixed(1)}%  faltas ${(en / k).toFixed(1)}  dif. xG local: corto ${(ls / k).toFixed(2)} largo ${(lw / k).toFixed(2)}`);
}
