// Reparto de notas por puesto en N partidos con plantillas reales. uso: scripts/run.sh scripts/notas.ts <archivo.json> [N]
import { readFileSync } from 'node:fs';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate } from '../src/core/schema';
import { setCalibration, simulateMatch } from '../src/core/engine';
import { createRealUniverse, parseSquadsFile } from '../src/core/realworld';
import { teamsFor, type FixtureRow } from '../src/core/season';
const sqlite3: any = await sqlite3InitModule();
const db = wrapDb(new sqlite3.oo1.DB(':memory:'));
migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' });
setCalibration('real');
const by: Record<string, number[]> = {};
const quiet: number[] = [];
let best = 0;
const top: string[] = [];
const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [Number(process.argv[3] ?? 60)]);
for (const f of fx) {
  const t = teamsFor(db, f);
  const r = simulateMatch({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed);
  for (const p of r.players) {
    if (p.st.minutes < 60) continue;
    (by[p.st.pos] ??= []).push(p.st.rating);
    if (!p.st.goals && !p.st.assists) quiet.push(p.st.rating);
    if (p.st.rating >= 9.5) { best++; if (top.length < 12) top.push(`${p.st.pos} ${p.st.rating.toFixed(1)} g${p.st.goals} a${p.st.assists} pc${p.st.key_passes} ent${p.st.tackles_ok} int${p.st.interceptions} desp${p.st.clearances} reg${p.st.dribbles_ok} pas${p.st.passes_ok}/${p.st.passes}`); }
  }
}
const q = (a: number[], k: number) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) * k)]!.toFixed(1);
for (const [k, a] of Object.entries(by)) console.log(k.padEnd(4), a.length, 'media', (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), 'p10', q(a, 0.1), 'p50', q(a, 0.5), 'p90', q(a, 0.9), 'p99', q(a, 0.99));
console.log('sin gol ni asistencia: p50', q(quiet, 0.5), 'p90', q(quiet, 0.9), 'p99', q(quiet, 0.99), 'máx', q(quiet, 1));
console.log('notas ≥ 9,5 por partido:', (best / fx.length).toFixed(2), '\n' + top.join('\n'));
