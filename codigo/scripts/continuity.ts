// Comprueba que nada se teletransporta: salto máximo del balón y de los jugadores entre pasos.
import { Match, DT } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(11);
const N = Number(process.argv[2] ?? 6);
let pj = 0, steps = 0; const bj: Record<string, number> = {}; const ex: string[] = [];
const spd = new Array(12).fill(0);
for (let g = 0; g < N; g++) {
  const m = new Match(teams[g]!.team, teams[g + 5]!.team, 100 + g);
  let px = m.P.map((p) => [p.x, p.y, p.on] as [number, number, boolean]), b = [m.bx, m.by], half = 1, st = 'dead';
  while (!m.finished) {
    m.step(); steps++;
    if (m.half !== half) { half = m.half; px = m.P.map((p) => [p.x, p.y, p.on]); b = [m.bx, m.by]; continue; }
    for (const p of m.P) { const q = px[p.i]!; if (p.on && q[2]) { const d = Math.hypot(p.x - q[0], p.y - q[1]); if (d > 2.3) { pj++; if (ex.length < 8) ex.push(`${m.minute()} ${p.info.short} ${d.toFixed(1)} ${st}->${m.ball} ${p.anim}`); } spd[Math.min(11, Math.floor(d / DT))]++; } }
    const d = Math.hypot(m.bx - b[0]!, m.by - b[1]!);
    if (d / DT > 36) { const k = `${st}->${m.ball}${m.dead ? ':' + m.dead.kind : ''}`; bj[k] = (bj[k] ?? 0) + 1; }
    st = m.ball + (m.flight ? ':' + m.flight.kind + ':' + m.flight.outcome : '');
    px = m.P.map((p) => [p.x, p.y, p.on]); b = [m.bx, m.by];
  }
}
console.log('saltos jugadores/partido', pj / N, 'balón', bj, ex);
console.log('velocidad m/s %', spd.map((x) => ((x / spd.reduce((a: number, b: number) => a + b)) * 100).toFixed(0)).join(' '));
