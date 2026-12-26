import { describe, expect, it } from 'vitest';
import { Match } from '../src/core/engine';
import { makeTeams } from '../scripts/teams';
import { freshDb } from './helpers';
import * as G from '../src/core/game';
import * as Q from '../src/core/queries';
import * as D from '../src/core/shirts';
import { type Universe, afterMatchDay, dailyUpdate, getUniverse, nextEventDay, quickPlay, seasonFinished, standings } from '../src/core/season';
import { type Db, getSetting, transaction } from '../src/core/schema';
import { inBreak, leagueDaysFor } from '../src/core/calendar';
import { CUP_PRIZE, PRIZE, superTeams } from '../src/core/cups';
import { NATIONS, buildNations, nTable } from '../src/core/nations';
import { makeRoom, upgrade23 } from '../src/core/upgrade23';
import { getWorld, setWorld } from '../src/core/worldcfg';

/* eslint-disable @typescript-eslint/no-explicit-any */
const teams = makeTeams(22);
const game = (a: number, b: number, seed: number, ai: [boolean, boolean] = [true, true]) => new Match({ ...teams[a]!.team, ai: ai[0] } as any, { ...teams[b]!.team, ai: ai[1] } as any, seed) as any;
/** Juega la temporada entera a base de marcadores, sin el motor. */
function season(db: Db, upTo = 400, each?: (u: Universe) => void) {
  for (let g = 0; g < 700; g++) {
    const u = getUniverse(db)!;
    if (seasonFinished(db, u) || u.day >= upTo) return;
    const n = nextEventDay(db, u), to = Math.min(n ?? 335, upTo);
    if (to > u.day) transaction(db, () => { dailyUpdate(db, u.day, to); db.exec('UPDATE universe SET day = ?', [to]); });
    if (n === to) transaction(db, () => {
      const lv = new Map(db.rows<any>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
      for (const f of db.rows<any>('SELECT * FROM fixture WHERE season = ? AND day = ? AND played = 0', [u.season, n])) quickPlay(db, f, lv as any);
    });
    transaction(db, () => afterMatchDay(db, to));
    each?.(getUniverse(db)!);
  }
}
const start = async (seed: number, short: string) => { const db = await freshDb(); G.newGame(db, seed); G.chooseClub(db, Q.clubList(db).find((c) => c.short === short)!.id); return db; };
/** Clubes que juegan dos veces en menos de dos días. */
function clashes(db: Db, S: number) {
  const last = new Map<number, number>(); let n = 0;
  for (const f of db.rows<any>('SELECT home_id h, away_id a, day FROM fixture WHERE season = ? ORDER BY day', [S])) for (const t of [f.h, f.a]) { if (last.has(t) && f.day - last.get(t)! < 2) n++; last.set(t, f.day); }
  return n;
}

describe('cambios y banquillo', () => {
  it('los cambios solo se hacen con el juego parado', () => {
    let subs = 0;
    for (let s = 0; s < 5; s++) {
      const m = game(s, s + 7, 900 + s);
      while (!m.finished) {
        const was = m.dead, n = m.events.length;
        m.step();
        for (const e of m.events.slice(n)) if (e.kind === 'sub') { subs++; expect(!!(was || m.dead)).toBe(true); }
      }
    }
    expect(subs).toBeGreaterThan(20);
  });
  it('un cambio pedido con el balón en juego espera a la parada y se puede anular', () => {
    const m = game(1, 2, 77, [false, false]);
    while (m.dead || m.t < 300) m.step();
    const out = m.P[m.onPitch[0][5]].info.id, inn = m.P[m.bench[0].find((i: number) => m.P[i].info.positions[0] !== 'GK')].info.id;
    expect(m.order(0, { subs: [[out, inn]], t: null })).toBeNull();
    expect(m.orders[0]).toBeTruthy();
    m.order(0, null);
    expect(m.orders[0]).toBeNull();
    m.order(0, { subs: [[out, inn]], t: null });
    while (!m.dead) { expect(m.stats[0].subs).toBe(0); m.step(); }
    for (let i = 0; i < 3; i++) m.step();
    expect(m.stats[0].subs).toBe(1);
    expect(m.P.find((p: any) => p.info.id === inn).on).toBe(true);
  });
  it('el entrenador responde si el rival mete más gente arriba, y mirar los consejos no cambia el partido', () => {
    const m = game(1, 2, 78, [false, false]), z = m.clone();
    for (let i = 0; i < 4000; i++) { m.step(); z.step(); if (i % 50 === 0) { m.advice(0); m.look(1); } }
    expect([m.bx, m.by, m.score[0], m.score[1]]).toEqual([z.bx, z.by, z.score[0], z.score[1]]);
    m.apply({ team: 1, instr: { mentality: 5 } });
    const a = m.advice(0).find((x: any) => x.reply);
    expect(a).toBeTruthy();
    expect(a.iv.instr.counter).toBe(true);
  });
});

describe('calendario, tercera categoría y copas', () => {
  it('las ligas descansan en los parones y caben enteras', () => {
    for (const n of [34, 38, 42]) {
      const d = leagueDaysFor(n, n === 42 ? 1 : 0, n === 42 ? 43 : 42);
      expect(d.length).toBe(n);
      expect(new Set(d).size).toBe(n);
      expect(d.some(inBreak)).toBe(false);
      for (let i = 1; i < d.length; i++) expect(d[i]! - d[i - 1]!).toBeGreaterThanOrEqual(3);
    }
  });
  it('dos grupos de 20, Copa con 60, Supercopa con cuatro y nadie juega dos días seguidos', async () => {
    const db = await start(31, 'GET');
    const n = (c: number) => Number(db.rows<any>('SELECT COUNT(*) n FROM club WHERE comp_id = ?', [c])[0].n);
    expect([n(4), n(6)]).toEqual([20, 20]);
    expect(n(7)).toBeGreaterThanOrEqual(10);
    expect(Number(db.rows<any>('SELECT COUNT(*) n FROM fixture WHERE comp_id = 3')[0].n)).toBe(28);
    expect(new Set(superTeams(db, 2026)).size).toBe(4);
    expect(Number(db.rows<any>('SELECT COUNT(*) n FROM fixture WHERE comp_id = 8')[0].n)).toBe(2);
    expect(clashes(db, 2026)).toBe(0);
    expect(db.rows<any>('SELECT day FROM fixture').some((f) => inBreak(f.day))).toBe(false);
  });
  it('temporada entera: play-offs, copas, dinero, ascensos y selecciones', async () => {
    const db = await start(32, 'RMA'), me = getUniverse(db)!.user_club_id!;
    season(db);
    const S = 2026;
    expect(clashes(db, S)).toBe(0);
    for (const k of [`cup_champ_${S}`, `champ_8_${S}`, `nchamp_NL_${S}`, `nchamp_AN_${S}`, `nchamp_AC_${S}`, `nchamp_GC_${S}`]) expect(getSetting(db, k)).toBeTruthy();
    expect(db.rows("SELECT 1 FROM fixture WHERE season = ? AND comp_id IN (4, 6) AND label = 'Play-off: final'", [S]).length).toBe(2);
    // cada ronda de Copa ganada se cobra
    const won = db.rows<any>('SELECT * FROM fixture WHERE season = ? AND comp_id = 3 AND (home_id = ? OR away_id = ?)', [S, me, me]).filter((f) => (f.hg !== f.ag ? (f.hg > f.ag) === (f.home_id === me) : (f.hp > f.ap) === (f.home_id === me)));
    const paid = db.rows<any>("SELECT COALESCE(SUM(amount), 0) s FROM ledger WHERE kind = 'premio' AND note = 'Copa'")[0].s;
    expect(paid).toBe(won.reduce((t, f) => t + CUP_PRIZE[f.round - 1]! * PRIZE, 0));
    const first = [4, 6].map((c) => standings(db, S, c)[0]!.club_id), low = standings(db, S, 2).slice(-4).map((r) => r.club_id);
    G.nextSeason(db);
    const comp = (id: number) => db.rows<any>('SELECT comp_id c FROM club WHERE id = ?', [id])[0].c;
    for (const id of low) expect([4, 6]).toContain(comp(id));
    expect(first.filter((id) => comp(id) === 2).length).toBeGreaterThanOrEqual(1);
    for (const [c, k] of [[1, 20], [2, 22], [4, 20], [6, 20]] as const) expect(Number(db.rows<any>('SELECT COUNT(*) n FROM club WHERE comp_id = ?', [c])[0].n)).toBe(k);
    expect(clashes(db, S + 1)).toBe(0);
    // el año siguiente, Eurocopa y Copa América
    season(db);
    expect(getSetting(db, 'nchamp_EU_2027')).toBeTruthy();
    expect(getSetting(db, 'nchamp_CA_2027')).toBeTruthy();
    const h = Q.clubHistory(db);
    expect(h.seasons.length).toBe(2);
    expect(h.seasons[1]!.pos).toBeGreaterThan(0);
    expect(h.records.find((r) => r.k === 'Mayor victoria')).toBeTruthy();
    expect(h.tot.gp).toBeGreaterThan(76);
  }, 200000);
  it('se puede bajar a Primera Federación y jugar allí con el motor', async () => {
    const db = await start(33, 'ZAR');
    const c = Q.clubInfo(db, getUniverse(db)!.user_club_id!);
    expect(c.comp).toBe(6);
    expect(Q.home(db)!.objective!.text.length).toBeGreaterThan(5);
    const r = G.advance(db, 'match');
    expect(r.stop).toBe('match');
    G.simulateMine(db);
    const f = db.rows<any>('SELECT SUM(stats IS NOT NULL) k, COUNT(*) n FROM fixture WHERE comp_id = 6 AND played = 1')[0];
    expect(f.k).toBe(f.n);
    expect(Q.leaders(db, 6, 'goals').length).toBeGreaterThan(5);
  }, 200000);
});

describe('selecciones', () => {
  it('cuatro años: Eurocopa de 24, Mundial de 48 y la clasificación sudamericana de 18 jornadas', async () => {
    const db = await freshDb();
    G.newGame(db, 5);
    for (const S of [2026, 2027, 2028, 2029]) {
      db.exec('DELETE FROM nfix WHERE season = ?', [S]);
      buildNations(db, S, 5, 340);
      expect(Number(db.rows<any>('SELECT COUNT(*) n FROM nfix WHERE season = ? AND played = 0', [S])[0].n)).toBe(0);
      // nadie juega dos veces el mismo día
      expect(db.rows('SELECT c FROM (SELECT day, h c FROM nfix WHERE season = ? UNION ALL SELECT day, a FROM nfix WHERE season = ?) GROUP BY day, c HAVING COUNT(*) > 1', [S, S]).length).toBe(0);
    }
    const teamsIn = (S: number, k: string) => new Set(db.rows<any>('SELECT h, a FROM nfix WHERE season = ? AND comp = ?', [S, k]).flatMap((r) => [r.h, r.a]));
    expect(teamsIn(2027, 'EU').size).toBe(24);
    const wc = teamsIn(2029, 'WC');
    expect(wc.size).toBe(48);
    for (const c of ['ES', 'PT', 'MA', 'AR', 'UY', 'PY']) expect(wc.has(c)).toBe(true);
    const sa = nTable(db, 2029, 'WQ', 'Sudamérica');
    expect(sa.length).toBe(10);
    expect(sa.every((r) => r.pj === 18)).toBe(true);
    expect(getSetting(db, 'nchamp_WC_2029')).toBeTruthy();
    // los goles de los jugadores nunca pasan de los de su selección
    const g = db.rows<any>('SELECT SUM(goals) g FROM nstat')[0].g, all = db.rows<any>('SELECT SUM(hg + ag) g FROM nfix')[0].g;
    expect(g).toBeLessThanOrEqual(all);
    expect(g).toBeGreaterThan(all * 0.3);
    expect([...NATIONS.values()].every((n) => n.name !== n.code)).toBe(true);
    const v = Q.nationsView(db, null, 'ES');
    expect(v.nation!.squad.length).toBe(23);
  }, 120000);
  it('en el parón se cansan los que van y queda en su ficha', async () => {
    const db = await start(34, 'RMA');
    season(db, 70);
    const p = db.rows<any>('SELECT player_id id, SUM(gp) n FROM nstat s JOIN player p ON p.id = s.player_id WHERE p.club_id = (SELECT user_club_id FROM universe) GROUP BY 1 ORDER BY 2 DESC LIMIT 1')[0];
    expect(p.n).toBeGreaterThan(1);
    expect(Q.playerDetail(db, p.id)!.intl.length).toBeGreaterThan(0);
    expect(db.rows("SELECT 1 FROM news WHERE kind = 'seleccion'").length).toBeGreaterThan(0);
  }, 60000);
});

describe('dorsales', () => {
  it('se cambian a mano, se intercambian y el reparto no los toca', async () => {
    const db = await start(35, 'BET'), me = getUniverse(db)!.user_club_id!;
    const t = () => new Map(D.shirtBoard(db).taken.map((x) => [x.n, x.id]));
    const a = t().get(9)!, b = [...t()].find(([n]) => n > 11)!;
    expect(D.setShirt(db, b[1], 9).ok).toBe(true);
    expect(t().get(9)).toBe(b[1]);
    expect(t().get(b[0])).toBe(a);
    D.tidyShirts(db);
    expect(t().get(9)).toBe(b[1]);
    // se va el 10: alguien lo coge en el reparto
    const ten = t().get(10);
    if (ten) db.exec('UPDATE player SET club_id = NULL, shirt = NULL WHERE id = ?', [ten]);
    D.tidyShirts(db);
    const rows = db.rows<any>('SELECT shirt FROM player WHERE club_id = ? AND retired = 0', [me]).map((r) => r.shirt);
    expect(new Set(rows).size).toBe(rows.length);
    expect(D.setShirt(db, b[1], 100).ok).toBe(false);
  });
});

describe('partidas de la 2.2', () => {
  it('con la temporada a medias se añaden categoría, copas y selecciones sin tocar lo jugado', async () => {
    const db = await start(36, 'GET');
    // como estaba antes: sin tercera, sin supercopas ni selecciones, y con jornadas en los parones
    db.exec('DELETE FROM fixture WHERE comp_id IN (4, 6, 8, 9)');
    db.exec("DELETE FROM nfix"); db.exec('DELETE FROM nstat');
    db.exec('DELETE FROM player WHERE club_id IN (SELECT id FROM club WHERE comp_id IN (4, 6, 7) AND id NOT IN (SELECT id FROM club WHERE comp_id IN (4, 6, 7) ORDER BY level DESC LIMIT 12))');
    db.exec('DELETE FROM club WHERE comp_id IN (4, 6, 7) AND id NOT IN (SELECT id FROM club WHERE comp_id IN (4, 6, 7) ORDER BY level DESC LIMIT 12)');
    db.exec('UPDATE club SET comp_id = 4 WHERE comp_id IN (6, 7)');
    db.exec('DELETE FROM competition WHERE id IN (6, 7, 8, 9)');
    setWorld(db, { ...getWorld(db), third: false });
    for (const c of [1, 2]) db.rows<any>('SELECT round FROM fixture WHERE comp_id = ? GROUP BY round ORDER BY MIN(day)', [c]).forEach((r, i) => db.exec('UPDATE fixture SET day = ? WHERE comp_id = ? AND round = ?', [14 + 7 * i + c - 1, c, r.round]));
    db.exec('UPDATE universe SET day = 49');
    const before = db.rows<any>('SELECT id, day FROM fixture WHERE day <= 49 ORDER BY id');
    transaction(db, () => upgrade23(db, null));
    expect(db.rows<any>('SELECT id, day FROM fixture WHERE day <= 49 AND comp_id NOT IN (4, 6, 9) ORDER BY id')).toEqual(before);
    expect(db.rows<any>('SELECT day FROM fixture WHERE played = 0').some((f) => inBreak(f.day))).toBe(false);
    expect(clashes(db, 2026)).toBe(0);
    expect(Number(db.rows<any>('SELECT COUNT(*) n FROM club WHERE comp_id = 4')[0].n)).toBe(20);
    expect(Number(db.rows<any>('SELECT COUNT(*) n FROM fixture WHERE comp_id IN (4, 6) AND played = 1')[0].n)).toBeGreaterThan(80);
    expect(db.rows('SELECT 1 FROM nfix LIMIT 1').length).toBe(1);
    makeRoom(db, 2026, 49);
    expect(clashes(db, 2026)).toBe(0);
  }, 60000);
});
