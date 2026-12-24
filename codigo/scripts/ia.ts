// Radiografía de la IA: posiciones, robos, mano a mano, fueras de juego, ritmo… con plantillas reales.
// uso: scripts/run.sh scripts/ia.ts <archivo.json|ficticio> [N]
import { readFileSync } from 'node:fs';
import { MOVE, Match, TUNE, setCalibration, setXgScale, type MTeamIn } from '../src/core/engine';
import { BRAIN } from '../src/core/brain';
import { makeTeams } from './teams';
const N = Number(process.argv[3] ?? 12);
let games: { h: MTeamIn; a: MTeamIn; seed: number }[] = [];
if (process.argv[2] === 'ficticio') { setCalibration('ficticio'); const T = makeTeams(7); for (let i = 0; i < N; i++) games.push({ h: T[i % 20]!.team, a: T[(i * 7 + 3) % 20]!.team, seed: 1000 + i }); games = games.filter((g) => g.h !== g.a); } else {
  const { default: init } = await import('@sqlite.org/sqlite-wasm');
  const { wrapDb } = await import('../src/db/adapter'); const { migrate } = await import('../src/core/schema');
  const { createRealUniverse, parseSquadsFile } = await import('../src/core/realworld'); const { teamsFor } = await import('../src/core/season');
  const s: any = await init(); const db = wrapDb(new s.oo1.DB(':memory:')); migrate(db);
  createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' });
  setCalibration('real');
  for (const f of db.rows<any>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT ?', [N])) { const t = teamsFor(db, f); games.push({ h: { ...t.home, ai: true }, a: { ...t.away, ai: true }, seed: f.seed }); }
}
{ const t = JSON.parse(process.env.IA_TUNE ?? '{}'); for (const k in t) { if (k === 'xg') setXgScale(t[k]); else if (k in TUNE) (TUNE as any)[k] = t[k]; else if (k in BRAIN) (BRAIN as any)[k] = t[k]; else (MOVE as any)[k] = t[k]; } }
const A: Record<string, number> = {};
const add = (k: string, v = 1) => { A[k] = (A[k] ?? 0) + v; };
const t0 = Date.now();
for (const g of games) {
  const m = new Match(g.h, g.a, g.seed);
  let po = -1, px = 0, py = 0, poss = m.possTeam as number, ev = 0, solo: { i: number; t: number } | null = null, lastFl: unknown = null, ld: unknown = null;
  let prevBall = ''; let pas: { ps: number; k: string; tm: number } | null = null; const dq: Record<string, any> = m as any; const op = dq.pass; let lp = 0; dq.pass = function (p: any, q: any, k: string, x: number, y: number, lof = k === 'long', fr = false) { lp = this.passProb(p, q, x, y, lof ? 'long' : 'pass', Math.max(0, Math.min(1, (4.5 - this.nearestOpp(1 - p.team, p.x, p.y, true)) / 3.5))); return op.call(this, p, q, k, x, y, lof, fr); };
  while (!m.finished) {
    const pd = po >= 0 ? m.P.map((p) => (p.on ? Math.hypot(p.x - px, p.y - py) : 99)) : null;
    m.step();
    if (m.half > 2) break;
    if (m.dead && m.dead !== ld) { ld = m.dead; add('R ' + m.dead.kind); }
    if (m.possTeam !== poss) { add('posesiones'); poss = m.possTeam; }
    if (m.ball === 'dead') { add('muerto', 0.2); }
    else {
      add('vivo', 0.2);
      // robo fantasma: tenía el balón y el siguiente paso es de un rival que no estaba cerca
      const nx = m.ball === 'owned' ? m.owner : m.ball === 'loose' ? m.reserve : -1;
      if (po >= 0 && nx >= 0 && nx !== po && m.P[nx]!.team !== m.P[po]!.team && prevBall === 'owned') { add('robos'); if (pd![nx]! > 2.5) add('robos fantasma'); }
    }
    for (; ev < m.events.length; ev++) {
      const e = m.events[ev]!;
      if (['shot_saved', 'save_big', 'shot_wide', 'shot_blocked', 'post', 'goal'].includes(e.kind) && e.x !== undefined) { const ax = m.ax(e.team as 0 | 1, e.x), d = Math.hypot(105 - ax, e.y! - 34); add('tiros con sitio'); add('dist tiro', d); if (ax > 88.5) add('tiros en el área'); }
      if (e.kind === 'penalty') add('penaltis');
      if (e.kind === 'goal' && e.head) add('goles de cabeza');
    }
    // tiros: cuánta gente por detrás del balón
    if (m.flight && m.flight !== lastFl) {
      lastFl = m.flight; const f = m.flight, p = m.P[f.from]!;
      pas = null;
      if (['pass', 'long', 'through', 'gkkick', 'throw'].includes(f.kind)) { const q = m.P[f.to]!; const k = f.kind === 'through' && f.peak > 1.5 ? 'globo' : f.kind; const a0 = m.ax(p.team, f.sx); pas = { ps: lp, k, tm: p.team }; add('p ' + k); add('p ' + k + ' ps', pas.ps); add('zona pase ' + (a0 < 35 ? 1 : a0 < 70 ? 2 : 3)); }
      if (f.kind === 'shot' && process.env.LOG) { const g = m.gk((1 - p.team) as 0 | 1)!; const ax = m.ax(p.team, f.sx); if ((f.xg ?? 0) > 0.12 && 105 - ax > 17) console.log(m.minute(), p.pos, 'tira desde', (105 - ax).toFixed(0), (f.sy - 34).toFixed(0), 'xg', f.xg!.toFixed(2), 'portero a', (105 - m.ax(p.team, g.x)).toFixed(0), (g.y - 34).toFixed(0), g.job, 'jugada', p.job, 'poseedor antes', po); }
      if (f.kind === 'shot') { const ax = m.ax(p.team, f.sx), d = Math.hypot(105 - ax, f.sy - 34); add('T ' + (f.head ? 'cabeza' : (m as any).lastSolo === p.i ? 'solo' : d > 20 ? 'lejos' : d > 13 ? 'medio' : 'cerca')); add('T xg ' + (f.head ? 'cabeza' : d > 20 ? 'lejos' : d > 13 ? 'medio' : 'cerca'), f.xg ?? 0); }
      if (f.kind === 'shot') { const def = m.onPitch[1 - p.team]!.map((i) => m.P[i]!).filter((q) => q.pos !== 'GK' && m.ax(p.team, q.x) > m.ax(p.team, p.x)).length; add('defensas en el tiro', def); add('tiros n'); if (solo && solo.i === p.i) { add('solo: tira'); solo = null; } }
      else if (solo && solo.i === p.i && f.kind !== 'clear') { add(m.ax(p.team, f.ex) < m.ax(p.team, p.x) - 2 ? 'solo: pasa atrás' : 'solo: pasa'); if (process.env.LOG) console.log('SOLO', m.minute(), f.kind, 'de', p.pos, (105 - m.ax(p.team, p.x)).toFixed(0), (m.ay(p.team, p.y) - 34).toFixed(0), 'a', (105 - m.ax(p.team, f.ex)).toFixed(0), (m.ay(p.team, f.ey) - 34).toFixed(0), 'libre', (m as any).clearRun(p), 'desde', (m.t - solo.t).toFixed(1)); solo = null; }
    }
    if (m.ball === 'owned' && m.owner >= 0) {
      const p = m.P[m.owner]!, tm = p.team, ax = m.ax(tm, p.x), ay = m.ay(tm, p.y), opp = (1 - tm) as 0 | 1;
      const D = m.onPitch[opp].map((i) => m.P[i]!).filter((q) => q.pos !== 'GK');
      const near = Math.min(...D.map((q) => Math.hypot(q.x - p.x, q.y - p.y)));
      const z = ax < 35 ? 'propio' : ax < 70 ? 'medio' : 'último';
      add(`cerca ${z}`, near); add(`cerca ${z} n`); if (p.pos !== 'GK') { add(`libre ${z}`, near > 6 ? 1 : 0); }
      const front = D.filter((q) => m.ax(tm, q.x) > ax - 0.3 && Math.abs(m.ay(tm, q.y) - ay) < 3 + (m.ax(tm, q.x) - ax) * 0.5 && Math.abs(m.ay(tm, q.y) - 34) < 22).length;
      if (p.pos !== 'GK' && front === 0 && near > 1.6 && Math.hypot(105 - ax, ay - 34) < 26 && ax > 78 && Math.abs(ay - 34) < 16) { if (!solo || solo.i !== p.i) { add('solo'); solo = { i: p.i, t: m.t }; } }
      if (solo && solo.i !== p.i) { add(m.P[solo.i]!.team === tm ? 'solo: otro' : 'solo: se la quitan'); solo = null; }
      if (ax > 75 && ax < 98) {
        const O = m.onPitch[tm].map((i) => m.P[i]!);
        add('ataque n'); add('en último tercio', O.filter((q) => m.ax(tm, q.x) > 70).length);
        const C = O.filter((q) => ['CM', 'CDM'].includes(q.pos)); add('medios n', C.length); add('medios arriba', C.filter((q) => m.ax(tm, q.x) > 70).length); add('medios a', C.reduce((s, q) => s + ax - m.ax(tm, q.x), 0));
        add('guardan', O.filter((q) => q.pos !== 'GK' && m.ax(tm, q.x) < 62).length);
        add('defienden', D.filter((q) => m.ax(tm, q.x) > ax - 2).length);
      }
    } else if (m.ball === 'dead' && solo) { add('solo: parado'); solo = null; }
    if (m.ball !== 'dead' && m.stepN % 5 === 0) {
      const tm = m.possTeam, off = m.offsideLine(tm), O = m.onPitch[tm].map((i) => m.P[i]!);
      add('seg');
      add('adelantados', O.filter((q) => q.pos !== 'GK' && m.ax(tm, q.x) > off + 0.6).length);
      add('muy adelantados', O.filter((q) => q.pos !== 'GK' && m.ax(tm, q.x) > off + 3).length);
      const G = m.gk(tm); if (G) { const gx = m.ax(tm, G.x); add('gk', gx); if (gx > 19) { add('gk lejos'); if (process.env.LOG) console.log('GK', m.minute(), G.info.name, gx.toFixed(0), G.job, m.dead?.kind ?? m.flight?.kind ?? m.owner, m.onPitch[tm].length, 'pos', G.pos, (G as any).urg); } A['gk max'] = Math.max(A['gk max'] ?? 0, gx); }
      let pairs = 0; for (const t of [0, 1] as const) { const Q = m.onPitch[t].map((i) => m.P[i]!); for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) if (Math.hypot(Q[i]!.x - Q[j]!.x, Q[i]!.y - Q[j]!.y) < 4) pairs++; }
      add('pegados', pairs);
      for (const t of [0, 1] as const) for (const i of m.onPitch[t]) { const q = m.P[i]!; if (q.pos !== 'GK') { const v = Math.hypot(q.vx, q.vy); add('m', v); if (v > 7) add('esprint', v); } }
    }
    if (pas && m.ball === 'owned' && m.owner >= 0) { const ok = m.P[m.owner]!.team === pas.tm; if (ok) add('p ' + pas.k + ' ok'); if (pas.k === 'pass') { const z = Math.min(9, Math.floor(pas.ps * 10)); add('B' + z); if (ok) add('B' + z + 'ok'); } pas = null; }
    { const z = m.ax(m.possTeam, m.bx); if (m.ball === 'owned') { if (z > 70 && !A['_z' + g.seed]) { A['_z' + g.seed] = 1; add('entradas último tercio'); } if (z < 66) A['_z' + g.seed] = 0; const ib = z > 88.5 && Math.abs(m.by - 34) < 20.16; if (ib && !A['_a' + g.seed]) { A['_a' + g.seed] = 1; add('entradas área'); } if (!ib) A['_a' + g.seed] = 0; } if (m.ball === 'dead') A['_z' + g.seed] = A['_a' + g.seed] = 0; }
    po = m.ball === 'owned' ? m.owner : -1; prevBall = m.ball; if (po >= 0) { px = m.P[po]!.x; py = m.P[po]!.y; }
  }
  if (!m.finished) m.runToEnd();
  const r = m.result(); add('n'); add('goles', r.hg + r.ag); if (r.hg === r.ag) add('empates');
  for (const s of r.stats) for (const k of ['shots', 'sot', 'xg', 'passes', 'passes_ok', 'corners', 'fouls', 'yellow', 'red', 'offsides', 'saves', 'tackles', 'bigChances'] as const) add(k, s[k]);
  for (const p of r.players) { add('regates', p.st.dribbles_ok); add('centros', p.st.crosses); }
}
const n = A.n!, q = (k: string, d = 1) => ((A[k] ?? 0) / n).toFixed(d), by = (a: string, b: string, d = 1) => ((A[a] ?? 0) / (A[b] || 1)).toFixed(d);
console.log(`${n} partidos, ${((Date.now() - t0) / n).toFixed(0)} ms/partido`);
console.log(`goles ${q('goles', 2)} (cabeza ${q('goles de cabeza', 2)}, penaltis ${q('penaltis', 2)}) tiros ${q('shots')} puerta ${q('sot')} xG ${q('xg', 2)} claras ${q('bigChances')} | tiro desde ${by('dist tiro', 'tiros con sitio')} m, en el área ${(100 * Number(by('tiros en el área', 'tiros con sitio', 3))).toFixed(0)} %, defensas por delante ${by('defensas en el tiro', 'tiros n')}`);
console.log(`pases ${q('passes', 0)} acierto ${(100 * Number(by('passes_ok', 'passes', 3))).toFixed(1)} % | posesiones/equipo ${(A.posesiones! / n / 2).toFixed(0)}, pases por posesión ${by('passes', 'posesiones')} | centros ${q('centros')} regates ${q('regates')} entradas ${q('tackles')}`);
console.log(`córners ${q('corners')} faltas ${q('fouls')} amarillas ${q('yellow')} rojas ${q('red', 2)} fueras de juego ${q('offsides')} | balón vivo ${((A.vivo! / n) / 60).toFixed(0)} min`);
console.log(`robos en el pie ${q('robos')}, de lejos (>2,5 m) ${q('robos fantasma')}`);
console.log(`solo ante el portero ${q('solo')}: tira ${q('solo: tira')}, pasa ${q('solo: pasa')}, pasa atrás ${q('solo: pasa atrás')}, se la quitan ${q('solo: se la quitan')}, otro ${q('solo: otro')}, parado ${q('solo: parado')}`);
console.log(`en fuera de juego a la vez ${by('adelantados', 'seg', 2)}, por más de 3 m ${by('muy adelantados', 'seg', 2)} | portero propio de media a ${by('gk', 'seg')} m, máx ${A['gk max']!.toFixed(0)} m, lejos ${(100 * Number(by('gk lejos', 'seg', 4))).toFixed(1)} %`);
console.log(`con balón en el último tercio: ${by('en último tercio', 'ataque n')} atacantes allí, medios arriba ${(100 * Number(by('medios arriba', 'medios n', 3))).toFixed(0)} % (a ${by('medios a', 'medios n')} m del balón), se quedan atrás ${by('guardan', 'ataque n')}, rivales por detrás del balón ${by('defienden', 'ataque n')}`);
console.log(`rival más cercano a quien la lleva: campo propio ${by('cerca propio', 'cerca propio n')} m, medio ${by('cerca medio', 'cerca medio n')} m, último tercio ${by('cerca último', 'cerca último n')} m (libre >6 m: ${(100 * Number(by('libre último', 'cerca último n', 3))).toFixed(0)} %)`);
console.log(`compañeros pegados (<4 m) ${by('pegados', 'seg', 2)} | km por jugador ${(A.m! / n / 20 / 1000).toFixed(1)}, a más de 25 km/h ${(A.esprint! / n / 20).toFixed(0)} m`);

