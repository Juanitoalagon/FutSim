import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const cnt: Record<string, number> = {};
let pos = 0;
for (let g = 0; g < 6; g++) {
  const m = new Match(teams[g]!.team, teams[(g + 7) % 20]!.team, 77 + g);
  const mm = m as any;
  let cur: any = null;
  const od = mm.decide.bind(m);
  mm.decide = (p: any, pr: number) => { cur = p; return od(p, pr); };
  for (const fn of ['shoot', 'pass', 'cross', 'carryDir', 'clear']) {
    const o = mm[fn].bind(m);
    mm[fn] = (...a: any[]) => { if (cur && (cur.pos === 'LW' || cur.pos === 'RW') && m.ax(cur.team, cur.x) > 75) { const k = fn + (fn === 'pass' ? ':' + a[1]?.pos : ''); cnt[k] = (cnt[k] ?? 0) + 1; } return o(...a); };
  }
  while (!m.finished) { m.step(); if (m.owner >= 0) { const o = m.P[m.owner]!; if ((o.pos === 'LW' || o.pos === 'RW')) pos++; } }
}
console.log('pasos con balón extremos', pos, cnt);
