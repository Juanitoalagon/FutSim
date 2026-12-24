/** Colocaciones con plantillas reales: dibujos de ida y vuelta, cambios automáticos y que nadie se quede sin sitio. */
import { readFileSync } from 'node:fs';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate } from '../src/core/schema';
import { Match, setCalibration } from '../src/core/engine';
import { FORMATION_NAMES, changeFormation, knowsPos, slotPos, type SquadPlayer } from '../src/core/tactics';
import { Rng } from '../src/core/rng';
import { POS_ES } from '../src/core/attributes';
import { createRealUniverse, parseSquadsFile } from '../src/core/realworld';
import { teamsFor, type FixtureRow } from '../src/core/season';
setCalibration('real');
const sqlite3: any = await sqlite3InitModule();
const db = wrapDb(new sqlite3.oo1.DB(':memory:'));
migrate(db);
createRealUniverse(db, parseSquadsFile(readFileSync(process.argv[2]!, 'utf8')), 4242, { country: 'Spain' });
const bar = db.rows<{ id: number; short: string }>("SELECT id, short FROM club WHERE name LIKE '%Barcelona%' OR short LIKE 'Bar%' LIMIT 1")[0]!;
const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 AND (home_id = ? OR away_id = ?) ORDER BY id LIMIT 30', [bar.id, bar.id]);
const show = (m: Match, tm: 0 | 1) => m.tactic[tm].slots.map((s) => `${POS_ES[slotPos(s)]}:${m.P.find((p) => p.info.id === s.pid)?.info.short.split(' ').pop() ?? '—'}`).join(' ');
const bad = (m: Match) => ([0, 1] as const).some((tm) => { const sl = m.tactic[tm].slots; return m.onPitch[tm].some((i) => sl[m.P[i]!.slot]?.pid !== m.P[i]!.info.id) || sl.filter((s) => s.pid !== null).length !== m.onPitch[tm].length || new Set(m.onPitch[tm].map((i) => m.P[i]!.slot)).size !== m.onPitch[tm].length; });
let subs = 0, wrong = 0, broken = 0, reds = 0;
const t0 = Date.now();
for (const [k, f] of fx.entries()) {
  const t = teamsFor(db, f);
  t.home.ai = t.away.ai = true;
  const m = new Match(t.home, t.away, f.seed);
  const me = (f.home_id === bar.id ? 0 : 1) as 0 | 1;
  if (k === 0) {
    console.log('salida ', m.tactic[me].formation, show(m, me));
    const pl = (): SquadPlayer[] => m.onPitch[me].map((i) => m.P[i]!.info).map((p) => ({ ...p, available: true, nationality: 'ES' }) as SquadPlayer);
    const f0 = m.tactic[me].formation, s0 = show(m, me);
    for (const q of ['4-3-3', '4-4-2', '3-5-2', '4-2-3-1', '5-3-2', f0]) { if (q === m.tactic[me].formation) continue; m.reform(me, changeFormation(m.tactic[me], q, pl())); console.log(q.padEnd(8), show(m, me)); }
    console.log('vuelve igual:', s0 === show(m, me));
  }
  let ev = m.events.length;
  const r = new Rng(k + 1);
  while (!m.finished) {
    m.step();
    if (m.stepN % 3000 === 0 && k % 2) for (const tm of [0, 1] as const) { const pl = m.onPitch[tm].map((i) => ({ ...m.P[i]!.info, available: true, nationality: 'ES' }) as SquadPlayer); m.reform(tm, changeFormation(m.tactic[tm], r.pick(FORMATION_NAMES), pl)); }
    if (bad(m)) { broken++; console.log('ROTO', k, m.minute(), show(m, 0)); break; }
    for (; ev < m.events.length; ev++) {
      const e = m.events[ev]!;
      if (e.kind === 'red') reds++;
      if (e.kind !== 'sub') continue;
      subs++;
      const p = m.P.find((q) => q.info.id === e.pid)!, o = m.P.find((q) => q.info.id === e.pid2)!;
      const no = m.onPitch[p.team].map((i) => m.P[i]!).filter((q) => !knowsPos(q.info.positions, q.pos));
      if (no.length && !(k % 2)) wrong++;
      if (p.team === me && k < 8) console.log(`  ${e.min} ${o.info.short} (${POS_ES[o.pos]}) → ${p.info.short} ${Math.round(p.info.ovr)} [${p.info.positions.map((x) => POS_ES[x])}] juega de ${POS_ES[p.pos]}${o.injured ? ' (lesión)' : ''}${no.length ? ' FUERA DE SITIO: ' + no.map((q) => q.info.short + ' ' + POS_ES[q.pos]) : ''}`);
    }
  }
}
console.log({ partidos: fx.length, subs, wrong, broken, reds, ms: Math.round((Date.now() - t0) / fx.length) });
