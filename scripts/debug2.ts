import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const m = new Match(teams[0]!.team, teams[5]!.team, 42);
let lastOwner = -2, lastBall = '';
for (let k = 0; k < 1200 && !m.finished; k++) {
  m.step();
  const key = m.ball + ':' + m.owner;
  if (key !== lastBall) {
    lastBall = key;
    const o = m.owner >= 0 ? m.P[m.owner]! : null;
    const f = (m as any).flight;
    const near = o ? Math.min(...m.onPitch[1 - o.team].map((i) => Math.hypot(m.P[i]!.x - o.x, m.P[i]!.y - o.y))) : 0;
    console.log(m.t.toFixed(1), m.ball, o ? `${o.team}${o.pos} ax=${m.ax(o.team, o.x).toFixed(0)} y=${o.y.toFixed(0)} near=${near.toFixed(1)}` : '', f ? `${f.kind}->${f.outcome} to ${f.to>=0?m.P[f.to]!.pos:''} end ax=${m.ax(m.P[f.from]!.team, f.ex).toFixed(0)}` : '');
  }
  if (m.t > 200) break;
}
