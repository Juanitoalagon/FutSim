import { simulateMatch, Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(5);
const N = 50;
const agg = { xg: [0, 0], g: [0, 0], sot: [0, 0], pens: [0, 0], corners: [0, 0], poss: [0, 0], fh: [0, 0], sh: [0, 0] };
for (let i = 0; i < N; i++) {
  const a = teams[(i * 3) % 20]!, b = teams[(i * 3 + 1) % 20]!;
  for (const [h, w] of [[a, b], [b, a]]) {
    const m = new Match(h.team, w.team, 50 + i);
    while (!m.finished) m.step();
    const r = m.result();
    for (const t of [0, 1]) { agg.xg[t] += r.stats[t].xg; agg.g[t] += r.stats[t].goals; agg.sot[t] += r.stats[t].sot; agg.corners[t] += r.stats[t].corners; agg.poss[t] += r.stats[t].poss; }
    for (const e of r.events) { if (e.kind === 'penalty') agg.pens[e.team as 0 | 1]++; if (e.kind === 'goal') { if (e.t < 2700) agg.fh[e.team as 0 | 1]++; else agg.sh[e.team as 0 | 1]++; } }
  }
}
console.log(JSON.stringify(agg));
