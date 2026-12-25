// Partidos con instrucciones al azar, para aprender qué funciona contra qué. uso: node azar.mjs archivo.json N semilla salida.jsonl
import { appendFileSync, readFileSync } from 'node:fs';
import { FIT_K, Match, setCalibration } from '../src/core/engine';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { readyTactic, toMatchPlayer, toSquad, getClub, kitsOf } = await import('../src/core/season');
const { profile } = await import('../src/core/fit'); const { Rng } = await import('../src/core/rng'); const { DEFAULT_INSTR } = await import('../src/core/tactics');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const clubs = db.rows<any>('SELECT id, level FROM club WHERE xi IS NOT NULL ORDER BY id'); const N = Number(process.argv[3]), rng = new Rng(Number(process.argv[4])), out = process.argv[5]!;
const R = new Map<number, any>(); const get = (id: number) => { let r = R.get(id); if (!r) { const t = readyTactic(db, id), c = getClub(db, id); const use = new Set([...t.tactic.slots.map((x) => x.pid), ...t.tactic.bench]); r = { t: t.tactic, sq: t.squad.map(toSquad), pl: t.squad.filter((p) => use.has(p.id)).map((p) => toMatchPlayer(p)), c }; R.set(id, r); } return r; };
const rnd = () => ({ ...DEFAULT_INSTR, mentality: rng.int(1, 5), passing: rng.int(10, 90), tempo: rng.int(10, 90), width: rng.int(10, 90), crosses: rng.int(10, 90), longShots: rng.int(10, 90), dribble: rng.int(10, 90), line: rng.int(10, 90), press: rng.int(20, 90), compact: rng.int(10, 90), counter: rng.chance(0.5), offside: rng.chance(0.3), focus: rng.pick(['mix', 'left', 'center', 'right']) as any });
let buf = '';
for (let k = 0; k < N; k++) {
  const a = rng.pick(clubs); let b = rng.pick(clubs); while (b.id === a.id || Math.abs(a.level - b.level) > 9) b = rng.pick(clubs);
  const A = get(a.id), B = get(b.id), ia = rnd(), ib = rnd(); const ta = { ...A.t, instr: ia }, tb = { ...B.t, instr: ib };
  const mk = (X: any, t: any) => ({ clubId: X.c.id, name: X.c.name, short: X.c.short, kit: kitsOf(X.c).home, tactic: t, squad: X.pl, coach: 65, ai: false });
  const m: any = new Match(mk(A, ta), mk(B, tb), rng.int(1, 1e9), { neutral: true }); const m0 = m.edge.map((x: number[]) => x.map((y) => +(y / FIT_K).toFixed(3))); while (!m.finished) m.step();
  buf += JSON.stringify({ a: profile(ta, A.sq), b: profile(tb, B.sq), x: [m.stats[0].xg, m.stats[1].xg], g: m.score, lv: [a.level, b.level], e: m0 }) + '\n';
  if (k % 10 === 9) { appendFileSync(out, buf); buf = ''; }
}
