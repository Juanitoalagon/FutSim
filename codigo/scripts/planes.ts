// ¿Sirve el plan del entrenador? Mismo partido con y sin plan. uso: run.sh scripts/planes.ts archivo.json N parte partes
import { readFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { readyTactic, toMatchPlayer, toSquad, getClub, kitsOf, habitual, habitPrefer } = await import('../src/core/season');
const { gamePlan } = await import('../src/core/plan');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const ids = db.rows<any>('SELECT id FROM club WHERE comp_id = 1 ORDER BY id').map((c) => c.id); const N = Number(process.argv[3] ?? 60);
const R = new Map(ids.map((id: number) => [id, readyTactic(db, id)]));
const mk = (id: number, t: any) => { const r = R.get(id)!; const c = getClub(db, id); const use = new Set([...t.slots.map((x: any) => x.pid), ...t.bench]); return { clubId: id, name: c.name, short: c.short, kit: kitsOf(c).home, tactic: t, squad: r.squad.filter((p) => use.has(p.id)).map((p) => toMatchPlayer(p)), coach: 65, ai: true }; };
const V: [string, number][] = [['sin plan', 0], ['táctica 50', 50], ['táctica 70', 70], ['táctica 92', 92]];
const part = Number(process.argv[4] ?? 0), parts = Number(process.argv[5] ?? 1);
V.forEach(([name, q], i) => { if (i % parts !== part) return;
  let gn = 0, xf = 0, xa = 0, gf = 0, ga = 0, pts = 0; const cnt: Record<string, number> = {};
  for (let k = 0; k < N; k++) { const a = ids[(k * 7) % 20]!, b0 = ids[(k * 7 + 3 + (k % 13)) % 20]!, b = b0 === a ? ids[(k + 11) % 20]! : b0, side = k % 2;
    const A = R.get(a)!, B = R.get(b)!; let t: any = A.tactic;
    if (q) { const u = habitual(getClub(db, a), A.squad); const p = gamePlan(A.tactic, A.squad.map(toSquad), B.tactic, B.squad.map(toSquad), { coach: q, home: false, levels: [getClub(db, a).level, getClub(db, b).level], seed: k, prefer: (sl) => habitPrefer(u, sl as any) }); t = p.tactic; gn += p.gain; for (const n of p.notes) cnt[n.t] = (cnt[n.t] ?? 0) + 1; }
    const m: any = new Match(side ? mk(b, B.tactic) : mk(a, t), side ? mk(a, t) : mk(b, B.tactic), 5000 + k, { neutral: true }); while (!m.finished) m.step();
    const f = m.stats[side], g = m.stats[1 - side]; xf += f.xg; xa += g.xg; gf += m.score[side]; ga += m.score[1 - side]; pts += m.score[side] > m.score[1 - side] ? 3 : m.score[side] === m.score[1 - side] ? 1 : 0; }
  console.log(name.padEnd(11), `xG ${(xf / N).toFixed(2)}-${(xa / N).toFixed(2)} dif ${((xf - xa) / N).toFixed(2)} goles ${(gf / N).toFixed(2)}-${(ga / N).toFixed(2)} puntos ${(pts / N).toFixed(2)} encaje ${(gn / N).toFixed(2)}`, Object.entries(cnt).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(', ')); });
