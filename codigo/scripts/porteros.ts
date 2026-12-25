// ¿Se nota la altura del portero? Los mismos partidos con todos los porteros de una talla. uso: porteros.mjs plantillas.json N altura
import { readFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { readyTactic, toMatchPlayer, getClub, kitsOf } = await import('../src/core/season');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const H = Number(process.argv[4]), N = Number(process.argv[3]);
db.exec("UPDATE player SET height = ? WHERE positions LIKE 'GK%'", [H]);
const ids = db.rows<any>('SELECT id FROM club WHERE comp_id = 1 ORDER BY id').map((c) => c.id);
const mk = (id: number) => { const r = readyTactic(db, id), c = getClub(db, id), use = new Set([...r.tactic.slots.map((x: any) => x.pid), ...r.tactic.bench]); return { clubId: id, name: c.name, short: c.short, kit: kitsOf(c).home, tactic: r.tactic, squad: r.squad.filter((p) => use.has(p.id)).map((p) => toMatchPlayer(p)), coach: 65, ai: false }; };
let g = 0, xg = 0, cl = 0, hi = 0;
for (let k = 0; k < N; k++) {
  const m: any = new Match(mk(ids[k % 20]!), mk(ids[(k + 1 + (k % 19)) % 20]!), 9000 + k, { neutral: true });
  let last: any = null;
  while (!m.finished) { m.step(); const f = m.flight; if (f && f !== last) { last = f; if (f.outcome === 'claim') cl++; if (f.outcome === 'header' || f.outcome === 'clearwin' || f.outcome === 'claim') hi++; } }
  g += m.score[0] + m.score[1]; xg += m.stats[0].xg + m.stats[1].xg;
}
console.log(`${H} cm · ${N} partidos: goles ${(g / N).toFixed(2)} xG ${(xg / N).toFixed(2)} goles/xG ${(g / xg).toFixed(3)} · balones aéreos atrapados ${(cl / N).toFixed(2)} por partido (${((cl / hi) * 100).toFixed(0)} %)`);
