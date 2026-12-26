import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import { createRealUniverse, parseSquadsFile, summarizeSquads, type SquadsFile } from '../src/core/realworld';
import { genPlayer } from '../src/core/generate';
import { Rng } from '../src/core/rng';
import { aerialWinProb, reachCm } from '../src/core/engine';
import { leagueDaysFor } from '../src/core/world';
import { getWorld } from '../src/core/worldcfg';
import { hireCoach } from '../src/core/coach';
import { quickScore } from '../src/core/season';
import * as G from '../src/core/game';
import * as Q from '../src/core/queries';
import type { Pos } from '../src/core/attributes';

const EA: Record<string, string> = {
  acceleration: 'Acceleration', sprint_speed: 'Sprint Speed', agility: 'Agility', balance: 'Balance', jumping: 'Jumping', reactions: 'Reactions', stamina: 'Stamina',
  strength: 'Strength', aggression: 'Aggression', positioning: 'Att. Position', composure: 'Composure', interceptions: 'Interceptions', vision: 'Vision',
  ball_control: 'Ball Control', crossing: 'Crossing', curve: 'Curve', def_awareness: 'Def. Awareness', dribbling: 'Dribbling', fk_accuracy: 'FK Acc.',
  finishing: 'Finishing', heading: 'Heading Acc.', long_passing: 'Long Pass', long_shots: 'Long Shots', penalties: 'Penalties', short_passing: 'Short Pass',
  shot_power: 'Shot Power', sliding_tackle: 'Slide Tackle', standing_tackle: 'Stand Tackle', volleys: 'Volleys', gk_diving: 'GK Diving', gk_handling: 'GK Handling',
  gk_kicking: 'GK Kicking', gk_positioning: 'GK Positioning', gk_reflexes: 'GK Reflexes',
};

/** Archivo sintético con el mismo formato que genera el extractor (sin datos reales). */
function synthetic(leagues: { lg: number; name: string; country: string; n: number; level: number }[]): SquadsFile {
  const rng = new Rng(9);
  const clubs: SquadsFile['clubs'] = [];
  const players: SquadsFile['players'] = [];
  let cid = 1, pid = 1;
  const POS: Pos[] = ['GK', 'GK', 'CB', 'CB', 'CB', 'CB', 'LB', 'RB', 'LB', 'RB', 'CDM', 'CM', 'CM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST', 'ST', 'ST', 'CB', 'CM'];
  for (const L of leagues) {
    for (let i = 0; i < L.n; i++) {
      const lvl = L.level + 6 - (12 * i) / L.n;
      const c = { id: cid++, name: `${L.country} Club ${i + 1}`, league: L.name, country: L.country, lg: L.lg, stadium: `Estadio ${i + 1}`, capacity: 20000, manager: `Míster ${cid}`, ovr: Math.round(lvl), budget: 5e6, formation: '4-2-1-3', buildUp: 'Counter', defApproach: 'High', lineHeight: 65, squad: [] as { id: number }[], loanedOut: [] as { id: number }[], kitRgb: [200, 20, 20] };
      for (const pos of POS) {
        const g = genPlayer(rng, pos, lvl + (rng.next() - 0.5) * 8, rng.int(19, 33), 2026, new Set());
        const attrs: Record<string, number> = {};
        for (const [k, v] of Object.entries(g.attrs)) attrs[EA[k]!] = v;
        players.push({ id: pid, name: g.name.split(' ').slice(-1)[0]!, full: g.name, clubId: c.id, pos: g.positions, ovr: g.ovr, pot: g.pot, age: 2026 - g.birth_year, foot: 'Right', wf: 3, sm: 3, height: g.height, weight: 75, nationality: 'Spain', value: 1e6, wage: 10000, until: 2029, attrs, playstyles: ['Aerial Fortress'], playstylesPlus: [], roles: [[pos, 'Defender', 1]] });
        c.squad.push({ id: pid });
        pid++;
      }
      clubs.push(c);
    }
  }
  // un cedido a un club que no está en los datos
  players[5]!.loanFrom = players[5]!.clubId;
  players[5]!.clubId = null;
  players[5]!.club = 'Club de fuera';
  // cabecera desplazada como la de la web (club sin estadio)
  clubs[3] = { ...clubs[3]!, name: 'EA FC 27', league: clubs[3]!.name, country: clubs[3]!.league, stadium: '–' };
  return { format: 'futsim-squads', version: 2, source: 'test', clubs, players };
}

