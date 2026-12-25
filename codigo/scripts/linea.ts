// ¿Aguanta la defensa? uso: linea.mjs plantillas.json N
import { readFileSync } from 'node:fs';
import { Match, TUNE, setCalibration } from '../src/core/engine';
import { BRAIN } from '../src/core/brain';
const N = Number(process.argv[3] ?? 20);
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { teamsFor } = await import('../src/core/season');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
{ const t = JSON.parse(process.env.IA_TUNE ?? '{}'); for (const k in t) if (k in TUNE) (TUNE as any)[k] = t[k]; else (BRAIN as any)[k] = t[k]; }

const A: Record<string, number> = {}; const add = (k: string, v = 1) => { A[k] = (A[k] ?? 0) + v; };
for (const f of db.rows<any>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [N])) {
  const t = teamsFor(db, f), m: any = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed);
  let was = -1;
  while (!m.finished) {
    m.step();
    if (m.ball !== 'owned' || m.owner < 0 || m.stepN % 5) { continue; }
    const c = m.P[m.owner], d = 1 - c.team, b = m.ax(d, c.x), by = m.ay(d, c.y);
    if (b < 22 || b > 62 || c.pos === 'GK') continue;
    const D = m.onPitch[d].map((i: number) => m.P[i]).filter((p: any) => p.pos !== 'GK'), sl = m.tactic[d].slots;
    const cb = D.filter((p: any) => sl[p.slot].row === 1 && sl[p.slot].col >= 1 && sl[p.slot].col <= 3);
    add('n');
    add('cerca', D.filter((p: any) => Math.hypot(m.ax(d, p.x) - b, m.ay(d, p.y) - by) < 6).length);
    if (cb.length > 1) { const x = cb.map((p: any) => m.ax(d, p.x)); add('central', 1); add('desnivel', Math.max(...x) - Math.min(...x)); if (Math.max(...x) - Math.min(...x) > 5) add('roto'); }
    const go = cb.filter((p: any) => ['presiona', 'persigue', 'contiene'].includes(p.job)); if (go.length) add('sale central');
    const ch = D.filter((p: any) => ['presiona', 'persigue', 'contiene', 'corta'].includes(p.job)); add('van', ch.length);
    if (go[0] && go[0].i !== was) add('salidas'); was = go[0]?.i ?? -1;
    const near = Math.min(...D.map((p: any) => Math.hypot(m.ax(d, p.x) - b, m.ay(d, p.y) - by))); add('dist', near);
  }
  add('g', m.score[0] + m.score[1]); add('xg', m.stats[0].xg + m.stats[1].xg); add('p'); add('sh', m.stats[0].shots + m.stats[1].shots); add('off', m.stats[0].offsides + m.stats[1].offsides);
}
const q = (a: string, b = 'n', d = 2) => (A[a]! / A[b]!).toFixed(d);
console.log(`rivales a <6 m del balón ${q('cerca')} · van a por él ${q('van')} · el más cercano a ${q('dist')} m · centrales: desnivel ${q('desnivel', 'central')} m, línea rota ${(100 * +q('roto', 'central', 3)).toFixed(0)} %, un central fuera ${(100 * +q('sale central', 'n', 3)).toFixed(0)} % (${q('salidas', 'p', 0)} salidas/partido) | goles ${q('g', 'p')} xG ${q('xg', 'p')} tiros ${q('sh', 'p', 1)} fueras de juego ${q('off', 'p', 1)}`);
