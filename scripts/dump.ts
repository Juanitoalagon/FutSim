import { Match } from '../src/core/engine';
import { makeTeams } from './teams';
import { writeFileSync } from 'node:fs';
const teams = makeTeams(7);
const m = new Match(teams[0]!.team, teams[5]!.team, 42);
const frames: any[] = [];
while (m.t < 400) {
  m.step();
  if (m.t > 300 && Math.round(m.t / 0.2) % 5 === 0) frames.push({ t: m.t, b: [m.bx, m.by], ball: m.ball, o: m.owner, p: m.P.filter((p) => p.on).map((p) => [p.team, p.x, p.y, p.pos, p.tx, p.ty]) });
}
writeFileSync('/tmp/frames.json', JSON.stringify(frames));
