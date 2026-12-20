import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const m = new Match(teams[0]!.team, teams[5]!.team, 42);
const mm = m as any;
const og = mm.giveBall.bind(m);
let n = 0;
mm.giveBall = (p: any) => {
  const f = mm.flight;
  const ax = m.ax(p.team, p.x);
  if (ax > 82 && n < 25) {
    n++;
    const defs = m.onPitch[1 - p.team].map((i) => m.P[i]!).map((q) => ({ pos: q.pos, d: Math.hypot(q.x - p.x, q.y - p.y), ax: m.ax(p.team, q.x) })).sort((a, b) => a.d - b.d).slice(0, 3);
    console.log(`${m.minute()} ${p.pos} recibe ax=${ax.toFixed(0)} via ${f ? f.kind + '/' + f.outcome + ' de ' + m.P[f.from]!.pos + ' ps?' : m.ball}  cerca: ${defs.map((d) => `${d.pos} ${d.d.toFixed(1)}m(ax${d.ax.toFixed(0)})`).join(', ')}  línea=${m.offsideLine(p.team).toFixed(0)}`);
  }
  return og(p);
};
while (!m.finished && n < 25) m.step();
