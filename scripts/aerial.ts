import { simulateMatch, aerialWinProb, reachCm } from '../src/core/engine';
import { aiTactic } from '../src/core/tactics';
import { makeTeams } from './teams';
// probabilidades de duelo puras
for (const [h1, h2] of [[199, 165], [199, 190], [190, 185], [183, 183], [178, 192], [165, 199]]) {
  const p = aerialWinProb(reachCm(h1, 75) - reachCm(h2, 75), 0, 0);
  console.log(`duelo ${h1} vs ${h2}: ${(p * 100).toFixed(0)}% atacante`);
}
const N = Number(process.argv[2] ?? 120);
function run(label: string, stH: number, defH: number | null) {
  const teams = makeTeams(11);
  let goals = 0, head = 0, stGoals = 0, crosses = 0, conc = 0, n = 0;
  for (let i = 0; i < N; i++) {
    const A = teams[8]!.team, B = teams[(i % 19) + (i % 19 >= 8 ? 1 : 0)]!.team;
    const st = A.squad.filter((p) => p.positions[0] === 'ST').sort((a, b) => b.ovr - a.ovr)[0]!;
    st.height = stH; st.attrs.heading = 84; st.attrs.jumping = 78; st.attrs.strength = 82;
    if (defH) for (const p of B.squad) if (p.positions[0] === 'CB' || p.positions[0] === 'LB' || p.positions[0] === 'RB') p.height = defH;
    A.tactic = aiTactic(A.squad.map((p) => ({ id: p.id, short: p.short, positions: p.positions, attrs: p.attrs, foot: p.foot, weak_foot: p.weak_foot, ovr: p.ovr, condition: 100, available: true, nationality: 'ES', height: p.height })));
    const home = i % 2 === 0;
    const r = simulateMatch(home ? A : B, home ? B : A, 500 + i);
    const side = home ? 0 : 1;
    for (const e of r.events) if (e.kind === 'goal') { if (e.team === side) { goals++; if (e.head) head++; if (e.pid === st.id) stGoals++; } else conc++; }
    crosses += r.players.filter((p) => p.team === side).reduce((s, p) => s + p.st.crosses, 0) - r.stats[side].corners;
    n++;
  }
  console.log(`${label.padEnd(34)} goles ${(goals / n).toFixed(2)} (cabeza ${(head / n).toFixed(2)}, DC ${(stGoals / n).toFixed(2)})  centros ${(crosses / n).toFixed(1)}  encajados ${(conc / n).toFixed(2)}`);
}
run('DC 178 cm', 178, null);
run('DC 199 cm', 199, null);
run('DC 199 cm vs defensas de 165', 199, 165);
run('DC 199 cm vs defensas de 192', 199, 192);
