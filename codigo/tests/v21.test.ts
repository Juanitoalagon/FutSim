import { beforeAll, describe, expect, it } from 'vitest';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { type Db, getSetting, migrate, setSetting } from '../src/core/schema';
import { createUniverse } from '../src/core/world';
import { ensureAcademy, effortOf, recentShare, setEffort, trainPlan, weekly } from '../src/core/career';
import { bend, Match } from '../src/core/engine';
import { ACADEMY_MAX, YOUTH_POS, f7Call, nextF7, playF7, setF7Call, signYouth, youthMarket } from '../src/core/youth';
import { DEFAULT_INSTR, FORMATION_NAMES, PLANS, type PlanKey, type SquadPlayer, emptySlots, phaseSlots, pickBench, pickTakers, BENCH_ORDER } from '../src/core/tactics';
import { askingFee, buyPlayer, counterOffer, renew, renewDemand, setNoSell, wageDemand } from '../src/core/market';
import { type FixtureRow, chooseKits, getClub, saveResult, teamsFor, toSquad, type PlayerRow } from '../src/core/season';
import { demand, gateOf, setTicket, setTicketAuto, facilityCost } from '../src/core/finance';
import { STYLES, styleMatch } from '../src/core/styles';
import { formKey, tiltFor, TILT } from '../src/core/realform';
import { offers, recommended, searchPlayers } from '../src/core/queries';

let sqlite3: Awaited<ReturnType<typeof sqlite3InitModule>>;
beforeAll(async () => { sqlite3 = await sqlite3InitModule(); });
const fresh = (seed = 11): Db => {
  const db = wrapDb(new sqlite3.oo1.DB(':memory:') as never); migrate(db); createUniverse(db, seed);
  const c = db.rows<{ id: number }>('SELECT id FROM club WHERE comp_id = 1 ORDER BY level DESC LIMIT 1 OFFSET 4')[0]!.id;
  db.exec('UPDATE universe SET user_club_id = ?', [c]);
  return db;
};
const meOf = (db: Db) => db.rows<{ u: number }>('SELECT user_club_id AS u FROM universe')[0]!.u;
const fixture = (db: Db, n = 0) => db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 ORDER BY id LIMIT 1 OFFSET ?', [n])[0]!;

describe('formas y planes', () => {
  it('cada forma mueve gente pero siempre quedan once, un portero y defensa', () => {
    for (const f of FORMATION_NAMES) for (const att of [true, false]) for (const k of att ? ['base', 'laterales', 'izquierda', 'derecha', 'salida3', 'pivote'] : ['base', 'cinco', 'extremos', 'dos', 'cerrado']) {
      const s = phaseSlots(emptySlots(f), att ? { shapeAtt: k as never } : { shapeDef: k as never }, att);
      expect(s).toHaveLength(11);
      expect(s.filter((x) => x.row === 0)).toHaveLength(1);
      expect(s.filter((x) => x.row === 1).length, `${f} ${k}`).toBeGreaterThanOrEqual(2);
      for (const x of s) { expect(x.row).toBeLessThanOrEqual(5); expect(x.col).toBeGreaterThanOrEqual(0); expect(x.col).toBeLessThanOrEqual(4); }
    }
  });
  it('los planes rápidos se ponen y se quitan sin perder a nadie', () => {
    const db = fresh(), t = teamsFor(db, fixture(db)), m = new Match(t.home, t.away, 5);
    for (let i = 0; i < 400; i++) m.step();
    for (const k of [...Object.keys(PLANS), 'mio'] as PlanKey[]) {
      expect(m.apply(m.planIv(0, k))).toBeNull();
      expect(m.planOf[0]).toBe(k);
      const ids = m.tactic[0].slots.map((s) => s.pid).filter((x) => x !== null);
      expect(new Set(ids).size).toBe(11);
      expect(m.onPitch[0]).toHaveLength(11);
      for (let i = 0; i < 60; i++) m.step();
    }
    expect(m.tactic[0].instr.mentality).toBe({ ...DEFAULT_INSTR, ...t.home.tactic.instr }.mentality);
  });
  it('con órdenes del entrenador el partido acaba, y repetirlo da lo mismo', () => {
    const db = fresh(); const run = () => { const t = teamsFor(db, fixture(db, 3)); return new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, 77).runToEnd(); };
    const a = run(), b = run();
    expect([a.hg, a.ag, a.events.length]).toEqual([b.hg, b.ag, b.events.length]);
  });
});

