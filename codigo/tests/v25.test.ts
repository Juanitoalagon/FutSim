/** Lo nuevo de la 2.5: media coherente, rasgos, tiro claro, entrenador, tácticas guardadas, club y ojeadores. */
import { beforeAll, describe, expect, it } from 'vitest';
import type { Db } from '../src/core/schema';
import { getSetting, setSetting } from '../src/core/schema';
import { freshDb } from './helpers';
import * as G from '../src/core/game';
import * as Q from '../src/core/queries';
import { Match } from '../src/core/engine';
import { makeTeams } from '../scripts/teams';
import { type SquadPlayer, bestRole, knowsPos, placeValue, rateIn, rolesFor, slotPos } from '../src/core/tactics';
import { styleBonus, styleWhat } from '../src/core/styles';
import { gamePlan } from '../src/core/plan';
import { getClub, getUniverse, readyTactic, toSquad } from '../src/core/season';
import { REGIONS, sendScout, signYouth, weekScouts } from '../src/core/youth';
import { matchIncome, monthly, upgradeFacility, yearly } from '../src/core/finance';
import { facility } from '../src/core/career';

const T = makeTeams(7);
const squadOf = (i: number): SquadPlayer[] => T[i]!.team.squad.map((p) => ({ id: p.id, short: p.short, positions: p.positions, attrs: p.attrs, foot: p.foot, weak_foot: p.weak_foot, ovr: p.ovr, condition: 100, available: true, nationality: 'ES' }));

describe('media del jugador', () => {
  it('en su mejor papel de su puesto rinde su media o unos puntos más, y fuera de él menos', () => {
    for (const p of squadOf(0)) {
      const best = Math.max(...p.positions.flatMap((q) => rolesFor(q).map((r) => rateIn(p, q, r.key))));
      expect(best).toBeGreaterThan(p.ovr - 1e-6);
      expect(best).toBeLessThan(p.ovr + 4.001);
      if (p.positions[0] === 'ST') expect(rateIn(p, 'CB', bestRole(p, 'CB'))).toBeLessThan(p.ovr - 5);
    }
  });
});

describe('rasgos', () => {
  it('todos los de los datos hacen algo y se explican', () => {
    for (const s of ['Relentless', 'Dead Ball', 'Quick Step', 'Long Throw', 'Block', 'Footwork', 'Far Throw', 'Gamechanger', 'Inventive', 'Enforcer', 'Injury Prone', 'Deflector', 'Chip Shot', '1v1 Close Down']) {
      expect(Object.values(styleBonus([s])).some((v) => v !== 0), s).toBe(true);
      expect(styleWhat(s).length, s).toBeGreaterThan(8);
    }
    expect(styleBonus(['Relentless+']).stamina).toBeGreaterThan(styleBonus(['Relentless']).stamina);
  });
  it('el incansable llega más entero al final', () => {
    const run = (styles: string[]) => { const h = structuredClone(T[1]!.team); for (const p of h.squad) p.styles = styles; const m = new Match({ ...h, ai: false }, { ...T[2]!.team, ai: false }, 5); while (m.t < 80 * 60 && !m.finished) m.step(); return m.onPitch[0].reduce((s, i) => s + m.P[i]!.energy, 0); };
    expect(run(['Relentless'])).toBeGreaterThan(run([]) + 5);
  });
});

describe('partido', () => {
  it('nadie se guarda un gol hecho: las ocasiones clarísimas acaban en tiro', () => {
    let clear = 0, shot = 0;
    for (let i = 0; i < 16; i++) {
      const m = new Match({ ...T[i % 8]!.team, ai: true }, { ...T[(i % 8) + 9]!.team, ai: true }, 40 + i) as any; let own = -1, best = 0;
      while (!m.finished) {
        m.step(); const o = m.ball === 'owned' ? m.owner : -1;
        if (o !== own) { if (own >= 0 && best > 0.4) { clear++; if (m.ball === 'flight' && m.flight.kind === 'shot' && m.flight.from === own) shot++; } own = o; best = 0; }
        if (o >= 0 && m.P[o].pos !== 'GK') { const p = m.P[o], ax = m.ax(p.team, p.x); if (ax > 82) best = Math.max(best, m.shotXg(p, ax, m.ay(p.team, p.y))); }
      }
    }
    expect(clear).toBeGreaterThan(2);
    expect(shot / clear).toBeGreaterThan(0.8);
  });
  it('el entrenador gasta los cambios y toca algo cuando va perdiendo', () => {
    let subs = 0, moved = 0, behind = 0;
    for (let i = 0; i < 10; i++) {
      const m = new Match({ ...T[i]!.team, ai: true }, { ...T[19 - i]!.team, ai: true }, 70 + i); let at60: number[] | null = null;
      while (!m.finished) { m.step(); if (!at60 && m.t >= 3600) at60 = [...m.score]; }
      for (const t of [0, 1] as const) { subs += m.stats[t].subs; if (at60![t]! < at60![1 - t]!) { behind++; if (m.events.some((e) => e.kind === 'tactic' && e.team === t && e.t > 2400)) moved++; } }
    }
    expect(subs / 20).toBeGreaterThan(4);
    expect(moved / Math.max(1, behind)).toBeGreaterThan(0.75);
  });
  it('una táctica guardada se puede poner a mitad con los que están jugando', () => {
    const m = new Match({ ...T[3]!.team, ai: false }, { ...T[5]!.team, ai: false }, 9); while (m.t < 1200) m.step();
    const other = { ...T[4]!.team.tactic, instr: { ...T[4]!.team.tactic.instr, press: 77, shapeDef: 'cinco' as const } }, before = m.onPitch[0].slice().sort();
    expect(m.apply(m.presetIv(0, other))).toBeNull();
    expect(m.onPitch[0].slice().sort()).toEqual(before);
    expect(m.tactic[0].instr.press).toBe(77);
    expect(new Set(m.tactic[0].slots.map((s) => `${s.row}${s.col}`))).toEqual(new Set(other.slots.map((s) => `${s.row}${s.col}`)));
    expect(m.gk(0)).not.toBeNull();
  });
});

