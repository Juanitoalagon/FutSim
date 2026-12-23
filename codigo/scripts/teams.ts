import { genSquad } from '../src/core/generate';
import { CLUBS } from '../src/core/clubs';
import { Rng } from '../src/core/rng';
import { aiTactic, type SquadPlayer } from '../src/core/tactics';
import type { MTeamIn, MPlayerIn } from '../src/core/engine';

export function makeTeams(seed = 1) {
  const rng = new Rng(seed);
  const used = new Set<string>();
  let id = 1;
  return CLUBS.map((c, ci) => {
    const sq = genSquad(rng, c.level, 2026, used);
    const players: MPlayerIn[] = sq.map((g, k) => ({ id: id++, name: g.name, short: g.name.split(' ').slice(-1)[0]!, shirt: k + 1, positions: g.positions, attrs: g.attrs, foot: g.foot, weak_foot: g.weak_foot, height: g.height, condition: 100, ovr: g.ovr }));
    const squad: SquadPlayer[] = players.map((p) => ({ id: p.id, short: p.short, positions: p.positions, attrs: p.attrs, foot: p.foot, weak_foot: p.weak_foot, ovr: p.ovr, condition: 100, available: true, nationality: 'ES' }));
    const tactic = aiTactic(squad, c.style);
    const t: MTeamIn = { clubId: ci + 1, name: c.name, short: c.short, kit: c.home, tactic, squad: players, ai: true };
    return { def: c, team: t };
  });
}
