import { simulateMatch } from '../src/core/engine';
import { makeTeams } from './teams';
const teams = makeTeams(7);
const N = Number(process.argv[2] ?? 60);
const agg: Record<string, number> = {};
const add = (k: string, v: number) => (agg[k] = (agg[k] ?? 0) + v);
let hw = 0, dr = 0, aw = 0;
const t0 = Date.now();
const goalsDist: number[] = new Array(10).fill(0);
let strongWins = 0, strongGames = 0;
for (let i = 0; i < N; i++) {
  const a = teams[i % 20]!, b = teams[(i * 7 + 3) % 20]!;
  if (a === b) continue;
  const r = simulateMatch(a.team, b.team, Number(process.argv[3] ?? 1000) + i);
  add('n', 1);
  add('goals', r.hg + r.ag);
  goalsDist[Math.min(9, r.hg + r.ag)]!++;
  if (r.hg > r.ag) hw++; else if (r.hg === r.ag) dr++; else aw++;
  for (const s of r.stats) {
    add('shots', s.shots); add('sot', s.sot); add('xg', s.xg); add('passes', s.passes); add('pok', s.passes_ok);
    add('corners', s.corners); add('fouls', s.fouls); add('yellow', s.yellow); add('red', s.red); add('off', s.offsides); add('saves', s.saves); add('tackles', s.tackles);
  }
  add('pens', r.events.filter((e) => e.kind === 'penalty').length);
  add('possSpread', Math.abs(r.stats[0].poss - 50));
  const ratings = r.players.filter((p) => p.st.minutes > 0).map((p) => p.st.rating);
  add('rating', ratings.reduce((x, y) => x + y, 0) / ratings.length);
  const lvA = a.def.level, lvB = b.def.level;
  if (Math.abs(lvA - lvB) >= 8) { strongGames++; if ((lvA > lvB && r.hg > r.ag) || (lvB > lvA && r.ag > r.hg)) strongWins++; }
}
const n = agg.n!;
const per = (k: string) => (agg[k]! / n).toFixed(2);
console.log(`partidos ${n} en ${((Date.now() - t0) / n).toFixed(0)} ms/partido`);
console.log(`goles/partido ${per('goals')}  local ${hw} empate ${dr} visitante ${aw}  distrib ${goalsDist.join(',')}`);
console.log(`por partido (ambos): tiros ${per('shots')} puerta ${per('sot')} xG ${per('xg')} pases ${per('passes')} acierto ${(agg.pok!/agg.passes!*100).toFixed(1)}% córners ${per('corners')} faltas ${per('fouls')} amarillas ${per('yellow')} rojas ${per('red')} fueras ${per('off')} paradas ${per('saves')} entradas ${per('tackles')}`);
console.log(`penaltis ${per('pens')}`);
console.log(`posesión |dif| ${per('possSpread')}  nota media ${per('rating')}  favorito claro gana ${strongWins}/${strongGames}`);
