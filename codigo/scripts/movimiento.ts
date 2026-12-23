// Cómo se mueven: velocidades, cambios de sentido, línea defensiva y distancia entre líneas.
// uso: scripts/run.sh scripts/movimiento.ts <archivo.json> [N]
import { readFileSync } from 'node:fs';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate } from '../src/core/schema';
import { MOVE, Match, setCalibration } from '../src/core/engine';
import { createRealUniverse, parseSquadsFile } from '../src/core/realworld';
import { teamsFor, type FixtureRow } from '../src/core/season';
const sqlite3: any = await sqlite3InitModule();
const db = wrapDb(new sqlite3.oo1.DB(':memory:'));
migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' });
setCalibration('real');
const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [Number(process.argv[3] ?? 6)]);
Object.assign(MOVE, JSON.parse(process.argv[4] ?? '{}'));
const modo: Record<string, [number, number]> = {};
const band = [0, 0, 0, 0, 0]; let n = 0, dist = 0, turns = 0, accHi = 0, tj = 0, tjN = 0;
let back = 0, backN = 0, len = 0, wid = 0, sh = 0, mins = 0, dead = 0, steps = 0, stopgo = 0;
const hold: number[] = []; let flips = 0;
for (const f of fx) {
  const t = teamsFor(db, f);
  const m = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed);
  const H = new Map<number, { x: number; y: number; vx: number; vy: number; tx: number; ty: number; h: [number, number][] }>();
  while (!m.finished) {
    m.step(); steps++;
    if (m.ball === 'dead') { dead++; H.clear(); continue; }
    for (const p of m.P) {
      if (!p.on || p.pos === 'GK') continue;
      const q = H.get(p.i);
      const v = Math.hypot(p.vx, p.vy);
      n++; dist += v * 0.2;
      const u = (m as any).urg[p.i], md = m.owner === p.i ? 'balón' : u > 0 ? (p.ch ? 'presión' : p.run > 0 ? 'desmarque' : 'recibe') : p.team === m.possTeam ? 'coloca-ataque' : 'coloca-defensa';
      const q0 = (modo[md] ??= [0, 0]); q0[0]++; q0[1] += v;
      band[v < 2 ? 0 : v < 4 ? 1 : v < 5.5 ? 2 : v < 7 ? 3 : 4]!++;
      const h = q?.h ?? [];
      h.push([p.vx, p.vy]); if (h.length > 5) h.shift();
      if (q) {
        const a = Math.hypot(p.vx - q.vx, p.vy - q.vy) / 0.2; if (a > 5) accHi++;
        const d = Math.hypot(p.tx - q.tx, p.ty - q.ty); tjN++; if (d > 4) tj++;
        const o = h[0]!; const vo = Math.hypot(...o);
        if (h.length === 5 && v > 2 && vo > 2 && (o[0] * p.vx + o[1] * p.vy) / v / vo < -0.3) turns++;
      }
      H.set(p.i, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, tx: p.tx, ty: p.ty, h });
    }
    if (steps % 10 === 0) for (const tm of [0, 1] as const) {
      const O = m.P.filter((p) => p.on && p.team === tm && p.pos !== 'GK');
      const D = O.filter((p) => ['CB', 'LB', 'RB'].includes(p.pos)).map((p) => m.absX(tm, p.x));
      if (m.possTeam !== tm && D.length > 2) { const a = D.reduce((x, y) => x + y, 0) / D.length; back += Math.sqrt(D.reduce((x, y) => x + (y - a) ** 2, 0) / D.length); backN++;
        const xs = O.map((p) => p.x), ys = O.map((p) => p.y); len += Math.max(...xs) - Math.min(...xs); wid += Math.max(...ys) - Math.min(...ys); }
    }
  }
  mins += m.t / 60;
}
const pc = (x: number) => ((x / n) * 100).toFixed(1) + '%';
console.log('andar <2', pc(band[0]!), 'trote 2-4', pc(band[1]!), 'carrera 4-5,5', pc(band[2]!), 'alta 5,5-7', pc(band[3]!), 'esprint >7', pc(band[4]!));
console.log('km/jugador (balón en juego)', (dist / (fx.length * 20) / 1000).toFixed(1), 'media m/s', (dist / n / 0.2).toFixed(2));
console.log('media vuelta en 1 s:', pc(turns), ' por jugador y minuto', (turns / n * 300).toFixed(2), '| acel >5', pc(accHi), '| objetivo salta >4 m', ((tj / tjN) * 300).toFixed(1), 'por min');
console.log('línea defensiva: desviación', (back / backN).toFixed(1), 'm | bloque', (len / backN).toFixed(0), 'x', (wid / backN).toFixed(0), 'm | muerto', ((dead / steps) * 100).toFixed(0) + '%');
console.log(Object.entries(modo).map(([k, [c, v]]) => `${k} ${((c / n) * 100).toFixed(0)}% a ${(v / c).toFixed(1)}`).join(' | '));