console.log('pases', ['pass', 'long', 'through', 'globo', 'gkkick', 'throw'].map((k) => `${k} ${q('p ' + k, 0)} (previsto ${(100 * Number(by('p ' + k + ' ps', 'p ' + k, 3))).toFixed(0)}, real ${(100 * Number(by('p ' + k + ' ok', 'p ' + k, 3))).toFixed(0)} %)`).join(' | '));
console.log('tiros', ['cerca', 'medio', 'lejos', 'cabeza'].map((k) => `${k} ${q('T ' + k)} (xG ${by('T xg ' + k, 'T ' + k, 2)})`).join(' | '), `| entradas al último tercio ${q('entradas último tercio', 0)}, al área ${q('entradas área', 0)} | pases por zonas ${q('zona pase 1', 0)}/${q('zona pase 2', 0)}/${q('zona pase 3', 0)}`);
console.log('previsto → real:', [2, 3, 4, 5, 6, 7, 8, 9].map((z) => `${z}0s ${q('B' + z, 0)}→${(100 * Number(by('B' + z + 'ok', 'B' + z, 3))).toFixed(0)}%`).join('  '));
console.log('reanudaciones:', ['throw', 'goalkick', 'corner', 'freekick', 'penalty', 'kickoff'].map((k) => `${k} ${q('R ' + k)}`).join('  '));
