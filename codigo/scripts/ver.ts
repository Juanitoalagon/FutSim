// Saca a JSON unos segundos de partido para dibujarlos. uso: run.sh scripts/ver.ts salida.json semilla desde(s) segundos [modo: t|gol|solo|corner]
import { writeFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
import { makeTeams } from './teams';
setCalibration('ficticio');
const [, , out, seed, from, secs] = process.argv;
const T = makeTeams(7), k = Number(seed);
const m = new Match(T[k % 20]!.team, T[(k * 7 + 3) % 20]!.team, 1000 + k);
while (m.t < Number(from)) m.step();
const F: unknown[] = [];
for (let i = 0; F.length < Number(secs) * 5 && !m.finished; i++) { m.step(); if (m.ball === 'dead' && m.dead!.t > 1 && process.argv[6] !== 'todo') continue; F.push({ t: m.minute() + ' ' + (m.t % 60).toFixed(1), b: [m.bx, m.by, m.bz], o: m.owner, s: m.ball, d: m.dead?.kind, dir: m.dir(0), ev: m.events[m.events.length - 1]!.text, fl: m.flight ? [m.flight.sx, m.flight.sy, m.flight.ex, m.flight.ey, m.flight.kind, m.flight.outcome] : null, p: m.P.filter((p) => p.on).map((p) => [p.team, p.x, p.y, p.pos, p.job, p.i, p.tx, p.ty, p.info.shirt]) }); }
writeFileSync(out!, JSON.stringify(F));
