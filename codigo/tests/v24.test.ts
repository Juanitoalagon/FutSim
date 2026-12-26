import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import * as G from '../src/core/game';
import * as Q from '../src/core/queries';
import { type Universe, afterMatchDay, dailyUpdate, fillSquad, getUniverse, nextEventDay, quickPlay, seasonFinished } from '../src/core/season';
import { type Db, getSetting, setSetting, transaction } from '../src/core/schema';
import { type ExtraFile, expandWorld, mergeExtra, parseExtra } from '../src/core/expand';
import { CWC, INTER, MINI, WORLD, cwcGroups } from '../src/core/worldclubs';
import { Rng } from '../src/core/rng';

/* eslint-disable @typescript-eslint/no-explicit-any */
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
const n = (db: Db, sql: string, p: any[] = []) => Number(db.rows<any>(sql, p)[0].n);
/** Archivo adicional de mentira, con nombres inventados. */
function fake(): ExtraFile {
  const rng = new Rng(5), clubs: any[] = [], players: any[] = [], pos = ['GK', 'GK', 'CB', 'CB', 'CB', 'LB', 'LB', 'RB', 'RB', 'CDM', 'CDM', 'CM', 'CM', 'CAM', 'LW', 'LW', 'RW', 'RW', 'ST', 'ST', 'ST', 'CM'];
  let pid = 900000;
  const add = (id: number, name: string, league: string, country: string, lg: number, set: string, ovr: number, k: number, as?: string) => {
    clubs.push({ id, name, league, country, lg, set, as, ovr, stadium: `Campo ${name}`, capacity: 20000, squad: [], kits: { home: [{ hex: '#aa2233', share: 1 }] } });
    for (let i = 0; i < k; i++) players.push({ id: pid++, name: `Prueba ${pid}`, clubId: id, pos: [pos[i % pos.length]], ovr: ovr - Math.floor(i / 6), pot: ovr + 2, age: 22 + (i % 10), nation: country, attrs: {} });
  };
  for (let i = 0; i < 18; i++) add(7000 + i, i ? `Lusitano ${i}` : 'Clube Azul', 'Portugal Primeira Liga (1)', 'Portugal', 308, 'liga', 80 - i, 24, i ? undefined : 'Oporto');
  add(7100, 'Rubro FC', 'Rest of World', 'Brazil', 1003, 'world', 80, 25, 'Flamengo');
  add(7200, 'Hellas Test', 'Rest of World', 'Greece', 76, 'eu', 77, 23, 'Olympiacos');
  add(7300, 'Estrellas del Sur', 'Otra (1)', 'Peru', 999, 'mini', 79, 3);
  for (let i = 0; i < 30; i++) add(8000 + i, `Rovers ${i}`, 'United States MLS (1)', 'United States', 39, 'liga', 74 - i / 6, 24, i ? undefined : 'Inter Miami');
  players.push({ id: 990001, name: 'Libre Uno', clubId: null, pos: ['ST'], ovr: 79, pot: 79, age: 34, nation: 'France', attrs: {} });
  void rng;
  return { format: 'futsim-extra', version: 1, clubs, players, third: [{ name: 'Lugo', players: Array.from({ length: 22 }, (_, i) => [`Gallego ${i}`, pos[i]!, 20 + (i % 12), 180, 'ES', i + 1, 66 - (i % 5), 15, i % 7, i % 4]) as any }] };
}

