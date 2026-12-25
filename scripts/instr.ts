// Cuánto cambia el partido cada instrucción. uso: run.sh scripts/instr.ts archivo.json partidos
import { readFileSync } from 'node:fs';
import { Match, setCalibration } from '../src/core/engine';
const { default: init } = await import('@sqlite.org/sqlite-wasm');
const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { readyTactic, toMatchPlayer, getClub, kitsOf } = await import('../src/core/season');
const { DEFAULT_INSTR } = await import('../src/core/tactics');
const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' }); setCalibration('real');
const ids = db.rows<any>('SELECT id FROM club WHERE comp_id = 1 ORDER BY level DESC').map((c) => c.id); const N = Number(process.argv[3] ?? 60);
const team = (id: number, instr: any) => { const r = readyTactic(db, id); const c = getClub(db, id); const use = new Set([...r.tactic.slots.map((x) => x.pid), ...r.tactic.bench]); return { clubId: id, name: c.name, short: c.short, kit: kitsOf(c).home, tactic: { ...r.tactic, instr: { ...DEFAULT_INSTR, ...instr } }, squad: r.squad.filter((p) => use.has(p.id)).map((p) => toMatchPlayer(p)), coach: 65, ai: false }; };
const V: [string, any][] = process.argv[4] ? JSON.parse(process.argv[4]) : [['base', {}], ['ment 5', { mentality: 5 }], ['ment 4', { mentality: 4 }], ['ment 2', { mentality: 2 }], ['ment 1', { mentality: 1 }], ['pase 10', { passing: 10 }], ['pase 85', { passing: 85 }], ['ritmo 15', { tempo: 15 }], ['ritmo 85', { tempo: 85 }], ['ancho 15', { width: 15 }], ['ancho 85', { width: 85 }], ['linea 15', { line: 15 }], ['linea 85', { line: 85 }], ['presion 15', { press: 15 }], ['presion 85', { press: 85 }], ['compacto 15', { compact: 15 }], ['compacto 85', { compact: 85 }], ['centros 10', { crosses: 10 }], ['centros 90', { crosses: 90 }], ['contra', { counter: true }], ['foco izq', { focus: 'left' }], ['foco centro', { focus: 'center' }]];
const part = Number(process.argv[5] ?? 0), parts = Number(process.argv[6] ?? 1);
V.forEach(([name, ins], q) => {
  if (q % parts !== part) return;
  let xf = 0, xa = 0, gf = 0, ga = 0, sf = 0, sa = 0, po = 0, pts = 0;
  for (let k = 0; k < N; k++) {
    const a = ids[(k * 7) % 20]!, b = ids[(k * 7 + 3 + (k % 9)) % 20]!; const side = k % 2;
    const A = team(a, ins), B = team(b === a ? ids[(k + 11) % 20]! : b, {});
    const m: any = new Match(side ? B : A, side ? A : B, 9000 + k, { neutral: true }); while (!m.finished) m.step();
    const f = m.stats[side], g = m.stats[1 - side]; xf += f.xg; xa += g.xg; sf += f.shots; sa += g.shots; gf += m.score[side]; ga += m.score[1 - side]; po += f.poss / (f.poss + g.poss); pts += m.score[side] > m.score[1 - side] ? 3 : m.score[side] === m.score[1 - side] ? 1 : 0;
  }
  console.log(name.padEnd(12), `xG ${(xf / N).toFixed(2)}-${(xa / N).toFixed(2)} dif ${((xf - xa) / N).toFixed(2)}  tiros ${(sf / N).toFixed(1)}-${(sa / N).toFixed(1)}  goles ${(gf / N).toFixed(2)}-${(ga / N).toFixed(2)}  pos ${((100 * po) / N).toFixed(0)} %  pts ${(pts / N).toFixed(2)}`);
});
