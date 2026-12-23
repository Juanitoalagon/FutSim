import { simulateMatch } from '../src/core/engine';
import { makeTeams } from './teams';
const t = makeTeams(11); const t0 = (process.cpuUsage().user / 1000); let g = 0;
const N = Number(process.argv[2] ?? 24);
for (let i = 0; i < N; i++) { const r = simulateMatch(t[i % 20]!.team, t[(i + 7) % 20]!.team, 500 + i, false); g += r.hg + r.ag; if (i === 0) console.log(JSON.stringify(r).length); }
console.log((((process.cpuUsage().user / 1000) - t0) / N).toFixed(0), 'ms/partido', g / N);