describe('efecto y balón parado', () => {
  it('el balón con efecto sale abierto y acaba donde iba', () => {
    const f = { sx: 0, sy: 0, ex: 20, ey: 0, curl: 2 };
    expect(bend(f, 0)[1]).toBeCloseTo(0); expect(bend(f, 1)[1]).toBeCloseTo(0);
    expect(bend(f, 0.5)[1]).toBeCloseTo(2); // de derecha: por la derecha del que golpea
    expect(bend({ ...f, curl: -2 }, 0.5)[1]).toBeCloseTo(-2);
  });
  it('lanzadores: a igualdad, cada lado para la pierna que cierra la rosca', () => {
    const db = fresh(), base = toSquad(db.rows<PlayerRow>("SELECT * FROM player WHERE positions LIKE 'CM%' LIMIT 1")[0]!);
    const d = { ...base, id: 1, foot: 'D' as const }, i = { ...base, id: 2, foot: 'I' as const }, t = pickTakers([d, i]);
    expect([t.fk, t.ck, t.fkR, t.ckR]).toEqual([1, 1, 2, 2]);
    expect(pickTakers([d, i], { pk: 2, fk: 2, ck: 99 }).fk).toBe(2);
  });
});

describe('banquillo y equipaciones', () => {
  it('el banquillo automático va por orden y cubre todas las zonas', () => {
    const db = fresh(), me = meOf(db), sq = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ?', [me]).map(toSquad);
    const xi = teamsFor(db, db.rows<FixtureRow>('SELECT * FROM fixture WHERE home_id = ? LIMIT 1', [me])[0]!).home.tactic.slots;
    const b = pickBench(xi, sq).map((id) => sq.find((p) => p.id === id)!) as SquadPlayer[];
    const at = b.map((p) => BENCH_ORDER.indexOf(p.positions[0]!));
    expect([...at].sort((x, y) => x - y)).toEqual(at);
    expect(b[0]!.positions[0]).toBe('GK');
    expect(b.filter((p) => ['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(p.positions[0]!)).length).toBeLessThanOrEqual(4);
    expect(b.some((p) => ['ST', 'CF', 'LW', 'RW', 'CAM', 'LM', 'RM'].includes(p.positions[0]!))).toBe(true);
  });
  it('rayas blancas contra blanco: el visitante se cambia', () => {
    const kit = (shirt: string, shirt2: string, pattern: string) => ({ shirt, shirt2, shorts: shirt, socks: shirt, pattern });
    const club = (h: unknown, a: unknown) => ({ kits: JSON.stringify({ home: h, away: a }) }) as never;
    const [, k] = chooseKits(club(kit('#1a52b0', '#f4f4f4', 'stripes'), kit('#1b1e27', '#1b1e27', 'solid')), club(kit('#f4f4f4', '#0c5a3c', 'solid'), kit('#0c5a3c', '#f4f4f4', 'solid')));
    expect(k.shirt).not.toBe('#f4f4f4');
  });
});

describe('mercado', () => {
  it('se puede ofrecer cualquier cantidad y van bajando hasta su mínimo', () => {
    const db = fresh(), me = meOf(db);
    db.exec('UPDATE club SET budget = 900000000, wage_budget = 900000000 WHERE id = ?', [me]);
    const lv = getClub(db, me).level;
    const p = db.rows<PlayerRow>('SELECT p.* FROM player p JOIN club c ON c.id = p.club_id WHERE c.comp_id = 1 AND c.id != ? AND p.ovr BETWEEN ? AND ? AND c.level < ? ORDER BY p.id LIMIT 1', [me, lv - 6, lv, lv])[0]!;
    const ask = askingFee(db, p), wage = wageDemand(db, p, me);
    const r1 = buyPlayer(db, p.id, Math.round(ask * 0.7313), wage, 3);
    expect(r1.ok).toBe(false); expect(r1.counterFee!).toBeLessThan(ask);
    const r2 = buyPlayer(db, p.id, Math.round(ask * 0.76), wage, 3);
    if (!r2.ok) expect(r2.counterFee!).toBeLessThanOrEqual(r1.counterFee!);
    // con lo último que piden, siempre se cierra
    const r3 = r2.ok ? r2 : buyPlayer(db, p.id, r2.counterFee!, wage, 3);
    expect(r3.ok).toBe(true);
    expect(db.rows('SELECT 1 FROM nego WHERE player_id = ?', [p.id])).toHaveLength(0);
  });
  it('con ofertas ridículas se levantan de la mesa', () => {
    const db = fresh(), me = meOf(db), p = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? ORDER BY ovr DESC LIMIT 1', [me])[0]!;
    const d = renewDemand(db, p);
    expect(renew(db, p.id, d * 0.3, 3).ok).toBe(false);
    expect(renew(db, p.id, d * 0.3, 3).patience).toBe(0);
    expect(renew(db, p.id, d, 3).ok).toBe(false);
    db.exec('UPDATE universe SET day = day + 15');
    expect(renew(db, p.id, d * 1.1, 3).ok).toBe(true);
  });
  it('las ofertas dicen si está en venta; se puede pedir más y hacer intransferible', () => {
    const db = fresh(), me = meOf(db), ps = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? ORDER BY ovr DESC LIMIT 2', [me]), b = db.rows<{ id: number }>('SELECT id FROM club WHERE id != ? AND comp_id = 1 LIMIT 1', [me])[0]!.id;
    db.exec('UPDATE club SET budget = 900000000 WHERE id = ?', [b]);
    db.exec('UPDATE player SET listed = 1 WHERE id = ?', [ps[0]!.id]);
    for (const p of ps) db.exec('INSERT INTO offer (season, day, player_id, from_club, fee) VALUES (2026, 0, ?, ?, 10000000)', [p.id, b]);
    const l = offers(db);
    expect(l.find((o) => o.player_id === ps[0]!.id)!.listed).toBe(true); expect(l.find((o) => o.player_id === ps[1]!.id)!.listed).toBe(false);
    expect(counterOffer(db, l[0]!.id, 10_100_000).ok).toBe(true);
    expect(counterOffer(db, l[0]!.id, 90_000_000).ok).toBe(false);
    setNoSell(db, ps[1]!.id, true);
    expect(offers(db).some((o) => o.player_id === ps[1]!.id)).toBe(false);
  });
  it('buscar y recomendar por estilo de juego', () => {
    const db = fresh();
    db.exec('UPDATE club SET budget = 60000000 WHERE id = ?', [meOf(db)]);
    const all = searchPlayers(db, { pos: ['LB'] }), wb = searchPlayers(db, { pos: ['LB'], role: 'wb' });
    expect(wb.length).toBeGreaterThan(0); expect(all.length).toBeGreaterThan(0);
    expect(wb.every((p) => p.inRole !== null)).toBe(true);
    for (let i = 1; i < wb.length; i++) expect(wb[i - 1]!.inRole!).toBeGreaterThanOrEqual(wb[i]!.inRole!);
    expect((recommended(db, 'LB', 'wb') as { role: string | null }).role).toBe('wb');
  });
});

describe('cantera', () => {
  it('al empezar hay al menos uno de cada puesto y los torneos les hacen crecer', () => {
    const db = fresh(); ensureAcademy(db);
    const kids = db.rows<{ id: number; positions: string; ovr: number }>('SELECT * FROM prospect');
    for (const p of YOUTH_POS) expect(kids.some((k) => k.positions.split(',')[0] === p), p).toBe(true);
    const c = f7Call(db); expect(c.ids).toHaveLength(10); expect(c.auto).toBe(true);
    setF7Call(db, kids.slice(0, 8).map((k) => k.id)); expect(f7Call(db).ids.slice(0, 8)).toEqual(kids.slice(0, 8).map((k) => k.id));
    const cup = playF7(db, 56)!;
    expect(cup.games.length).toBeGreaterThanOrEqual(3); expect(cup.squad).toHaveLength(10);
    for (const g of cup.games) expect(g.scorers).toHaveLength(g.gf);
    const now = db.rows<{ id: number; ovr: number }>('SELECT id, ovr FROM prospect');
    expect(cup.squad.every((p) => now.find((k) => k.id === p.id)!.ovr >= kids.find((k) => k.id === p.id)!.ovr)).toBe(true);
    expect(nextF7(0)).not.toBeNull();
  });
  it('se fichan chavales y sale el dinero de la caja', () => {
    const db = fresh(), me = meOf(db); ensureAcademy(db); db.exec('UPDATE club SET budget = 90000000 WHERE id = ?', [me]);
    const t = youthMarket(db)[0]!, n = db.rows('SELECT 1 FROM prospect').length;
    expect(signYouth(db, t.name).ok).toBe(true);
    expect(db.rows('SELECT 1 FROM prospect').length).toBe(n + 1); expect(n).toBeLessThan(ACADEMY_MAX);
    expect(getClub(db, me).budget).toBe(90000000 - t.fee);
    expect(signYouth(db, t.name).ok).toBe(false);
    expect(youthMarket(db).some((x) => x.name === t.name)).toBe(false);
  });
});

describe('entrenamiento, estilos y economía', () => {
  it('entrena fuerte quien no juega y suave quien juega mucho', () => {
    const db = fresh(), me = meOf(db), p = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? LIMIT 1', [me])[0]!, plan = trainPlan(db);
    expect(plan.intensity).toBe(0);
    expect(effortOf({ ...p, load: 5 } as never, plan, 0, true)).toEqual({ v: 3, auto: true });
    expect(effortOf({ ...p, load: 5 } as never, plan, 0.95, true).v).toBe(1);
    expect(effortOf({ ...p, load: 60 } as never, plan, 0, true).v).toBe(1);
    setEffort(db, p.id, 2);
    expect(effortOf(db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [p.id])[0]!, plan, 0, true)).toEqual({ v: 2, auto: false });
    const u = db.rows<never>('SELECT * FROM universe')[0]!; expect(recentShare(db, u).size).toBe(0);
    weekly(db, u, 7);
  });
  it('un estilo se aprende haciendo lo suyo muchos partidos', () => {
    const db = fresh(), me = meOf(db), r = db.rows<PlayerRow>("SELECT * FROM player WHERE club_id = ? AND positions LIKE 'LW%' OR club_id = ? AND positions LIKE 'RW%' LIMIT 1", [me, me])[0]!;
    const s = toSquad(r); s.attrs.dribbling = 90; s.attrs.ball_control = 90;
    const p = { id: r.id, short: r.short, ovr: r.ovr, styles: [] as string[], book: { p: {} } };
    const st = { goals: 0, shots: 0, key_passes: 0, crosses: 0, dribbles_ok: 4, tackles_ok: 0, interceptions: 0, clearances: 0, saves: 0, passes_ok: 5, minutes: 10 };
    for (let i = 0; i < 60; i++) styleMatch(db, p, s.attrs, s.positions[0]!, st, 2026);
    expect(p.styles).toContain('Technical');
    expect(Object.keys(STYLES).every((k) => STYLES[k]!.keys.length === 2)).toBe(true);
  });
  it('el precio automático da al menos tanta caja como el fijo, y las mejoras cuestan cada vez más', () => {
    const db = fresh(), me = meOf(db), f = db.rows<FixtureRow>('SELECT * FROM fixture WHERE home_id = ? LIMIT 1', [me])[0]!;
    const auto = gateOf(db, f); setTicketAuto(db, false); setTicket(db, 1); const fixed = gateOf(db, f);
    expect(auto.eur).toBeGreaterThanOrEqual(fixed.eur * 0.999); expect(auto.crowd).toBeLessThanOrEqual(auto.cap); expect(demand(db)).toBeGreaterThan(0);
    const cost = [0, 1, 2, 3, 4].map((n) => { setSetting(db, 'fac_academy', String(n)); return facilityCost(db, 'academy')!; });
    for (let i = 1; i < 5; i++) expect(cost[i]!).toBeGreaterThan(cost[i - 1]! * 1.3);
    expect(getSetting(db, 'ticket_auto')).toBe('0');
  });
  it('quinta amarilla de liga, un partido; las de copa no cuentan', () => {
    const db = fresh(), f = fixture(db), t = teamsFor(db, f), r = new Match({ ...t.home, ai: true }, { ...t.away, ai: true }, 3).runToEnd();
    const p = r.players.find((x) => x.st.started && !x.st.red)!; p.st.yellow = 1; p.st.red = 0;
    db.exec('UPDATE player SET yellows = 4, ban = 0 WHERE id = ?', [p.id]);
    saveResult(db, { ...f, comp_id: 3 }, r, false);
    expect(db.rows<{ y: number; b: number }>('SELECT yellows AS y, ban AS b FROM player WHERE id = ?', [p.id])[0]).toEqual({ y: 4, b: 0 });
    saveResult(db, f, r, false);
    expect(db.rows<{ y: number; b: number }>('SELECT yellows AS y, ban AS b FROM player WHERE id = ?', [p.id])[0]).toEqual({ y: 0, b: 1 });
  });
  it('la forma real de cada equipo se apaga en dos temporadas', () => {
    expect(Object.keys(TILT)).toHaveLength(20);
    expect(formKey('Real Sociedad B')).toBeNull(); expect(formKey('Atlético')).toBe('atletico madrid'); expect(formKey('Real Madrid')).toBe('real madrid');
    expect(tiltFor('Real Madrid', 0)).toEqual(TILT['real madrid']); expect(tiltFor('Real Madrid', 2)).toBeUndefined(); expect(tiltFor('Un equipo cualquiera', 0)).toBeUndefined();
  });
});
