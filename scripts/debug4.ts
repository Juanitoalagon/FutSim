import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const m = new Match(teams[0]!.team, teams[5]!.team, 42);
let n = 0;
const mm = m as any;
while (!m.finished && n < 6) {
  m.step();
  if (m.ball === 'owned' && m.owner >= 0) {
    const o = m.P[m.owner]!;
    const ax = m.ax(o.team, o.x);
    if (ax > 80 && m.t > 120) {
      n++;
      console.log(`t=${m.t.toFixed(1)} carrier ${o.pos} team${o.team} at ax=${ax.toFixed(1)} ay=${m.ay(o.team, o.y).toFixed(1)} decideIn=${mm.decideIn.toFixed(2)}`);
      const def = m.onPitch[1 - o.team].map((i) => m.P[i]!).map((p) => `${p.pos}(${m.ax(o.team, p.x).toFixed(0)},${m.ay(o.team, p.y).toFixed(0)} t ${m.ax(o.team, p.tx).toFixed(0)},${m.ay(o.team, p.ty).toFixed(0)} v${Math.hypot(p.vx,p.vy).toFixed(1)})`).join(' ');
      const att = m.onPitch[o.team].map((i) => m.P[i]!).map((p) => `${p.pos}(${m.ax(o.team, p.x).toFixed(0)},${m.ay(o.team, p.y).toFixed(0)})`).join(' ');
      console.log('  DEF', def); console.log('  ATT', att);
      for (let k = 0; k < 60; k++) m.step();
    }
  }
}
