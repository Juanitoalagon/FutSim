// La liga entera, muchas veces, comparada con la real. uso: liga.mjs plantillas.json vueltas parte partes [ajuste.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
import { TILT, formKey } from '../src/core/realform';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { teamsFor, getClub } = await import('../src/core/season');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const K = Number(process.argv[3] ?? 1), part = Number(process.argv[4] ?? 0), parts = Number(process.argv[5] ?? 1);
if (process.argv[6]) { for (const k in TILT) delete TILT[k]; Object.assign(TILT, JSON.parse(readFileSync(process.argv[6], 'utf8'))); }
const T: Record<string, number[]> = {};
const fx = db.rows<any>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id');
for (let v = 0; v < K; v++) fx.forEach((f, i) => { if (i % parts !== part) return;
  const t = teamsFor(db, f), n = [getClub(db, f.home_id).name, getClub(db, f.away_id).name].map((x) => formKey(x) ?? x);
  const m: any = new Match({ ...t.home, ai: true, tilt: TILT[n[0]!] }, { ...t.away, ai: true, tilt: TILT[n[1]!] }, f.seed + v * 7919); while (!m.finished) m.step();
  for (const k of [0, 1]) { const r = (T[n[k]!] ??= [0, 0, 0, 0, 0, 0]); const a = m.score[k], b = m.score[1 - k]; r[0]++; r[1] += a; r[2] += b; r[3] += a > b ? 3 : a === b ? 1 : 0; r[4] += m.stats[k].xg; r[5] += m.stats[1 - k].xg; } });
writeFileSync(`/tmp/liga${part}.json`, JSON.stringify(T));
