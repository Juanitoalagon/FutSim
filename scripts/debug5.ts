import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const m = new Match(teams[0]!.team, teams[5]!.team, 42);
const mm = m as any;
const counts: Record<string, number> = {};
const origConsider = mm.decide.bind(m);
let zone = '';
const wrap = (name: string) => { const o = mm[name].bind(m); mm[name] = (...a: any[]) => { counts[zone + name] = (counts[zone + name] ?? 0) + 1; return o(...a); }; };
mm.decide = (p: any, pr: number) => { const ax = m.ax(p.team, p.x); zone = ax > 88 ? 'BOX:' : ax > 70 ? 'F3:' : ax > 35 ? 'MID:' : 'DEF:'; counts[zone + 'decide'] = (counts[zone + 'decide'] ?? 0) + 1; return origConsider(p, pr); };
for (const n of ['shoot', 'pass', 'cross', 'clear', 'carryDir', 'tackle']) wrap(n);
let entries = 0, inF3 = false, changes = 0, lastPoss = -1;
while (!m.finished) {
  m.step();
  const o = m.owner >= 0 ? m.P[m.owner]! : null;
  const now = !!o && m.ax(o.team, o.x) > 70;
  if (now && !inF3) entries++;
  inF3 = now;
  if (m.possTeam !== lastPoss) { changes++; lastPoss = m.possTeam; }
}
console.log(Object.entries(counts).sort().map(([k, v]) => `${k}=${v}`).join('\n'));
console.log('posesiones', changes, 'entradas en el último tercio', entries, 'goles', m.score, 'tiros', m.stats[0].shots, m.stats[1].shots);
