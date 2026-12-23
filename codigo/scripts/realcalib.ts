// Calibración con plantillas reales: partidos entre clubes de 1.ª con los datos importados.
// uso: scripts/run.sh scripts/realcalib.ts <archivo.json> [N] [compress] [xgScale] [defPressure]
import { readFileSync } from 'node:fs';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate } from '../src/core/schema';
import { simulateMatch, setCompress, setXgScale, setDefPressure, setCalibration, setDayForm, setMark, setShare, MOVE } from '../src/core/engine';
setCalibration('real');
import { createRealUniverse, parseSquadsFile } from '../src/core/realworld';
import { teamsFor, type FixtureRow } from '../src/core/season';

const sqlite3: any = await sqlite3InitModule();
const db = wrapDb(new sqlite3.oo1.DB(':memory:'));
migrate(db);
const data = parseSquadsFile(readFileSync(process.argv[2]!, 'utf8'));
createRealUniverse(db, data, 4242, { country: process.argv[7] ?? 'Spain' });
const N = Number(process.argv[3] ?? 120);
if (process.argv[4]) setCompress(Number(process.argv[4]));
if (process.argv[5]) setXgScale(Number(process.argv[5]));
if (process.argv[6]) setDefPressure(Number(process.argv[6]));
if (process.argv[8]) setDayForm(Number(process.argv[8]));
if (process.argv[9]) setMark(Number(process.argv[9]), Number(process.argv[10]));
if (process.argv[11]) setShare(Number(process.argv[11]), Number(process.argv[12]));
if (process.argv[13]) Object.assign(MOVE, JSON.parse(process.argv[13]));
const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [N]);
const lv = new Map(db.rows<{ id: number; level: number; short: string }>('SELECT id, level, short FROM club').map((c) => [c.id, c]));
let goals = 0, hw = 0, dr = 0, aw = 0, shots = 0, xg = 0, head = 0, fav = 0, favN = 0;
const pts = new Map<number, number>();
const scorer = new Map<number, number>();
let pens = 0; const penPos: Record<string, number> = {};
const posOf = new Map<number, string>();
const byPos: Record<string, number> = {};
const shPos: Record<string, number> = {};
const xgPos: Record<string, number> = {};
const sx = new Map<number, [number, number, number]>();
const t0 = Date.now();
for (const f of fx) {
  const t = teamsFor(db, f);
  t.home.ai = t.away.ai = true;
  const r = simulateMatch(t.home, t.away, f.seed);
  goals += r.hg + r.ag;
  if (r.hg > r.ag) hw++; else if (r.hg === r.ag) dr++; else aw++;
  pts.set(f.home_id, (pts.get(f.home_id) ?? 0) + (r.hg > r.ag ? 3 : r.hg === r.ag ? 1 : 0));
  pts.set(f.away_id, (pts.get(f.away_id) ?? 0) + (r.ag > r.hg ? 3 : r.hg === r.ag ? 1 : 0));
  for (const s of r.stats) { shots += s.shots; xg += s.xg; }
  for (const p of r.players) posOf.set(p.id, p.st.pos);
  for (const e of r.events) if (e.kind === 'goal' && e.xg === 0.76) { pens++; penPos[posOf.get(e.pid!) ?? '?'] = (penPos[posOf.get(e.pid!) ?? '?'] ?? 0) + 1; }
  for (const e of r.events) if (e.kind === 'goal') { if (e.head) head++; scorer.set(e.pid!, (scorer.get(e.pid!) ?? 0) + 1); }
  for (const p of r.players) { const q = sx.get(p.id) ?? [0, 0, 0]; q[0] += p.st.xg; q[1] += p.st.shots; q[2] += p.st.minutes / 90; sx.set(p.id, q); }
  for (const p of r.players) { if (p.st.goals) byPos[p.st.pos || '?'] = (byPos[p.st.pos || '?'] ?? 0) + p.st.goals; shPos[p.st.pos || '?'] = (shPos[p.st.pos || '?'] ?? 0) + p.st.shots; xgPos[p.st.pos || '?'] = (xgPos[p.st.pos || '?'] ?? 0) + p.st.xg; }
  const a = lv.get(f.home_id)!.level, b = lv.get(f.away_id)!.level;
  if (Math.abs(a - b) >= 5) { favN++; if ((a > b && r.hg > r.ag) || (b > a && r.ag > r.hg)) fav++; }
}
const n = fx.length;
const top = [...scorer.entries()].sort((x, y) => y[1] - x[1]).slice(0, 9);
const names = new Map(db.rows<{ id: number; short: string }>('SELECT id, short FROM player').map((p) => [p.id, p.short]));
const games = (n * 2) / 20;
console.log(`${n} partidos (${games.toFixed(1)} por equipo) en ${((Date.now() - t0) / n).toFixed(0)} ms/partido`);
console.log(`goles ${(goals / n).toFixed(2)}  tiros ${(shots / n).toFixed(1)}  xG ${(xg / n).toFixed(2)}  local/empate/visit ${hw}/${dr}/${aw}  cabeza ${((head / goals) * 100).toFixed(0)}%  favorito (≥5) gana ${fav}/${favN}`);
console.log('goles por posición', Object.entries(byPos).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${((v / goals) * 100).toFixed(0)}%`).join(' '));
console.log('tiros por posición', Object.entries(shPos).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, v]) => `${k} ${v} (xG ${xgPos[k]!.toFixed(0)})`).join(' '));
console.log('goles de penalti', pens, JSON.stringify(penPos));
console.log('top goleadores (escalado a 38 j.):', top.map(([id, g]) => `${names.get(id)} ${Math.round((g / games) * 38)} (${posOf.get(id)}, xG ${Math.round((sx.get(id)![0] / games) * 38)}, ${(sx.get(id)![1] / sx.get(id)![2]).toFixed(1)} tiros/90)`).join(', '));
const tab = [...pts.entries()].sort((x, y) => y[1] - x[1]);
console.log('puntos escalados a 38 j.:', tab.slice(0, 4).map(([id, p]) => `${lv.get(id)!.short} ${Math.round((p / games) * 38)}`).join(', '), '…', tab.slice(-3).map(([id, p]) => `${lv.get(id)!.short} ${Math.round((p / games) * 38)}`).join(', '));

