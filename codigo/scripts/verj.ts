// Busca jugadas y saca los segundos anteriores. uso: run.sh scripts/verj.ts salida.json semilla modo(solo|gol|tiro|corner|perdida) cuantas segundosAntes
import { writeFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
import { makeTeams } from './teams';
setCalibration('ficticio');
const [, , out, seed, modo, cuantas, antes] = process.argv;
const T = makeTeams(7), k = Number(seed);
const m = new Match(T[k % 20]!.team, T[(k * 7 + 3) % 20]!.team, 1000 + k);
const R: unknown[] = [], O: unknown[] = []; let n = 0, last = -99, lf: unknown = null, wait = -1;
while (!m.finished && n < Number(cuantas)) {
  m.step();
  R.push({ t: m.minute() + ' ' + (m.t % 60).toFixed(1), b: [m.bx, m.by, m.bz], o: m.owner, s: m.ball, d: m.dead?.kind, dir: m.dir(0), ev: m.events[m.events.length - 1]!.text, fl: m.flight ? [m.flight.sx, m.flight.sy, m.flight.ex, m.flight.ey, m.flight.kind, m.flight.outcome] : null, p: m.P.filter((p) => p.on).map((p) => [p.team, p.x, p.y, p.pos, p.job, p.i, p.tx, p.ty, p.info.shirt]) });
  if (R.length > Number(antes) * 5) R.shift();
  let hit = false;
  if (modo === 'solo' && m.ball === 'owned') { const p = m.P[m.owner]!; hit = p.pos !== 'GK' && (m as any).clearRun(p) && Math.hypot(105 - m.ax(p.team, p.x), p.y - 34) < 26; }
  if (m.flight && m.flight !== lf) { lf = m.flight; if (m.flight.kind === 'shot' && (modo === 'tiro' || (modo === 'gol' && m.flight.outcome === 'goal'))) hit = true; if (modo === 'corner' && m.flight.kind === 'cross' && m.events[m.events.length - 1]!.kind === 'corner') wait = 12; }
  if (wait >= 0 && wait-- === 0) hit = true;
  if (modo === 'asedio') { const a = m.ball === 'dead' ? 0 : m.ax(m.possTeam, m.bx); if (a < 68) (globalThis as any).z = m.t; hit = a > 74 && m.t - ((globalThis as any).z ?? 0) > Number(antes) - 2; }
  if (hit && m.t - last > 15) { last = m.t; n++; O.push(...R); }
}
writeFileSync(out!, JSON.stringify(O)); console.log(n, 'jugadas');