describe('plan contra el rival', () => {
  it('no depende de cómo lo tuvieras y da dos ideas distintas', () => {
    const sq = squadOf(6), base = T[6]!.team.tactic; let changed = 0;
    for (let k = 7; k < 17; k++) {
      const o = { coach: 90, home: true, levels: [70, 72] as [number, number], seed: k, stay: 0, second: true };
      const p = gamePlan(base, sq, T[k]!.team.tactic, squadOf(k), o);
      expect(p.tactic.slots.every((s) => s.pid !== null)).toBe(true);
      expect(new Set(p.tactic.slots.map((s) => s.pid)).size).toBe(11);
      if (p.alt) expect(p.alt.tactic.formation).not.toBe(p.tactic.formation);
      expect(p.notes[0]!.why.length).toBeGreaterThan(10);
      if (p.tactic.formation !== base.formation) changed++;
      const by = new Map(sq.map((x) => [x.id, x]));
      expect(p.tactic.slots.filter((s) => !knowsPos(by.get(s.pid!)!.positions, slotPos(s))).length).toBeLessThan(3);
      expect(placeValue(by.get(p.tactic.slots[0]!.pid!)!, slotPos(p.tactic.slots[0]!))).toBeGreaterThan(20);
    }
    expect(changed).toBeGreaterThan(0);
  });
});

describe('club', () => {
  let db: Db;
  beforeAll(async () => { db = await freshDb(); G.newGame(db, 25); G.chooseClub(db, Q.clubList(db)[8]!.id); });
  it('guarda, cambia y borra tácticas', () => {
    const t = readyTactic(db, getUniverse(db)!.user_club_id!, undefined, true).tactic;
    expect(G.savePreset(db, 'Fuera', t).ok).toBe(true);
    expect(G.savePreset(db, 'fuera', { ...t, formation: '5-3-2' }).list).toHaveLength(1);
    for (let i = 0; i < 4; i++) G.savePreset(db, `n${i}`, t);
    expect(G.savePreset(db, 'una más', t).ok).toBe(false);
    expect(G.dropPreset(db, 'n0')).toHaveLength(4);
  });
  it('tienda, bares y accesos dan dinero', () => {
    const me = getUniverse(db)!.user_club_id!; db.exec('UPDATE club SET budget = 90000000 WHERE id = ?', [me]);
    const shop = facility(db, 'shop'), a = yearly(db, 'shop', shop)!;
    for (const k of ['shop', 'food', 'access'] as const) while (facility(db, k) < 3) expect(upgradeFacility(db, k).ok).toBe(true);
    expect(yearly(db, 'shop', 3)!).toBeGreaterThan(a);
    const f = db.rows<any>('SELECT * FROM fixture WHERE home_id = ? LIMIT 1', [me])[0];
    matchIncome(db, f); monthly(db, getUniverse(db)!, 0, 31);
    const kinds = new Set(db.rows<{ kind: string }>('SELECT kind FROM ledger').map((r) => r.kind));
    expect(kinds.has('tienda')).toBe(true); expect(kinds.has('bares')).toBe(true);
  });
  it('el ojeador va, vuelve con lo que se le pidió y se puede fichar', () => {
    const u = getUniverse(db)!; setSetting(db, 'fac_scouting', '1');
    expect(sendScout(db, 'brasil', 'ST', 'poacher').ok).toBe(true);
    expect(sendScout(db, 'casa', '', '').ok).toBe(false); // solo hay uno
    weekScouts(db, u, u.day + 7); expect(Q.scouts(db).done).toHaveLength(0);
    weekScouts(db, u, u.day + 60);
    const s = Q.scouts(db); expect(s.out).toHaveLength(0); expect(s.done).toHaveLength(1);
    expect(s.done[0]!.list.length).toBeGreaterThan(2);
    expect(s.done[0]!.list.every((p) => p.nat === 'BR' && p.pos === 'ST')).toBe(true);
    const n = s.done[0]!.list[0]!;
    expect(signYouth(db, n.name).ok).toBe(true);
    expect(Q.scouts(db).done[0]!.list.some((p) => p.name === n.name)).toBe(false);
    expect(REGIONS.length).toBeGreaterThan(10);
  });
  it('los interesados no son míos, se pueden pagar y dicen por qué', () => {
    const me = getUniverse(db)!.user_club_id!, l = Q.interested(db);
    for (const p of l.list) { expect(p.why.length).toBeGreaterThan(8); expect(db.rows<any>('SELECT club_id FROM player WHERE id = ?', [p.id])[0].club_id).not.toBe(me); }
    expect(getClub(db, me).id).toBe(me); void toSquad; void getSetting;
  });
});
