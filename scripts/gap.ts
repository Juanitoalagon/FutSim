import { simulateMatch } from '../src/core/engine';
import { genSquad } from '../src/core/generate';
import { Rng } from '../src/core/rng';
import { aiTactic, type SquadPlayer } from '../src/core/tactics';
import type { MPlayerIn, MTeamIn } from '../src/core/engine';
import { CLUBS } from '../src/core/clubs';
let id = 1;
function team(level: number, seed: number): MTeamIn {
  const rng = new Rng(seed);
  const sq = genSquad(rng, level, 2026, new Set());
  const players: MPlayerIn[] = sq.map((g, k) => ({ id: id++, name: g.name, short: g.name.split(' ')[1]!, shirt: k + 1, positions: g.positions, attrs: g.attrs, foot: g.foot, weak_foot: g.weak_foot, height: g.height, condition: 100, ovr: g.ovr }));
  const squad: SquadPlayer[] = players.map((p) => ({ id: p.id, short: p.short, positions: p.positions, attrs: p.attrs, foot: p.foot, weak_foot: p.weak_foot, ovr: p.ovr, condition: 100, available: true, nationality: 'ES' }));
  return { clubId: seed, name: 'T' + level, short: 'T' + level, kit: CLUBS[0]!.home, tactic: aiTactic(squad), squad: players, ai: true };
}
const N = Number(process.argv[2] ?? 40);
for (const gap of [0, 5, 10, 15]) {
  let w = 0, d = 0, l = 0, gf = 0, ga = 0, sh = 0, sa = 0;
  for (let i = 0; i < N; i++) {
    const strong = team(75 + gap, 100 + i), weak = team(75, 900 + i);
    const home = i % 2 === 0;
    const r = home ? simulateMatch(strong, weak, i) : simulateMatch(weak, strong, i);
    const [a, b] = home ? [r.hg, r.ag] : [r.ag, r.hg];
    const [s1, s2] = home ? [r.stats[0].shots, r.stats[1].shots] : [r.stats[1].shots, r.stats[0].shots];
    gf += a; ga += b; sh += s1; sa += s2;
    if (a > b) w++; else if (a === b) d++; else l++;
  }
  console.log(`diferencia ${gap}: gana ${(w / N * 100).toFixed(0)}% empata ${(d / N * 100).toFixed(0)}% pierde ${(l / N * 100).toFixed(0)}%  goles ${(gf / N).toFixed(2)}-${(ga / N).toFixed(2)} tiros ${(sh / N).toFixed(1)}-${(sa / N).toFixed(1)} ppg ${((3 * w + d) / N).toFixed(2)}`);
}
