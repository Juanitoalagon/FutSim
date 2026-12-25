// ¿Se transporta alguien? Recorre partidos enteros paso a paso y apunta cualquier desplazamiento imposible.
// uso: saltos.mjs plantillas.json N
import { readFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { teamsFor } = await import('../src/core/season');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const N = Number(process.argv[3] ?? 20), A: Record<string, number> = {}, W: Record<string, number> = {}, ex: Record<string, string> = {}; const add = (k: string, v = 1, e = '') => { A[k] = (A[k] ?? 0) + 1; W[k] = Math.max(W[k] ?? 0, v); if (!ex[k]) ex[k] = e; };
let flips = 0, secs = 0, turn = 0;
for (const f of db.rows<any>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [N])) {
  const t = teamsFor(db, f), m: any = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, f.seed);
  while (!m.finished) {
    const P = m.P.map((p: any) => ({ x: p.x, y: p.y, on: p.on, vx: p.vx, vy: p.vy })), b = [m.bx, m.by, m.bz], st = m.ball, dk = m.dead?.kind, own = m.owner, fk = m.flight?.kind, half = m.half, out = m.flight?.outcome;
    m.step();
    for (const p of m.P) {
      const q = P[p.i]; if (!p.on) continue;
      if (!q.on) { add('entra un jugador lejos de la banda', Math.min(p.y, 68 - p.y)); continue; }
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d > 2.1) add(half !== m.half ? 'jugador: cambio de parte' : `jugador: ${dk ?? st}${p.pos === 'GK' ? ' portero' : ''}`, d, `${m.minute()} ${p.info.short} ${d.toFixed(1)}`);
      // tirones: cambia la velocidad más de lo que puede un futbolista (12 m/s²)
      const dv = Math.hypot(p.vx - q.vx, p.vy - q.vy) / 0.2; if (dv > 13 && half === m.half) add(`tirón ${p.pos === 'GK' ? 'portero' : p.anim ?? p.job}`, dv);
      const v0 = Math.hypot(q.vx, q.vy), v1 = Math.hypot(p.vx, p.vy); if (v0 > 2 && v1 > 2) { const c = (q.vx * p.vx + q.vy * p.vy) / v0 / v1; if (c < 0.3) turn++; }
      secs += 0.2;
    }
    const d = Math.hypot(m.bx - b[0], m.by - b[1]), key = `${st}${dk ? ' ' + dk : ''}${fk ? ' ' + fk : ''} → ${m.ball}${m.dead ? ' ' + m.dead.kind : ''}`;
    if (half === m.half) { if (d > 7.5) add('balón: ' + key, d, `${m.minute()} ${d.toFixed(1)}`); else if (st === 'dead' && m.ball === 'dead' && d > 3) add('balón colocado de golpe: ' + dk, d); else if (st === 'loose' && m.ball === 'owned' && d > 2) add('balón al pie de golpe: ' + key, d); else if (st === 'flight' && m.ball === 'owned' && d > 0 ) { const p = m.P[m.owner]; const g = Math.hypot(p.x - m.bx, p.y - m.by); if (g > 1.8) add('recibe a distancia: ' + key + (p.pos === 'GK' ? ' portero' : ''), g); } }
    if (Math.abs(m.bz - b[2]) > 3) add('altura del balón: ' + key, Math.abs(m.bz - b[2]));
  }
}
console.log(Object.keys(A).sort((x, y) => A[y]! - A[x]!).map((k) => `${(A[k]! / N).toFixed(1).padStart(7)}/partido  máx ${W[k]!.toFixed(1).padStart(5)}  ${k}   ${ex[k]}`).join('\n'));
console.log('giros bruscos por jugador y minuto', (turn / (secs / 60)).toFixed(2));
