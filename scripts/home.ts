import { simulateMatch } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(5);
let hw = 0, d = 0, aw = 0, hg = 0, ag = 0, hs = 0, as = 0;
const N = 60;
for (let i = 0; i < N; i++) {
  const a = teams[(i * 3) % 20]!, b = teams[(i * 3 + 1) % 20]!;
  for (const [h, w] of [[a, b], [b, a]]) {
    const r = simulateMatch(h.team, w.team, 50 + i);
    hg += r.hg; ag += r.ag; hs += r.stats[0].shots; as += r.stats[1].shots;
    if (r.hg > r.ag) hw++; else if (r.hg === r.ag) d++; else aw++;
  }
}
console.log(`local ${hw} empate ${d} visitante ${aw}  goles ${(hg / N / 2).toFixed(2)}-${(ag / N / 2).toFixed(2)} tiros ${(hs / N / 2).toFixed(1)}-${(as / N / 2).toFixed(1)}`);
