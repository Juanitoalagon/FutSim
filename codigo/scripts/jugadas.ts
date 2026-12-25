// ¿Son variadas las jugadas? De dónde sale cada tiro y cómo se llega. uso: jugadas.mjs plantillas.json N
import { readFileSync } from 'node:fs';
import { Match, TUNE, setCalibration, setXgScale } from '../src/core/engine';
import { BRAIN } from '../src/core/brain';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { teamsFor } = await import('../src/core/season');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
{ const t = JSON.parse(process.env.IA_TUNE ?? '{}'); for (const k in t) if (k in TUNE) (TUNE as any)[k] = t[k]; else (BRAIN as any)[k] = t[k]; }

if (process.env.XGS) setXgScale(Number(process.env.XGS));
const N = Number(process.argv[3] ?? 40), O: Record<string, number> = {}, F: Record<string, number> = {}, C: Record<string, number> = {}, Z: Record<string, number> = {}, G: Record<string, number> = {}; const add = (o: Record<string, number>, k: string, v = 1) => { o[k] = (o[k] ?? 0) + v; };
const XO: Record<string, number[]> = {}, XF: Record<string, number[]> = {}, D: Record<string, number> = {};
let dA = 0, dO = 0, W = 0, tac = 0, fo = 0; const TK: Record<string, number> = {}; let lastFl = 0;
let shots = 0, runs = 0, goals = 0, xg = 0, off = 0, sh = 0, contras = 0, passes = 0, ok = 0; const t0 = Date.now();
for (const f of db.rows<any>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [N])) {
  const t = teamsFor(db, f), m: any = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed);
  let start = 'kickoff', at = 0, sx = 50, np = 0, last = '', from = -1, lf: any = null, tm = m.possTeam, maxB = 0, was = m.P.map(() => 0);
  while (!m.finished) {
    const wasDead = m.dead?.kind; m.step(); if (m.flash && m.flash.n !== lastFl) { lastFl = m.flash.n; add(TK, m.flash.text); }
    if (wasDead && !m.dead) { start = wasDead; at = m.t; np = 0; last = wasDead; tm = m.possTeam; sx = m.ax(tm, m.bx); }
    else if (m.possTeam !== tm) { const brief = m.t - at < 5; tm = m.possTeam; at = m.t; np = 0; sx = m.ax(tm, m.bx); start = brief && sx > 55 ? 'segunda jugada' : sx > 62 ? 'robo arriba' : sx > 38 ? 'robo en el medio' : 'robo atrás'; last = 'robo'; }
    for (const p of m.P) { if (p.run > 0 && was[p.i] <= 0) runs++; was[p.i] = p.run; }
    const l = m.flight; if (l && l !== lf) { lf = l; const p = m.P[l.from];
      if (l.kind === 'shot') { shots++; const secs = m.t - at, d = Math.hypot(105 - m.ax(p.team, l.sx), l.sy - 34), y = m.ay(p.team, l.sy);
        const how = l.head ? 'cabeza' : last === 'penalty' ? 'penalti' : d > 20 ? 'desde fuera' : m.ownSince !== undefined && m.t - m.ownSince > 2.6 ? 'jugada individual' : last;
        const org = start.startsWith('robo') ? (secs < 12 && sx < 66 && np <= 5 ? 'contra' : start) : secs < 7 ? start : 'elaborada'; if (org === 'contra') contras++;
        add(O, org); add(F, how); add(C, `${org}|${how}|${y < 26 ? 'izq' : y > 42 ? 'der' : 'centro'}`); (XO[org] ??= [0, 0])[0]++; XO[org]![1] += l.xg ?? 0; (XF[how] ??= [0, 0])[0]++; XF[how]![1] += l.xg ?? 0; add(D, d < 6 ? '0-6' : d < 11 ? '6-11' : d < 16.5 ? '11-16' : d < 22 ? '16-22' : d < 28 ? '22-28' : '28+'); add(Z, y < 26 ? 'izquierda' : y > 42 ? 'derecha' : 'centro'); if (l.outcome === 'goal') add(G, `${org} · ${how}`); }
      else { np++; last = l.kind === 'pass' ? (m.ax(p.team, l.ex) < m.ax(p.team, l.sx) - 2 ? 'pase atrás' : 'pase') : l.kind === 'through' ? (l.peak > 1.5 ? 'globo a la espalda' : 'pase al hueco') : l.kind === 'cross' ? 'centro' : l.kind; } }
    void from; void maxB;
  }
  for (const p of m.P) { dA += p.st.dribbles; dO += p.st.dribbles_ok; } if (m.walls) W += m.walls[0] + m.walls[1]; tac += m.stats[0].tackles + m.stats[1].tackles; fo += m.stats[0].fouls + m.stats[1].fouls;
  goals += m.score[0] + m.score[1]; xg += m.stats[0].xg + m.stats[1].xg; off += m.stats[0].offsides + m.stats[1].offsides; sh += m.stats[0].shots + m.stats[1].shots; passes += m.stats[0].passes + m.stats[1].passes; ok += m.stats[0].passes_ok + m.stats[1].passes_ok;
}
const show = (o: Record<string, number>, n = 12) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${(100 * v / Object.values(o).reduce((a, b) => a + b, 0)).toFixed(0)}%`).join(', ');
const H = (o: Record<string, number>) => { const t = Object.values(o).reduce((a, b) => a + b, 0); return Math.exp(-Object.values(o).reduce((s, v) => s + (v / t) * Math.log(v / t), 0)); };
console.log(`goles ${(goals / N).toFixed(2)} xG ${(xg / N).toFixed(2)} tiros ${(sh / N).toFixed(1)} fueras de juego ${(off / N).toFixed(1)} pases ${(passes / N).toFixed(0)} (${(100 * ok / passes).toFixed(0)} %) desmarques ${(runs / N).toFixed(0)} tiros de contra ${(contras / N).toFixed(1)} · ${((Date.now() - t0) / N).toFixed(0)} ms`);
console.log(`regates ${(dA / N).toFixed(1)} (${(100 * dO / dA).toFixed(0)} %) paredes ${(W / N).toFixed(1)} entradas ${(tac / N).toFixed(1)} faltas ${(fo / N).toFixed(1)}:`, Object.entries(TK).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join(', '));
console.log('origen:', show(O)); console.log('último toque:', show(F)); console.log('zona:', show(Z)); console.log(`variedad: ${H(C).toFixed(1)} jugadas distintas equivalentes; la más repetida: ${show(C, 5)}`); const sx2 = (o: Record<string, number[]>) => Object.entries(o).sort((a, b) => b[1][1]! - a[1][1]!).slice(0, 9).map(([k, v]) => `${k} ${(v[1]! / N).toFixed(2)} (${(v[0]! / N).toFixed(1)}×${(v[1]! / v[0]!).toFixed(2)})`).join(', ');
console.log('xG por origen:', sx2(XO)); console.log('xG por toque:', sx2(XF)); console.log('distancia:', show(D));
console.log('goles:', show(G, 14));