describe('archivo adicional en una partida en marcha', () => {
  it('mete ligas, clubes y jugadores sin tocar tu equipo ni lo jugado', async () => {
    const db = await start(41, 'GET'), me = getUniverse(db)!.user_club_id!;
    season(db, 75);
    const porto = db.rows<any>("SELECT id FROM club WHERE name = 'Oporto'")[0].id, before = db.rows<any>('SELECT id, hg, ag, day FROM fixture WHERE played = 1 ORDER BY id'), sq = db.rows<any>('SELECT id FROM player WHERE club_id = ? ORDER BY id', [me]);
    const u = getUniverse(db)!, x = parseExtra(JSON.stringify(fake()));
    const r = transaction(db, () => expandWorld(db, x, u.season, u.day, u.seed));
    expect(r.leagues).toEqual(['Primeira Liga', 'MLS']);
    expect(r.free).toBe(1);
    expect(db.rows<any>("SELECT club_id, value FROM player WHERE name = 'Libre Uno'")[0]).toMatchObject({ club_id: null });
    const mls = db.rows<any>("SELECT comp_id FROM club WHERE name = 'Inter Miami'")[0].comp_id;
    expect(n(db, 'SELECT MAX(round) n FROM fixture WHERE comp_id = ?', [mls])).toBe(34);
    expect(n(db, 'SELECT COUNT(DISTINCT id) n FROM club WHERE comp_id = ?', [mls])).toBe(30);
    expect(r.third).toBe(22);
    expect(db.rows<any>('SELECT id FROM player WHERE club_id = ? ORDER BY id', [me])).toEqual(sq);
    for (const f of before) expect(db.rows<any>('SELECT id, hg, ag, day FROM fixture WHERE id = ?', [f.id])[0]).toEqual(f);
    // el Oporto inventado es ahora el del archivo: mismo club, en su liga y sigue en Europa
    const p = db.rows<any>('SELECT comp_id, ext_id FROM club WHERE id = ?', [porto])[0];
    expect(p.ext_id).toBe('7000');
    expect(p.comp_id).toBeGreaterThanOrEqual(100);
    expect(n(db, "SELECT COUNT(*) n FROM player WHERE club_id = ? AND origin = 'real'", [porto])).toBe(24);
    expect(n(db, "SELECT COUNT(*) n FROM player WHERE club_id = ? AND origin != 'real' AND loan_from IS NULL", [porto])).toBe(0);
    expect(n(db, 'SELECT COUNT(*) n FROM club WHERE comp_id = ?', [p.comp_id])).toBe(18);
    expect(n(db, 'SELECT COUNT(*) n FROM fixture WHERE comp_id = ? AND played = 1', [p.comp_id])).toBeGreaterThan(40);
    expect(n(db, 'SELECT COUNT(*) n FROM fixture WHERE comp_id = ? AND played = 0 AND day <= ?', [p.comp_id, u.day])).toBe(0);
    expect(n(db, 'SELECT COUNT(*) n FROM club WHERE comp_id = ?', [MINI])).toBe(1);
    // si se vuelve a añadir, no se duplica nada
    const again = transaction(db, () => expandWorld(db, x, u.season, u.day, u.seed));
    expect(again.players).toBe(0);
    expect(n(db, "SELECT COUNT(*) n FROM player WHERE origin = 'real' AND name LIKE 'Gallego%' AND retired = 0")).toBe(22);
    // dos archivos se juntan sin perder nada
    const only3 = { format: 'futsim-extra' as const, version: 1, clubs: [], players: [], third: x.third }, both = mergeExtra(mergeExtra(null, only3), { ...x, third: undefined });
    expect([both.clubs.length, both.players.length, both.third!.length]).toEqual([x.clubs.length, x.players.length, 1]);
    // y la temporada termina
    season(db);
    G.nextSeason(db);
    expect(n(db, 'SELECT COUNT(*) n FROM player WHERE club_id IN (SELECT id FROM club WHERE comp_id = ?)', [MINI])).toBe(3);
    const bad = db.rows<any>('SELECT club_id, COUNT(*) k FROM player WHERE retired = 0 AND loan_ext IS NULL AND club_id IN (SELECT id FROM club WHERE comp_id != 16) GROUP BY club_id HAVING k < 16 OR k > 36');
    expect(bad.length).toBe(0);
  }, 200000);
});

describe('torneos mundiales de clubes', () => {
  it('Intercontinental en diciembre y Mundial de Clubes de 32 en junio de 2029', async () => {
    const db = await start(42, 'RMA'), me = getUniverse(db)!.user_club_id!;
    // la partida empieza en 2026; en 2028-29 toca
    setSetting(db, 'euro_champ_10_2025', String(me));
    db.exec('DELETE FROM fixture WHERE comp_id = ?', [INTER]);
    const { buildWorldCups } = await import('../src/core/worldclubs');
    buildWorldCups(db, 2026, 42, 0);
    for (const S of [2026, 2027, 2028]) {
      season(db);
      expect(getSetting(db, `champ_${INTER}_${S}`)).toBeTruthy();
      const f = db.rows<any>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? ORDER BY round', [S, INTER]);
      expect(f.length).toBe(4);
      if (S === 2026) expect([f[3].home_id, f[3].away_id]).toContain(me);
      expect(n(db, 'SELECT COUNT(*) n FROM fixture WHERE season = ? AND comp_id = ?', [S, CWC])).toBe(S === 2028 ? 63 : 0);
      if (S === 2028) {
        const g = cwcGroups(db, S);
        expect(g.length).toBe(8);
        expect(new Set(g.flatMap((x) => x.rows.map((r) => r.id))).size).toBe(32);
        expect(g.every((x) => x.rows.length === 4 && x.rows.every((r) => r.pj === 3))).toBe(true);
        expect(getSetting(db, `champ_${CWC}_${S}`)).toBeTruthy();
        const by = db.rows<any>('SELECT c.country k, COUNT(DISTINCT c.id) n FROM fixture f JOIN club c ON c.id = f.home_id OR c.id = f.away_id WHERE f.season = ? AND f.comp_id = ? AND c.comp_id != ? GROUP BY 1', [S, CWC, WORLD]);
        expect(by.reduce((t, x) => t + x.n, 0)).toBe(12);
      }
      if (S < 2028) G.nextSeason(db);
    }
  }, 300000);
});

describe('plantillas largas', () => {
  it('al recortar una plantilla nunca se queda sin porteros', async () => {
    const db = await start(43, 'GET'), c = db.rows<any>("SELECT id FROM club WHERE short = 'LEV'")[0].id;
    // porteros flojos y muchos jugadores de campo: antes se iban los porteros
    db.exec("UPDATE player SET ovr = 45, pot = 45 WHERE club_id = ? AND positions LIKE 'GK%'", [c]);
    db.exec("UPDATE player SET club_id = ? WHERE id IN (SELECT id FROM player WHERE club_id != ? AND club_id != (SELECT user_club_id FROM universe) AND positions NOT LIKE 'GK%' ORDER BY id LIMIT 12)", [c, c]);
    fillSquad(db, c, 2026, new Rng(3), true);
    expect(n(db, "SELECT COUNT(*) n FROM player WHERE club_id = ? AND positions LIKE 'GK%'", [c])).toBeGreaterThanOrEqual(3);
    expect(n(db, 'SELECT COUNT(*) n FROM player WHERE club_id = ?', [c])).toBe(26);
  });
});
