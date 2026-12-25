// Qué deciden los entrenadores durante el partido. uso: gestion.mjs plantillas.json N
import { readFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { teamsFor } = await import('../src/core/season');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const N = Number(process.argv[3] ?? 60), A: Record<string, number> = {}, add = (k: string, v = 1) => { A[k] = (A[k] ?? 0) + v; }; let shown = 0;
for (const f of db.rows<any>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id DESC LIMIT ?', [N])) {
  const t = teamsFor(db, f), m: any = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed); const op = m.apply;
  m.apply = function (iv: any) { const a = this.advice(iv.team).find((x: any) => JSON.stringify(x.iv) === JSON.stringify(iv)); const r = op.call(this, iv); if (!r) { const k = a ? a.text.replace(/: .*| por .*|\d-\d.*/g, '').replace(/^(Meter|Cambiar|Quitar) a .*/, a.why.replace(/^\S+( \S+)? (va|está)/, '$2').replace(/\(.*/, '').slice(0, 60)) : 'otro'; add('q ' + (a?.kind ?? '') + ' ' + k); if (a?.kind !== 'sub' && shown++ < 14) console.log(this.minute(), this.score.join('-'), a?.text, '—', a?.why); } return r; };
  while (!m.finished) m.step();
  const r = m.result(); add('n'); add('g', r.hg + r.ag); add('subs', r.stats[0].subs + r.stats[1].subs); add('ros', r.stats[0].red + r.stats[1].red); add('rosca', r.events.filter((e: any) => e.kind === 'goal' && / rosca/.test(e.text)).length); add('falta', r.events.filter((e: any) => e.kind === 'goal' && / de falta/.test(e.text)).length); add('mala', r.events.filter((e: any) => e.kind === 'goal' && /pierna mala/.test(e.text)).length);
  for (const k of [0, 1]) { add('att ' + (m.tactic[k].instr.shapeAtt ?? 'base')); add('def ' + (m.tactic[k].instr.shapeDef ?? 'base')); }
}
console.log(Object.entries(A).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k}: ${(v / A.n!).toFixed(2)}`).join('\n'));
