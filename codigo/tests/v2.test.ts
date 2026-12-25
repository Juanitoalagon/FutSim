import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import * as C from '../src/core/career';
import * as F from '../src/core/finance';
import * as G from '../src/core/game';
import * as M from '../src/core/market';
import * as Q from '../src/core/queries';
import { createClub } from '../src/core/myclub';
import type { Db } from '../src/core/schema';
import { chances, fitOf, fitTotal, profile } from '../src/core/fit';
import { bestInstr, gamePlan } from '../src/core/plan';
import { type FixtureRow, afterMatchDay, clubPlayers, dailyUpdate, ensureEleven, getUniverse, nextEventDay, quickPlay, readyTactic, seasonFinished, teamsFor, toSquad } from '../src/core/season';
import { DEFAULT_INSTR, type Instructions, slotPos } from '../src/core/tactics';

const id = (db: Db, short: string) => db.rows<{ id: number }>('SELECT id FROM club WHERE short = ?', [short])[0]!.id;
/** Avanza la temporada con resultados rápidos hasta un día (o hasta el final). */
function rush(db: Db, until = 999) {
  for (let g = 0; g < 500; g++) {
    const u = getUniverse(db)!;
    if (seasonFinished(db, u)) return;
    const d = nextEventDay(db, u);
    if (d === null) { db.exec('UPDATE universe SET day = 335'); afterMatchDay(db, u.day); continue; }
    if (d >= until) { dailyUpdate(db, u.day, until); db.exec('UPDATE universe SET day = ?', [until]); return; }
    if (d > u.day) dailyUpdate(db, u.day, d);
    db.exec('UPDATE universe SET day = ?', [d]);
    const lv = new Map(db.rows<{ id: number; level: number }>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
    for (const f of db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND day = ? AND played = 0', [u.season, d])) quickPlay(db, f, lv);
    afterMatchDay(db, d);
  }
}

describe('nadie sale sin portero', () => {
  it('ningún club europeo se queda sin once por los extracomunitarios', async () => {
    const db = await freshDb();
    G.newGame(db, 21);
    const me = id(db, 'FCB');
    db.exec('UPDATE universe SET user_club_id = ?', [me]);
    for (const c of db.rows<{ id: number; name: string }>('SELECT id, name FROM club')) {
      if (c.id === me) continue;
      const f = { id: 1, season: 2026, comp_id: 10, round: 1, day: 39, home_id: me, away_id: c.id, seed: c.id, label: null } as unknown as FixtureRow;
      const t = teamsFor(db, f).away;
      const on = t.tactic.slots.filter((s) => s.pid !== null);
      expect(on.length, c.name).toBe(11);
      expect(new Set(on.map((s) => s.pid)).size, c.name).toBe(11);
      const gk = t.tactic.slots.find((s) => slotPos(s) === 'GK')!;
      expect(t.squad.find((p) => p.id === gk.pid)!.positions[0], c.name).toBe('GK');
    }
  }, 60000);
  it('si se lesionan todos los porteros, sube uno del filial', async () => {
    const db = await freshDb();
    G.newGame(db, 22);
    const b = id(db, 'BET');
    db.exec("UPDATE player SET injury_days = 40 WHERE club_id = ? AND positions LIKE 'GK%'", [b]);
    expect(ensureEleven(db, b).length).toBe(1);
    expect(clubPlayers(db, b).some((p) => p.positions.startsWith('GK') && p.injury_days === 0)).toBe(true);
    expect(ensureEleven(db, b).length).toBe(0);
  });
});

describe('cansancio y progresión', () => {
  it('jugar dos veces por semana carga mucho más que una', async () => {
    const db = await freshDb();
    G.newGame(db, 23);
    const b = id(db, 'BET');
    G.chooseClub(db, b);
    const [one, two] = clubPlayers(db, b).slice(5, 7).map((p) => p.id);
    db.exec('UPDATE player SET stamina = 78 WHERE id IN (?, ?)', [one, two]);
    const play = (p: number) => db.exec('UPDATE player SET load = load + 17 - stamina * 0.06, condition = condition - 19 WHERE id = ?', [p]);
    for (let w = 0; w < 10; w++) { play(one!); play(two!); C.rest(db, 3, b); play(two!); C.rest(db, 4, b); }
    const v = (p: number) => db.rows<{ load: number; condition: number }>('SELECT load, condition FROM player WHERE id = ?', [p])[0]!;
    expect(v(one!).load).toBeLessThan(28);
    expect(v(one!).condition).toBeGreaterThan(96);
    expect(v(two!).load).toBeGreaterThan(38);
    expect(v(two!).condition).toBeLessThan(97);
  });
  it('un joven que juega mejora; quien rinde mal baja; con topes', async () => {
    const db = await freshDb();
    G.newGame(db, 24);
    const u = getUniverse(db)!;
    const p0 = db.rows<{ id: number }>('SELECT id FROM player WHERE ? - birth_year = 19 AND pot - ovr >= 8 LIMIT 1', [u.season])[0]!.id;
    const q0 = db.rows<{ id: number }>('SELECT id FROM player WHERE ? - birth_year = 27 LIMIT 1', [u.season])[0]!.id;
    const get = (i: number) => db.rows<Record<string, never> & { ovr: number; club_id: number }>('SELECT * FROM player WHERE id = ?', [i])[0]!;
    const a = get(p0).ovr, b = get(q0).ovr;
    for (let k = 0; k < 38; k++) { C.afterMatchPlayer(db, u, get(p0) as never, get(p0).club_id, 90, 7.1, k); C.afterMatchPlayer(db, u, get(q0) as never, get(q0).club_id, 90, 5.9, k); }
    expect(get(p0).ovr - a).toBeGreaterThanOrEqual(2);
    expect(get(p0).ovr - a).toBeLessThanOrEqual(5);
    expect(get(q0).ovr - b).toBeLessThanOrEqual(-1);
    expect(get(q0).ovr - b).toBeGreaterThanOrEqual(-2);
  });
});

describe('mercado de la versión 2', () => {
  it('precontrato: se firma en enero y llega en julio', async () => {
    const db = await freshDb();
    G.newGame(db, 25);
    const b = id(db, 'RMA');
    G.chooseClub(db, b);
    const t = db.rows<{ id: number }>('SELECT p.id FROM player p JOIN club c ON c.id = p.club_id WHERE c.comp_id = 1 AND c.id != ? AND p.ovr BETWEEN 72 AND 78 AND p.birth_year > 1998 LIMIT 1', [b])[0]!.id;
    db.exec('UPDATE player SET contract_end = 2026, next_club = NULL WHERE id = ?', [t]);
    expect(Q.playerDetail(db, t)!.pre!.ok).toBe(false);
    db.exec('UPDATE universe SET day = 160');
    const pre = Q.playerDetail(db, t)!.pre!;
    expect(pre.ok).toBe(true);
    expect(M.preSign(db, t, Math.round(pre.wage * 0.5), 3).ok).toBe(false);
    db.exec('UPDATE club SET wage_budget = wage_budget * 3 WHERE id = ?', [b]);
    const r = M.preSign(db, t, pre.wage, 3);
    expect(r.msg).toContain('próxima temporada');
    db.exec('UPDATE universe SET day = 0');
    rush(db);
    G.nextSeason(db);
    const p = db.rows<{ club_id: number; next_club: number | null; contract_end: number }>('SELECT club_id, next_club, contract_end FROM player WHERE id = ?', [t])[0]!;
    expect([p.club_id, p.next_club, p.contract_end]).toEqual([b, null, 2029]);
  }, 60000);
  it('los descartes salen rebajados y el seguimiento avisa', async () => {
    const db = await freshDb();
    G.newGame(db, 26);
    const b = id(db, 'ATM');
    G.chooseClub(db, b);
    const list = Q.searchPlayers(db, { where: 'listed' });
    expect(list.length).toBeGreaterThan(15);
    expect(list.filter((p) => p.ask < p.value).length / list.length).toBeGreaterThan(0.9);
    const w = db.rows<{ id: number }>('SELECT p.id FROM player p JOIN club c ON c.id = p.club_id WHERE c.comp_id = 1 AND p.listed = 0 AND c.id != ? LIMIT 1', [b])[0]!.id;
    expect(M.toggleWatch(db, w)).toBe(true);
    db.exec('UPDATE player SET listed = 1, surplus = 1 WHERE id = ?', [w]);
    M.checkWatch(db);
    expect(db.rows("SELECT 1 FROM news WHERE kind = 'seguimiento'").length).toBe(1);
    expect(Q.watchList(db)[0]!.tag).toBe('Su club no cuenta con él');
    expect(M.toggleWatch(db, w)).toBe(false);
  });
  it('se para el último día de mercado, una sola vez', async () => {
    const db = await freshDb();
    G.newGame(db, 27);
    G.chooseClub(db, id(db, 'BET'));
    db.exec('DELETE FROM fixture WHERE day BETWEEN 25 AND 36');
    db.exec('UPDATE universe SET day = 26');
    db.exec('UPDATE fixture SET played = 1, hg = 0, ag = 0 WHERE day < 26');
    const r = G.advance(db, 'match');
    expect(r.stop).toBe('market');
    expect(getUniverse(db)!.day).toBe(31);
    expect((Q.home(db)!.universe as { window: boolean }).window).toBe(true);
    expect((Q.home(db) as { closes: number }).closes).toBe(0);
  }, 60000);
});

describe('tu club', () => {
  it('se crea ocupando una plaza y el mundo sigue entero', async () => {
    const db = await freshDb();
    G.newGame(db, 28);
    const old = id(db, 'ALB');
    const n0 = db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM club WHERE comp_id = 2')[0]!.n;
    const kit = { shirt: '#6b3fa0', shirt2: '#f4f4f4', shorts: '#f4f4f4', socks: '#6b3fa0', pattern: 'stripes' as const };
    const base = { name: 'Atlético Aldeano', short: 'ALD', city: 'La Aldea', stadium: 'Las Campanas', capacity: 12000, home: kit, away: { ...kit, shirt: '#f4f4f4' }, replace: old, squad: 'media' as const, money: 'normal' as const, formation: '4-3-3' };
    expect(() => createClub(db, { ...base, name: 'x' })).toThrow();
    const r = createClub(db, base);
    expect(r.id).toBe(old);
    expect(getUniverse(db)!.user_club_id).toBe(old);
    expect(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM club WHERE comp_id = 2')[0]!.n).toBe(n0);
    expect(clubPlayers(db, old).length).toBeGreaterThanOrEqual(22);
    expect(db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM club WHERE short = 'ALB' AND comp_id = 4")[0]!.n).toBe(1);
    const next = Q.home(db) as { next: unknown; club: { name: string } };
    expect(next.club.name).toBe('Atlético Aldeano');
    expect(next.next).toBeTruthy();
    rush(db);
    expect(Q.recap(db)).toBeNull();
    const notes = G.nextSeason(db);
    expect(notes.length).toBeGreaterThan(3);
    const rc = Q.recap(db)!;
    expect(rc.season).toBe(2026);
    expect(rc.champs.length).toBeGreaterThanOrEqual(3);
    expect(rc.pos!.comp_id).toBe(2);
    expect(rc.notes.length).toBeGreaterThan(1);
    expect(clubPlayers(db, old).length).toBeGreaterThanOrEqual(18);
  }, 90000);
  it('cantera, entrenamiento, decisiones y cuentas', async () => {
    const db = await freshDb();
    G.newGame(db, 29);
    const b = id(db, 'SEV');
    G.chooseClub(db, b);
    const ac = Q.academy(db);
    expect(ac.list.length).toBeGreaterThanOrEqual(9);
    for (const p of ac.list) expect(p.lo).toBeLessThanOrEqual(p.hi);
    const r = C.promote(db, ac.list[0]!.id);
    expect(r.ok).toBe(true);
    const pid = r.pid!;
    expect(Q.playerDetail(db, pid)!.club!.id).toBe(b);
    C.setPlayerTrain(db, pid, 'velocidad');
    const v0 = Q.playerDetail(db, pid)!.attrs;
    const money0 = db.rows<{ budget: number }>('SELECT budget FROM club WHERE id = ?', [b])[0]!.budget;
    rush(db, 120);
    const v1 = Q.playerDetail(db, pid)!.attrs;
    expect(v1.acceleration + v1.sprint_speed + v1.agility).toBeGreaterThan(v0.acceleration + v0.sprint_speed + v0.agility);
    const fin = F.financeView(db);
    expect(fin.lines.map((l) => l.kind)).toEqual(expect.arrayContaining(['tv', 'patrocinio', 'sueldos', 'mantenimiento']));
    expect(db.rows<{ budget: number }>('SELECT budget FROM club WHERE id = ?', [b])[0]!.budget).not.toBe(money0);
    db.exec("INSERT INTO decision (season, day, kind, player_id, data) VALUES (2026, 120, 'minutos', ?, '{\"mins\":20,\"n\":7}')", [pid]);
    const h = Q.home(db) as { talks: { id: number; choices: { k: string }[] }[] };
    expect(h.talks.length).toBeGreaterThanOrEqual(1);
    const mor = () => db.rows<{ morale: number }>('SELECT morale FROM player WHERE id = ?', [pid])[0]!.morale;
    const m0 = mor();
    C.decide(db, db.rows<{ id: number }>("SELECT id FROM decision WHERE kind = 'minutos' AND player_id = ? ORDER BY id DESC LIMIT 1", [pid])[0]!.id, 'si');
    expect(mor()).toBeGreaterThan(m0);
  }, 60000);
  it('ampliar el estadio cuesta dinero y tarda', async () => {
    const db = await freshDb();
    G.newGame(db, 30);
    const b = id(db, 'BET');
    G.chooseClub(db, b);
    db.exec('UPDATE club SET budget = 900000000 WHERE id = ?', [b]);
    const cap = F.financeView(db).capacity, plan = F.stadiumPlan(db);
    expect(F.expandStadium(db).ok).toBe(true);
    expect(F.expandStadium(db).ok).toBe(false);
    expect(F.financeView(db).capacity).toBe(cap);
    rush(db, 160);
    expect(F.financeView(db).capacity).toBe(cap + plan.seats);
    expect(F.upgradeFacility(db, 'academy').ok).toBe(true);
  }, 60000);
});

describe('recomendados por puesto', () => {
  it('para cada puesto salen jugadores que saben jugar ahí y se pueden pagar', async () => {
    const db = await freshDb();
    G.newGame(db, 34);
    G.chooseClub(db, id(db, 'BET'));
    let n = 0;
    for (const q of ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST'] as const) {
      const r = Q.recommended(db, q), all = r.groups.flatMap((g) => g.list);
      expect(r.at).toBe(q);
      expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
      for (const x of all) { expect(x.positions).toContain(q); expect(x.fee).toBeLessThanOrEqual(r.money.budget); expect(x.wage).toBeLessThanOrEqual(r.money.wageRoom); }
      for (const x of r.groups[0]!.list) expect(x.plus).toBeGreaterThan(0);
      n += all.length;
    }
    expect(n).toBeGreaterThan(40);
    expect(Q.recommended(db).groups.length).toBe(5);
  });
});

describe('altura', () => {
  it('los porteros inventados miden lo que un portero y la cantera enseña la altura', async () => {
    const db = await freshDb();
    G.newGame(db, 33);
    const g = db.rows<{ height: number }>("SELECT height FROM player WHERE positions LIKE 'GK%'").map((p) => p.height);
    const m = g.reduce((a, b) => a + b, 0) / g.length;
    expect(m).toBeGreaterThan(188);
    expect(m).toBeLessThan(192);
    expect(Math.max(...g) - Math.min(...g)).toBeGreaterThan(10);
    G.chooseClub(db, id(db, 'BET'));
    for (const p of Q.academy(db).list) { expect(Number.isInteger(p.height)).toBe(true); expect(p.height).toBeGreaterThan(160); }
  });
});

describe('encaje de las tácticas', () => {
  it('no premia ser mejor equipo, sino acertar, y el plan siempre suma si el entrenador es bueno', async () => {
    const db = await freshDb();
    G.newGame(db, 32);
    G.chooseClub(db, id(db, 'RSO'));
    const s = G.tacticScreen(db);
    const mine = profile(s.tactic, s.players), c = chances(mine, s.rival!.prof);
    const all = (o: Partial<Instructions>) => { const f = fitOf({ ...DEFAULT_INSTR, ...o }, c); return f.att + f.def; };
    // lo que conviene suma y lo contrario resta lo mismo
    expect(Math.sign(all({ line: 90 }) - all({ line: 10 }))).toBe(Math.sign(c.linea));
    expect(Math.sign(all({ press: 90 }) - all({ press: 10 }))).toBe(Math.sign(c.presion));
    expect(Math.sign(all({ passing: 90 }) - all({ passing: 10 }))).toBe(Math.sign(0.6 * c.espalda - 0.7 * c.salida));
    const best = bestInstr({ ...DEFAULT_INSTR }, c, 0);
    expect(fitTotal(best, c)).toBeGreaterThan(fitTotal(DEFAULT_INSTR, c) + 0.5);
    // el bueno gana más con su plan que el malo (de media, contra varios rivales)
    const gain = [40, 95].map((q) => { let g = 0; for (const r of db.rows<{ id: number }>('SELECT id FROM club WHERE comp_id = 1 LIMIT 16')) { const t = readyTactic(db, r.id); g += gamePlan(s.tactic, s.players as never, t.tactic, t.squad.map(toSquad), { coach: q, home: true, levels: [80, 80], seed: r.id * 31 }).gain; } return g / 16; });
    expect(gain[1]).toBeGreaterThan(0.8);
    expect(gain[1]! - gain[0]!).toBeGreaterThan(0.4);
  });
});

describe('plan del entrenador', () => {
  it('devuelve un once válido y explica lo que cambia', async () => {
    const db = await freshDb();
    G.newGame(db, 31);
    const b = id(db, 'RSO');
    G.chooseClub(db, b);
    for (const q of [45, 95]) {
      db.exec('UPDATE coach SET tactics = ? WHERE club_id = ?', [q, b]);
      const p = G.coachPlan(db)!;
      const ids = p.tactic.slots.map((s) => s.pid);
      expect(new Set(ids).size).toBe(11);
      expect(ids.includes(null)).toBe(false);
      const mine = new Set(clubPlayers(db, b).map((x) => x.id));
      expect(ids.every((x) => mine.has(x!))).toBe(true);
      for (const n of p.notes) expect(n.t.length * n.why.length).toBeGreaterThan(0);
      expect(p.tactic.takers.pk).not.toBeNull();
      G.saveTactic(db, p.tactic);
      expect(G.tacticScreen(db).changes.length).toBe(0);
    }
  });
});
