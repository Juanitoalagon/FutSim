import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const m = new Match(teams[0]!.team, teams[5]!.team, 42);
const mm = m as any;
let startAx = 0, startT = 0, lastPoss = -1, passesInPoss = 0;
const rows: string[] = [];
const ob = mm.shoot.bind(m);
mm.shoot = (p: any, h: boolean, v: boolean) => { rows.push(`${(m.t - startT).toFixed(0)}s inicio ax=${startAx.toFixed(0)} pases=${passesInPoss} tiro ax=${m.ax(p.team, p.x).toFixed(0)} ${p.pos}`); return ob(p, h, v); };
const op = mm.pass.bind(m);
mm.pass = (...a: any[]) => { passesInPoss++; return op(...a); };
while (!m.finished) {
  m.step();
  if (m.possTeam !== lastPoss) { lastPoss = m.possTeam; startT = m.t; passesInPoss = 0; const o = m.owner >= 0 ? m.P[m.owner]! : null; startAx = o ? m.ax(o.team, o.x) : -1; }
}
console.log(rows.slice(0, 60).join('\n'));
