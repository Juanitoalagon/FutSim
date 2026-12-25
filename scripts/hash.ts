import { simulateMatch, setCalibration } from '../src/core/engine';
import { makeTeams } from './teams';
import { createHash } from 'node:crypto';
const t = makeTeams(11); const h = createHash('sha1'); const t0 = performance.now(); const N = 20;
for (let i = 0; i < N; i++) { setCalibration(i % 2 ? 'real' : 'ficticio'); h.update(JSON.stringify(simulateMatch(t[i % 20]!.team, t[(i + 7) % 20]!.team, 900 + i, i % 3 === 0))); }
console.log(h.digest('hex').slice(0, 16), ((performance.now() - t0) / N).toFixed(0), 'ms');
