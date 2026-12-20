import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import * as G from '../src/core/game';
import * as Q from '../src/core/queries';
import * as M from '../src/core/market';

describe('temporada', () => {
  it('crea el mundo con los clubes reales y su calendario', async () => {
    const db = await freshDb();
    G.newGame(db, 1);
    const l1 = db.rows<{ n: number }>('SELECT COUNT(*) n FROM club WHERE comp_id = 1')[0]!.n;
    const l2 = db.rows<{ n: number }>('SELECT COUNT(*) n FROM club WHERE comp_id = 2')[0]!.n;
    expect([Number(l1), Number(l2)]).toEqual([20, 22]);
    expect(Number(db.rows<{ n: number }>('SELECT COUNT(*) n FROM fixture WHERE comp_id = 1')[0]!.n)).toBe(380);
    expect(Number(db.rows<{ n: number }>('SELECT COUNT(*) n FROM fixture WHERE comp_id = 2')[0]!.n)).toBe(462);
    // nadie juega dos partidos el mismo día
    const dup = db.rows('SELECT day, c, COUNT(*) n FROM (SELECT day, home_id c FROM fixture UNION ALL SELECT day, away_id FROM fixture) GROUP BY day, c HAVING n > 1');
    expect(dup.length).toBe(0);
  });
  it('avanza, se para en mi partido, lo simula y guarda todo', async () => {
    const db = await freshDb();
    G.newGame(db, 2);
    const club = Q.clubList(db).find((c) => c.short === 'BET')!;
    G.chooseClub(db, club.id);
    const r = G.advance(db, 'match');
    expect(r.stop).toBe('match');
    const f = G.simulateMine(db);
    expect(f.fixtureId).not.toBeNull();
    const md = Q.matchDetail(db, f.fixtureId!)!;
    expect(md.played).toBe(true);
    expect(md.players.length).toBeGreaterThanOrEqual(22);
    const t = Q.table(db, 1);
    expect(t.reduce((s, x) => s + x.pj, 0)).toBe(20);
    const pts = t.reduce((s, x) => s + x.pts, 0);
    expect(pts).toBeGreaterThanOrEqual(20);
    expect(pts).toBeLessThanOrEqual(30);
    const h = Q.home(db)!;
    expect(h.last?.length).toBe(1);
  }, 120000);
  it('directo: preparar y guardar el resultado', async () => {
    const db = await freshDb();
    G.newGame(db, 3);
    const club = Q.clubList(db).find((c) => c.short === 'SEV')!;
    G.chooseClub(db, club.id);
    const r = G.advance(db, 'match');
    const prep = G.prepareLive(db, r.fixtureId!);
    expect(prep.home.squad.length).toBeGreaterThanOrEqual(18);
    const { Match } = await import('../src/core/engine');
    const m = new Match(prep.home, prep.away, prep.fixture.seed, { knockout: prep.knockout });
    while (!m.finished) m.step();
    G.saveLive(db, r.fixtureId!, m.result());
    const md = Q.matchDetail(db, r.fixtureId!)!;
    expect([md.hg, md.ag]).toEqual([m.score[0], m.score[1]]);
    expect(md.stats.ev.length).toBeGreaterThan(3);
  }, 120000);
  it('mercado: fichar un libre, recibir y aceptar ofertas', async () => {
    const db = await freshDb();
    G.newGame(db, 4);
    const club = Q.clubList(db).find((c) => c.short === 'VAL')!;
    G.chooseClub(db, club.id);
    const fa = Q.searchPlayers(db, { where: 'free' })[0]!;
    const p = Q.playerDetail(db, fa.id)!;
    const low = M.buyPlayer(db, fa.id, 0, Math.round(p.demand * 0.5), 2);
    expect(low.ok).toBe(false);
    const ok = M.buyPlayer(db, fa.id, 0, p.demand, 2);
    expect(ok.ok).toBe(true);
    const mine = Q.squad(db, club.id);
    expect(mine.some((x) => x.id === fa.id)).toBe(true);
    M.setListed(db, mine[3]!.id, true);
    for (let d = 1; d < 30; d++) M.aiMarketDay(db, 2026, d, new (await import('../src/core/rng')).Rng(d));
    const offers = Q.offers(db);
    if (offers.length) {
      const msg = M.acceptOffer(db, offers[0]!.id, true);
      expect(msg).toContain('vendido');
    }
  }, 60000);
});
