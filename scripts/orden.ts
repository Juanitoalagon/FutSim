// ¿Se ve ordenado? amontonamientos, idas y venidas, sitio de cada uno. uso: run.sh scripts/orden.ts archivo.json N
import { readFileSync } from 'node:fs';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter'; import { migrate } from '../src/core/schema';
import { Match, setCalibration } from '../src/core/engine'; import { createRealUniverse, parseSquadsFile } from '../src/core/realworld'; import { teamsFor, type FixtureRow } from '../src/core/season';
const sqlite3: any = await sqlite3InitModule(); const db = wrapDb(new sqlite3.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const N = Number(process.argv[3] ?? 6);
const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [N]);
const S = { f: 0, pa: 0, pd: 0, near: 0, own: 0, inv: 0, invN: 0, vinv: 0, tort: 0, tortN: 0, walk: 0, run: 0, n: 0, turn: 0, band: [0, 0, 0, 0, 0], own8: 0, zone: 0, zoneN: 0 };
for (const f of fx) {
  const t = teamsFor(db, f); const m: any = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed);
  const H = new Map<number, [number, number][]>();
  while (!m.finished) {
    m.step(); if (m.ball === 'dead') { H.clear(); continue; }
    if (m.stepN % 5) continue;
    const at = m.possTeam as 0 | 1, bx = m.ax(at, m.bx);
    for (const p of m.P) { if (!p.on || p.pos === 'GK') { H.delete(p.i); continue; } const h = H.get(p.i) ?? []; h.push([p.x, p.y]); if (h.length > 6) h.shift(); H.set(p.i, h);
      const v = Math.hypot(p.vx, p.vy); S.n++; S.band[v < 1 ? 0 : v < 2.5 ? 1 : v < 4 ? 2 : v < 6 ? 3 : 4]!++;
      if (h.length === 6) { let L = 0; for (let k = 1; k < 6; k++) L += Math.hypot(h[k]![0] - h[k - 1]![0], h[k]![1] - h[k - 1]![1]); const D = Math.hypot(h[5]![0] - h[0]![0], h[5]![1] - h[0]![1]); if (L > 5) { S.tort += L / Math.max(1, D) > 1.6 ? 1 : 0; S.tortN++; } } }
    if (bx > 78 || bx < 14) continue;
    S.f++;
    for (const tm of [0, 1] as const) {
      const O = m.onPitch[tm].map((i: number) => m.P[i]).filter((p: any) => p.pos !== 'GK');
      let c = 0; for (let i = 0; i < O.length; i++) for (let j = i + 1; j < O.length; j++) if (Math.hypot(O[i].x - O[j].x, O[i].y - O[j].y) < 6) c++;
      if (tm === at) S.pa += c; else S.pd += c;
      const slots = m.tactic[tm].slots; const row = (p: any) => slots[p.slot].row, co = (p: any) => slots[p.slot].col;
      for (let i = 0; i < O.length; i++) for (let j = 0; j < O.length; j++) { if (i === j) continue; const p = O[i], q = O[j];
        if (row(p) === row(q) && co(p) < co(q)) { S.invN++; if (m.ay(tm, p.y) > m.ay(tm, q.y) + 2) S.inv++; }
        if (row(p) <= 1 && row(q) >= 3 && co(p) >= 1 && co(p) <= 3) { S.zoneN++; if (m.ax(tm, p.x) > m.ax(tm, q.x) + 1) S.vinv++; } }
      if (tm === at) S.own8 += O.filter((p: any) => { const d = Math.hypot(p.x - m.bx, p.y - m.by); return d > 0.8 && d < 8 && p.i !== m.owner; }).length;
    }
    S.near += m.P.filter((p: any) => p.on && Math.hypot(p.x - m.bx, p.y - m.by) < 8).length;
  }
}
console.log(`parejas de compañeros a <6 m: atacando ${(S.pa / S.f).toFixed(2)}, defendiendo ${(S.pd / S.f).toFixed(2)} | a <8 m del balón ${(S.near / S.f).toFixed(2)} (compañeros del que la lleva ${(S.own8 / S.f).toFixed(2)})`);
console.log(`cruzados en su línea ${(100 * S.inv / S.invN).toFixed(1)} % | centrales por delante de medios ${(100 * S.vinv / S.zoneN).toFixed(1)} % | idas y venidas en 5 s ${(100 * S.tort / S.tortN).toFixed(1)} %`);
console.log('parado <1 / andando / trote / carrera / rápido:', S.band.map((x) => ((100 * x) / S.n).toFixed(0) + '%').join(' '));
