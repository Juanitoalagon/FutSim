// ¿Qué se ve en «Lo importante»? uso: resumen.mjs plantillas.json N [min]
import { readFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
import { Scout, clipSeconds, clipTitle, gapText, pickClips } from '../src/core/director';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { teamsFor } = await import('../src/core/season');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const N = Number(process.argv[3] ?? 2), MIN = Number(process.argv[4] ?? 5); let secs = 0, nc = 0, dead = 0, deadStart = 0, tot = 0; const O: Record<string, number> = {};
for (const f of db.rows<any>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [N])) {
  const t = teamsFor(db, f), m: any = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed), nm: [string, string] = [t.home.name, t.away.name];
  if (N < 4) console.log(`\n${nm.join(' – ')}`);
  while (!m.finished) {
    const h = m.half, sc = new Scout(m); while (!sc.run(2000));
    const c = pickClips(sc.moments, m.stepN + 34, sc.end, MIN * 30 * 0.86); secs += clipSeconds(c) + 7; nc += c.length;
    let ci = 0, prev = m.stepN + 34, ev0 = 0;
    while (!m.finished && m.half === h) {
      m.step();
      const k = c[ci]; if (!k) continue;
      if (m.stepN === k.a) { O[k.org] = (O[k.org] ?? 0) + 1; if (m.ball === 'dead' && m.dead.t > 2) deadStart++; if (N < 4) { console.log(`   … ${gapText(sc.at(prev), sc.at(k.a), nm, m.events.slice(ev0)).join(' · ')}`); console.log(`${m.minute()} ${clipTitle(k, nm) ?? '—'}  (${((k.b - k.a) / 5).toFixed(0)} s, balón en ${m.bx.toFixed(0)},${m.by.toFixed(0)} ${m.ball})`); } ev0 = m.events.length; }
      if (m.stepN >= k.a && m.stepN <= k.b) { tot++; if (m.ball === 'dead') dead++; }
      if (m.stepN >= k.b) { if (N < 4) console.log(`      ${m.events.slice(ev0).map((e: any) => e.text).join(' / ')}  → acaba ${m.ball}${m.dead ? ' ' + m.dead.kind : ''}`); prev = k.b; ev0 = m.events.length; ci++; }
    }
  }
}
console.log(`\n${(secs / N / 60).toFixed(1)} min vistos, ${(nc / N).toFixed(1)} jugadas de ${(secs / nc).toFixed(0)} s, parado el ${(100 * dead / tot).toFixed(0)} %, empiezan con el juego parado ${deadStart}`, O);
