import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const hist: Record<string, number> = {};
const prev: Record<string, number> = {};
let shots = 0;
for (let g = 0; g < 3; g++) {
  const m = new Match(teams[g]!.team, teams[g + 5]!.team, 42 + g);
  let lastKind = 'none', lastFlightKind = '';
  const mm = m as any;
  const orig = mm.shoot.bind(m);
  mm.shoot = (p: any, h = false, v = false) => {
    shots++;
    const ax = m.ax(p.team, p.x);
    const b = Math.floor((105 - ax) / 5) * 5;
    hist[b] = (hist[b] ?? 0) + 1;
    prev[lastFlightKind] = (prev[lastFlightKind] ?? 0) + 1;
    return orig(p, h, v);
  };
  while (!m.finished) {
    m.step();
    if (mm.flight && mm.flight.kind !== 'shot') lastFlightKind = mm.flight.kind + ':' + (m.ball);
    if (m.ball === 'owned' && mm.flight === null) {}
  }
}
console.log('shots', shots / 3, 'por distancia a portería', hist);
console.log('acción previa', prev);
