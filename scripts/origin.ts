import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const cnt: Record<string, number> = {};
for (let g = 0; g < 12; g++) {
  const m = new Match(teams[g]!.team, teams[(g + 7) % 20]!.team, 77 + g);
  const mm = m as any;
  let lastHow = '';
  const og = mm.giveBall.bind(m);
  mm.giveBall = (p: any) => { const f = mm.flight; lastHow = f ? f.kind + '/' + f.outcome : m.ball; return og(p); };
  const os = mm.shoot.bind(m);
  mm.shoot = (p: any, h: boolean, v: boolean) => { const k = `${p.pos === 'ST' ? 'ST' : 'otro'} <- ${h || v ? 'remate de centro' : lastHow}`; cnt[k] = (cnt[k] ?? 0) + 1; return os(p, h, v); };
  while (!m.finished) m.step();
}
console.log(Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([k, v]) => `${v}\t${k}`).join('\n'));
