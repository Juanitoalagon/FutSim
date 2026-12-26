import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import { chooseClub, newGame, nextSeason } from '../src/core/game';
import { bestXI, euroBracket, playerDetail, table } from '../src/core/queries';
import { drawLeague, euroDef, legInfo } from '../src/core/europe';
import { Rng } from '../src/core/rng';
import { type FixtureRow, afterMatchDay, dailyUpdate, getUniverse, nextEventDay, playDayG, quickPlay, seasonFinished, drive } from '../src/core/season';
import { type MatchJob, runJob } from '../src/core/simjob';
import type { Db } from '../src/core/schema';
import * as M from '../src/core/market';
import type { MatchResult } from '../src/core/engine';

/** Pasa la temporada entera con resultados rápidos. */
function rush(db: Db) {
  for (let g = 0; g < 500; g++) {
    const u = getUniverse(db)!;
    if (seasonFinished(db, u)) return;
    const d = nextEventDay(db, u);
    if (d === null) { db.exec('UPDATE universe SET day = 335'); afterMatchDay(db, u.day); continue; }
    if (d > u.day) dailyUpdate(db, u.day, d);
    db.exec('UPDATE universe SET day = ?', [d]);
    const lv = new Map(db.rows<{ id: number; level: number }>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
    for (const f of db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND day = ? AND played = 0', [u.season, d])) quickPlay(db, f, lv);
    afterMatchDay(db, d);
  }
  throw new Error('la temporada no acaba');
}

describe('Europa', () => {
  it('el sorteo no repite rivales, evita cruces del mismo país y reparte casa y fuera', () => {
    const ids = Array.from({ length: 36 }, (_, i) => i + 1);
    const country = new Map(ids.map((i) => [i, i <= 5 ? 'A' : i <= 9 ? 'B' : i <= 13 ? 'C' : `p${i}`]));
    const level = new Map(ids.map((i) => [i, 90 - i / 2]));
    for (const seed of [1, 2, 3]) {
      const rounds = drawLeague(ids, 8, country, level, new Rng(seed));
      const met = new Set<string>();
      const home = new Map<number, number>();
      for (const r of rounds) {
        expect(new Set(r.flat()).size).toBe(36);
        for (const [h, a] of r) {
          const k = [h, a].sort((x, y) => x - y).join('-');
          expect(met.has(k)).toBe(false);
          met.add(k);
          expect(country.get(h)).not.toBe(country.get(a));
          home.set(h, (home.get(h) ?? 0) + 1);
        }
      }
      for (const i of ids) { expect(home.get(i) ?? 0).toBeGreaterThanOrEqual(3); expect(home.get(i) ?? 0).toBeLessThanOrEqual(5); }
    }
  });

  it('una temporada entera: fase de liga, cuadro, campeón y plazas para la siguiente', async () => {
    const db = await freshDb();
    newGame(db, 21);
    const me = db.rows<{ id: number }>("SELECT id FROM club WHERE short = 'FCB'")[0]!.id;
    chooseClub(db, me);
    rush(db);
    for (const c of [10, 11, 12]) {
      const t = table(db, c);
      expect(t.length).toBe(36);
      expect(new Set(t.map((r) => r.pj))).toEqual(new Set([euroDef(c).rounds]));
      const b = euroBracket(db, c);
      expect(b.map((r) => [r.name, r.ties.length])).toEqual([['Play-off', 8], ['Octavos', 8], ['Cuartos', 4], ['Semifinales', 2], ['Final', 1]]);
      // quien gana cada cruce está en la ronda siguiente
      for (let i = 0; i + 1 < b.length; i++) {
        const nx = new Set(b[i + 1]!.ties.flatMap((x) => [x.a.id, x.b.id]));
        for (const x of b[i]!.ties) expect(nx.has(x.winner!)).toBe(true);
      }
      const champ = db.rows<{ value: string }>('SELECT value FROM settings WHERE key = ?', [`euro_champ_${c}_2026`])[0]!.value;
      expect(Number(champ)).toBe(b.at(-1)!.ties[0]!.winner);
    }
    const top = table(db, 1).slice(0, 4).map((r) => r.club_id);
    const champ = Number(db.rows<{ value: string }>("SELECT value FROM settings WHERE key = 'euro_champ_10_2026'")[0]!.value);
    nextSeason(db);
    const ucl = new Set(db.rows<{ id: number }>('SELECT DISTINCT home_id AS id FROM fixture WHERE season = 2027 AND comp_id = 10').map((r) => r.id));
    for (const id of [...top, champ]) expect(ucl.has(id)).toBe(true);
    // nadie juega dos competiciones europeas
    const dup = db.rows("SELECT id FROM (SELECT DISTINCT home_id AS id, comp_id FROM fixture WHERE season = 2027 AND comp_id BETWEEN 10 AND 12) GROUP BY id HAVING COUNT(*) > 1");
    expect(dup.length).toBe(0);
    // ni dos partidos el mismo día
    const two = db.rows('SELECT id, day FROM (SELECT home_id AS id, day FROM fixture WHERE season = 2027 UNION ALL SELECT away_id, day FROM fixture WHERE season = 2027) GROUP BY id, day HAVING COUNT(*) > 1');
    expect(two.length).toBe(0);
  });

  it('varias temporadas seguidas: plantillas sanas y la partida no engorda', async () => {
    const db = await freshDb();
    newGame(db, 5);
    chooseClub(db, db.rows<{ id: number }>("SELECT id FROM club WHERE short = 'BET'")[0]!.id);
    for (let s = 0; s < 4; s++) { rush(db); nextSeason(db); }
    const sq = db.rows<{ n: number; gk: number }>("SELECT COUNT(*) AS n, SUM(positions LIKE 'GK%') AS gk FROM player WHERE club_id IS NOT NULL AND retired = 0 AND loan_ext IS NULL GROUP BY club_id");
    for (const r of sq) { expect(Number(r.n)).toBeGreaterThanOrEqual(16); expect(Number(r.n)).toBeLessThanOrEqual(36); }
    expect(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM fixture WHERE season < 2029 AND comp_id >= 4 AND (SELECT user_club_id FROM universe) NOT IN (home_id, away_id)')[0]!.n).toBe(0);
    expect(db.rows('SELECT 1 FROM club WHERE budget < 0').length).toBe(0);
    expect(db.rows('SELECT 1 FROM club WHERE comp_id = 1').length).toBe(20);
    expect(db.rows('SELECT 1 FROM club WHERE comp_id = 2').length).toBe(22);
  }, 120000);

  it('la vuelta de una eliminatoria usa el marcador de la ida', async () => {
    const db = await freshDb();
    newGame(db, 9);
    const [a, b] = db.rows<{ id: number }>('SELECT id FROM club WHERE comp_id = 1 LIMIT 2').map((r) => r.id);
    const ins = (day: number, r: number, h: number, w: number, label: string) => db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (2026, 10, ?, ?, ?, ?, 77, ?)', [r, day, h, w, label]);
    ins(200, 9, a!, b!, 'Play-off · ida');
    ins(207, 10, b!, a!, 'Play-off · vuelta');
    db.exec("UPDATE fixture SET hg = 3, ag = 0, played = 1 WHERE label = 'Play-off · ida'");
    const back = db.rows<FixtureRow>("SELECT * FROM fixture WHERE label = 'Play-off · vuelta'")[0]!;
    expect(legInfo(db, back)!.agg).toEqual([0, 3]);
  });
});

describe('partidos repartidos entre hilos', () => {
  it('da igual el orden en que se jueguen: el resultado es el mismo', async () => {
    const run = async (runner: (j: MatchJob[]) => MatchResult[]) => {
      const db = await freshDb();
      newGame(db, 31);
      chooseClub(db, db.rows<{ id: number }>("SELECT id FROM club WHERE short = 'FCB'")[0]!.id);
      const d = nextEventDay(db, getUniverse(db)!)!;
      const g = playDayG(db, d, false);
      let s = g.next();
      while (!s.done) s = g.next(runner(s.value));
      return JSON.stringify(db.rows('SELECT home_id, hg, ag FROM fixture WHERE day = ? ORDER BY home_id', [d])) + JSON.stringify(db.rows('SELECT player_id, goals, rating FROM pmatch ORDER BY player_id'));
    };
    const a = await run((j) => j.map(runJob));
    const b = await run((j) => { const out: MatchResult[] = []; for (let i = j.length - 1; i >= 0; i--) out[i] = runJob(structuredClone(j[i]!)); return out; });
    expect(b).toBe(a);
    void drive;
  });
});

describe('cesiones y mercado', () => {
  const setup = async () => {
    const db = await freshDb();
    newGame(db, 12);
    const me = db.rows<{ id: number }>("SELECT id FROM club WHERE short = 'FCB'")[0]!.id;
    chooseClub(db, me);
    return { db, me };
  };
  it('ceder: se va, no se puede vender mientras y vuelve al acabar la temporada', async () => {
    const { db, me } = await setup();
    const p = db.rows<{ id: number }>('SELECT id FROM player WHERE club_id = ? AND contract_end > 2026 ORDER BY ovr LIMIT 1', [me])[0]!.id;
    const s = M.loanSuitors(db, p);
    expect(s.length).toBeGreaterThan(0);
    expect(M.loanOut(db, p, s[0]!.id).ok).toBe(true);
    expect(db.rows<{ club_id: number; loan_from: number }>('SELECT club_id, loan_from FROM player WHERE id = ?', [p])[0]).toMatchObject({ club_id: s[0]!.id, loan_from: me });
    expect(M.buyPlayer(db, p, 1e9, 1e9, 3).ok).toBe(false);
    expect(M.releasePlayer(db, p)).toContain('no válido');
    rush(db);
    expect(db.rows<{ club_id: number }>('SELECT club_id FROM player WHERE id = ?', [p])[0]!.club_id).toBe(s[0]!.id);
    nextSeason(db);
    expect(db.rows<{ club_id: number; loan_from: number | null }>('SELECT club_id, loan_from FROM player WHERE id = ?', [p])[0]).toMatchObject({ club_id: me, loan_from: null });
  });
  it('pedir cedido a un suplente y no poder renovarlo ni venderlo', async () => {
    const { db, me } = await setup();
    let got: number | null = null;
    for (const r of db.rows<{ id: number }>('SELECT p.id FROM player p JOIN club c ON c.id = p.club_id WHERE c.comp_id = 1 AND c.id != ? AND p.birth_year >= 2004 ORDER BY p.ovr LIMIT 60', [me])) {
      if (M.loanIn(db, r.id).ok) { got = r.id; break; }
    }
    expect(got).not.toBeNull();
    expect(M.renew(db, got!, 1e8, 2).ok).toBe(false);
    expect(M.releasePlayer(db, got!)).toContain('cedido');
    M.setListed(db, got!, true);
    expect(db.rows<{ listed: number }>('SELECT listed FROM player WHERE id = ?', [got])[0]!.listed).toBe(0);
    expect(playerDetail(db, got!)!.loanFrom).not.toBeNull();
  });
  it('fuera de plazo no se cierra ninguna operación', async () => {
    const { db, me } = await setup();
    const p = db.rows<{ id: number }>('SELECT id FROM player WHERE club_id = ? ORDER BY ovr LIMIT 1', [me])[0]!.id;
    const other = db.rows<{ id: number }>('SELECT id FROM club WHERE id != ? LIMIT 1', [me])[0]!.id;
    db.exec('INSERT INTO offer (season, day, player_id, from_club, fee) VALUES (2026, 30, ?, ?, 1000000)', [p, other]);
    db.exec('UPDATE universe SET day = 60');
    const id = db.rows<{ id: number }>('SELECT id FROM offer')[0]!.id;
    expect(M.acceptOffer(db, id, true)).toContain('cerrado');
    expect(db.rows<{ club_id: number }>('SELECT club_id FROM player WHERE id = ?', [p])[0]!.club_id).toBe(me);
    expect(M.loanOut(db, p, other).ok).toBe(false);
  });
  it('el once de la jornada sale con once jugadores', async () => {
    const { db } = await setup();
    const d = db.rows<{ d: number }>('SELECT MIN(day) AS d FROM fixture WHERE comp_id IN (1, 2)')[0]!.d;
    drive(playDayG(db, d, false));
    const f = db.rows<{ comp_id: number; round: number }>('SELECT comp_id, round FROM fixture WHERE played = 1 AND comp_id IN (1, 2) LIMIT 1')[0]!;
    const xi = bestXI(db, f.comp_id, f.round);
    expect(xi.length).toBe(11);
    expect(xi[0]!.slot).toBe('GK');
  });
});

describe('eliminatoria a doble partido en el motor', () => {
  it('con el global igualado hay prórroga y penaltis; si no, se acaba en el 90', async () => {
    const db = await freshDb();
    newGame(db, 3);
    const f = db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 LIMIT 1')[0]!;
    const { teamsFor } = await import('../src/core/season');
    const { Match } = await import('../src/core/engine');
    const { home, away } = teamsFor(db, f);
    let level = 0;
    for (let s = 1; s <= 14; s++) {
      const m = new Match(structuredClone(home), structuredClone(away), s, { knockout: true, agg: [0, 1] });
      const r = m.runToEnd();
      const tied = r.hg === r.ag + 1;
      if (tied) { level++; expect(r.hp).not.toBeNull(); } else expect(r.hp).toBeNull();
      if (m.half <= 2) expect(tied).toBe(false);
    }
    void level;
  });
});

it('los fichajes tienen dorsal propio al jugar', async () => {
  const db = await freshDb();
  newGame(db, 8);
  const { teamsFor } = await import('../src/core/season');
  const f = db.rows<FixtureRow>('SELECT * FROM fixture WHERE comp_id = 1 LIMIT 1')[0]!;
  const ids = db.rows<{ id: number }>('SELECT id FROM player WHERE club_id = ? ORDER BY ovr DESC LIMIT 3', [f.home_id]).map((r) => r.id);
  db.exec('UPDATE player SET shirt = NULL WHERE id = ?', [ids[0]!]);
  db.exec('UPDATE player SET shirt = (SELECT shirt FROM player WHERE id = ?) WHERE id = ?', [ids[1]!, ids[2]!]);
  const { home } = teamsFor(db, f);
  const n = home.squad.map((p) => p.shirt);
  expect(n.every((x) => (x ?? 0) > 0)).toBe(true);
  expect(new Set(n).size).toBe(n.length);
});
