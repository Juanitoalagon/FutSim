import { simulateMatch } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const by: Record<string, number> = {}; const shots: Record<string, number> = {};
let total = 0;
for (let i = 0; i < 40; i++) {
  const a = teams[i % 20]!, b = teams[(i * 7 + 3) % 20]!;
  if (a === b) continue;
  const r = simulateMatch(a.team, b.team, 500 + i);
  for (const p of r.players) { const pos = p.st.pos || 'sub'; by[pos] = (by[pos] ?? 0) + p.st.goals; shots[pos] = (shots[pos] ?? 0) + p.st.shots; total += p.st.goals; }
}
console.log('goles por posición', Object.entries(by).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${(v / total * 100).toFixed(0)}%`).join(' '));
console.log('tiros por posición', Object.entries(shots).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(' '));
// goles de cabeza y concentración en el máximo goleador de cada equipo
let head = 0, goals = 0;
const scorer: Record<number, number> = {};
for (let i = 0; i < 200; i++) {
  const a = teams[i % 20]!, b = teams[(i * 7 + 3) % 20]!;
  if (a === b) continue;
  const r = simulateMatch(a.team, b.team, 900 + i);
  for (const e of r.events) if (e.kind === 'goal') { goals++; if (e.head) head++; scorer[e.pid!] = (scorer[e.pid!] ?? 0) + 1; }
}
const top = Object.values(scorer).sort((x, y) => y - x);
console.log(`cabeza ${(head / goals * 100).toFixed(0)}% de ${goals} goles; top goleadores (200 partidos ≈ 20 jornadas/equipo): ${top.slice(0, 6).join(', ')}`);
