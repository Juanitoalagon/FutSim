// Marcaje al hombre: cuándo se pone, a quién y si sirve. uso: marcas.mjs plantillas.json N
import { readFileSync } from 'node:fs';
import { Match, TUNE, setCalibration } from '../src/core/engine';
import { BRAIN } from '../src/core/brain';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { teamsFor } = await import('../src/core/season');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
{ const t = JSON.parse(process.env.IA_TUNE ?? '{}'); for (const k in t) if (k in TUNE) (TUNE as any)[k] = t[k]; else (BRAIN as any)[k] = t[k]; }
const N = Number(process.argv[3] ?? 30); let teams = 0, dist = 0, nd = 0, ev = 0; let dos = 0, dn = 0, dd = 0, ds = 0; const dt: string[] = []; const jobs: Record<string, number[]> = {}; const who: Record<string, number> = {}; const res = { con: [0, 0, 0, 0, 0], sin: [0, 0, 0, 0, 0] };
for (const f of db.rows<any>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [N])) for (const mode of ['auto', 'no'] as const) {
  const t = teamsFor(db, f); for (const k of ['home', 'away'] as const) t[k].tactic = { ...t[k].tactic, instr: { ...t[k].tactic.instr, manMark: mode } };
  const m: any = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed); const seen = [null, null] as any[];
  while (!m.finished) { m.step(); for (const tm of [0, 1]) { const w = m.two[tm]; if (w) { ds += 0.2; if (m.ball === 'owned' && m.owner === w.to && m.ax(tm, m.bx) < 60) { dn++; const h = m.P[w.help]; dd += Math.hypot(h.x - m.bx, h.y - m.by); } } } for (const tm of [0, 1]) { const w = m.man[tm]; if (w && !seen[tm]) seen[tm] = w; if (w && m.possTeam !== tm && !m.dead && m.stepN % 5 === 0 && m.owner !== w.to) { const a = m.P[w.by], b = m.P[w.to]; const J = a.job === 'al hombre' ? 'al hombre' : a.job; if (m.ax(tm, b.x) < 60) { const D = Math.hypot(a.x - b.x, a.y - b.y); dist += D; nd++; (jobs[J] ??= [0, 0])[0]++; jobs[J]![1] += D; } } } }
  if (mode === 'auto') { dos += m.events.filter((e: any) => /^2 contra 1/.test(e.text)).length; for (const e of m.events) if (/^2 contra 1/.test(e.text) && dt.length < 14) dt.push(`${e.min} ${e.text}`); ev += m.events.filter((e: any) => e.kind === 'tactic' && /al hombre/.test(e.text)).length; for (const tm of [0, 1]) if (seen[tm]) { teams++; const b = m.P[seen[tm].to], a = m.P[seen[tm].by]; const k = `${a.info.short} (${a.pos}) a ${b.info.short} (${b.pos})`; who[k] = (who[k] ?? 0) + 1; } }
  const R = mode === 'auto' ? res.con : res.sin; R[0]! += m.score[0] + m.score[1]; R[1]! += m.stats[0].xg + m.stats[1].xg; R[2]! += m.stats[0].shots + m.stats[1].shots;
}
console.log(`${teams} de ${2 * N} equipos marcan a alguien · avisos ${(ev / N).toFixed(1)}/partido · distancia media ${(dist / nd).toFixed(1)} m`);
for (const k of ['con', 'sin'] as const) console.log(k, 'marcaje: goles', (res[k][0]! / N).toFixed(2), 'xG', (res[k][1]! / N).toFixed(2), 'tiros', (res[k][2]! / N).toFixed(1));
console.log(Object.entries(who).slice(0, 14).map(([k]) => k).join('\n'));
console.log(Object.entries(jobs).sort((a, b) => b[1][0]! - a[1][0]!).map(([k, v]) => `${k} ${(100 * v[0]! / nd).toFixed(0)}% a ${(v[1]! / v[0]!).toFixed(1)} m`).join(', '));
console.log(`dos contra uno: ${(dos / N).toFixed(2)}/partido, ${(ds / N / 120).toFixed(0)} min/partido puestos, el que ayuda a ${(dd / dn).toFixed(1)} m cuando la tiene`); console.log(dt.join('\n'));
