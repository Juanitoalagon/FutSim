import { Match, PITCH_L } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const m = new Match(teams[0]!.team, teams[5]!.team, 42);
let lastEv = 0;
const snap = (label: string) => {
  const row = (tm: 0 | 1) => m.onPitch[tm].map((i) => { const p = m.P[i]!; return `${p.pos}:${m.ax(tm, p.x).toFixed(0)}/${m.ay(tm, p.y).toFixed(0)}`; }).join(' ');
  console.log(label, 'ball', m.bx.toFixed(1), m.by.toFixed(1), m.ball, 'owner', m.owner >= 0 ? m.P[m.owner]!.team : '-');
  console.log('  H', row(0)); console.log('  A', row(1));
};
for (let k = 0; k < 27000 && !m.finished; k++) {
  m.step();
  if (k % 1500 === 0) snap(`t=${(m.t / 60).toFixed(1)}`);
  while (lastEv < m.events.length) { const e = m.events[lastEv++]!; if (e.kind !== 'foul' && e.kind !== 'corner') console.log(e.min, e.kind, e.text, e.xg?.toFixed(2) ?? '', e.x !== undefined ? m.ax(e.team as 0 | 1, e.x).toFixed(0) : ''); }
  if (m.t > 900) break;
}
console.log(m.stats);