describe('mundo real (formato del extractor)', () => {
  it('lee el archivo, arregla cabeceras y resume países y ligas', () => {
    const d = parseSquadsFile(JSON.stringify(synthetic([{ lg: 13, name: 'England Premier League (1)', country: 'England', n: 20, level: 78 }, { lg: 14, name: 'England Championship (2)', country: 'England', n: 24, level: 70 }, { lg: 19, name: 'Germany 1. Bundesliga (1)', country: 'Germany', n: 18, level: 76 }])));
    expect(d.clubs[3]!.name).toBe('England Club 4');
    expect(d.clubs[3]!.country).toBe('England');
    const s = summarizeSquads(d);
    expect(s.countries[0]!.country).toBe('England');
    expect(s.countries[0]!.leagues.map((l) => l.tier)).toEqual([1, 2]);
    expect(() => parseSquadsFile('{"x":1}')).toThrow();
  });

  it('crea Inglaterra con 1.ª y 2.ª jugables, copa y el resto en rápido; simula una temporada entera', async () => {
    const db = await freshDb();
    const d = parseSquadsFile(JSON.stringify(synthetic([{ lg: 13, name: 'England Premier League (1)', country: 'England', n: 20, level: 78 }, { lg: 14, name: 'England Championship (2)', country: 'England', n: 24, level: 70 }, { lg: 19, name: 'Germany 1. Bundesliga (1)', country: 'Germany', n: 18, level: 76 }])));
    const r = createRealUniverse(db, d, 5, { country: 'England' });
    expect(r.clubs).toBe(62);
    const w = getWorld(db);
    expect(w.mode).toBe('real');
    expect(w.l1).toBe('Premier League');
    expect(w.rel1).toBe(3);
    expect(w.playoff).toBe(true);
    expect(w.extLimit).toBeNull();
    // entrenadores reales en cada club y libres en el mercado
    expect(Number(db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM coach WHERE origin = 'real'")[0]!.n)).toBe(62);
    expect(Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM coach WHERE club_id IS NULL')[0]!.n)).toBeGreaterThan(10);
    // el cedido fuera de los datos sigue siendo del club, pero no juega
    expect(Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM player WHERE loan_ext IS NOT NULL')[0]!.n)).toBe(1);
    // PlayStyles guardados
    expect(db.rows<{ styles: string }>('SELECT styles FROM player WHERE styles IS NOT NULL LIMIT 1')[0]!.styles).toContain('Aerial Fortress');
    const clubs = Q.clubList(db);
    const mine = clubs.find((c) => c.comp_id === 2)!;
    G.chooseClub(db, mine.id);
    for (let i = 0; i < 500; i++) {
      const a = G.advance(db, 'match');
      if (a.stop === 'match') {
        G.simulateMine(db);
        continue;
      }
      if (a.stop === 'season') break;
    }
    const t1 = Q.table(db, 1), t2 = Q.table(db, 2), tf = Q.table(db, 100);
    expect(t1.length).toBe(20);
    expect(t1.every((x) => x.pj === 38)).toBe(true);
    expect(t2.every((x) => x.pj === 46)).toBe(true);
    expect(tf.length).toBe(18);
    expect(tf.every((x) => x.pj === 34)).toBe(true);
    expect(db.rows("SELECT 1 FROM fixture WHERE comp_id = 2 AND label = 'Play-off: final' AND played = 1").length).toBe(1);
    const cupFinal = db.rows('SELECT 1 FROM fixture WHERE comp_id = 3 AND round = 6 AND played = 1');
    expect(cupFinal.length).toBe(1);
    const notes = G.nextSeason(db);
    expect(notes.some((n) => n.startsWith('Ascienden a Premier'))).toBe(true);
    expect(Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM club WHERE comp_id = 1')[0]!.n)).toBe(20);
    expect(Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM club WHERE comp_id = 2')[0]!.n)).toBe(24);
    // el cedido vuelve
    expect(Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM player WHERE loan_ext IS NOT NULL')[0]!.n)).toBe(0);
  }, 1500000);

  it('mercado de entrenadores: fichar a uno libre cambia tu entrenador', async () => {
    const db = await freshDb();
    const d = parseSquadsFile(JSON.stringify(synthetic([{ lg: 53, name: 'Spain Primera División (1)', country: 'Spain', n: 20, level: 78 }])));
    createRealUniverse(db, d, 6, { country: 'Spain' });
    const me = Q.clubList(db)[0]!;
    G.chooseClub(db, me.id);
    const m = Q.coachMarket(db);
    const free = m.list.find((c) => !c.club)!;
    const r = hireCoach(db, me.id, free.id, 2026);
    expect(r.ok).toBe(true);
    expect(Q.coachMarket(db).mine!.id).toBe(free.id);
    // España sin 2.ª en el archivo: no hay descensos, sí copa
    expect(getWorld(db).rel1).toBe(0);
  });
});

describe('juego aéreo y utilidades', () => {
  it('la altura manda en los duelos por arriba', () => {
    const p = (a: number, b: number) => aerialWinProb(reachCm(a, 75) - reachCm(b, 75), 0, 0);
    expect(p(199, 165)).toBeGreaterThan(0.85);
    expect(p(165, 199)).toBeLessThan(0.1);
    expect(p(190, 185)).toBeGreaterThan(p(185, 190));
    // a igual altura decide el cabezazo
    expect(aerialWinProb(0, 15, 0)).toBeGreaterThan(aerialWinProb(0, -15, 0));
  });
  it('calendarios de cualquier tamaño caben en la temporada', () => {
    for (const r of [22, 34, 38, 42, 46, 58]) {
      const d = leagueDaysFor(r, 0, 42);
      expect(d.length).toBe(r);
      expect(new Set(d).size).toBe(r);
      expect(Math.max(...d)).toBeLessThan(320);
    }
  });
  it('resultados rápidos razonables', () => {
    let g = 0, h = 0;
    for (let i = 0; i < 2000; i++) {
      const [a, b] = quickScore(75, 75, i * 7 + 1);
      g += a + b;
      if (a > b) h++;
    }
    expect(g / 2000).toBeGreaterThan(2.2);
    expect(g / 2000).toBeLessThan(3.2);
    expect(h / 2000).toBeGreaterThan(0.38);
    const [x] = [0];
    void x;
  });
});
