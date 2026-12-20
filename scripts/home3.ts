import { Match, setHomeBoost } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(5);
setHomeBoost(Number(process.argv[2] ?? 1));
const N = 40;
const agg = { xg: [0, 0], g: [0, 0], corners: [0, 0], poss: [0, 0] };
for (let i = 0; i < N; i++) {
  const a = teams[(i * 3) % 20]!, b = teams[(i * 3 + 1) % 20]!;
  for (const [h, w] of [[a, b], [b, a]]) {
    const m = new Match(h.team, w.team, 50 + i);
    while (!m.finished) m.step();
    const r = m.result();
    for (const t of [0, 1]) { agg.xg[t] += r.stats[t].xg; agg.g[t] += r.stats[t].goals; agg.corners[t] += r.stats[t].corners; agg.poss[t] += r.stats[t].poss; }
  }
}
console.log(process.argv[2], JSON.stringify(agg));
