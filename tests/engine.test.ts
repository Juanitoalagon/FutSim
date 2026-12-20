import { describe, expect, it } from 'vitest';
import { simulateMatch, Match } from '../src/core/engine';
import { makeTeams } from '../scripts/teams';

const teams = makeTeams(3);

describe('motor de partido', () => {
  it('mismo partido con la misma semilla da el mismo resultado', () => {
    const a = simulateMatch(teams[0]!.team, teams[1]!.team, 99);
    const b = simulateMatch(teams[0]!.team, teams[1]!.team, 99);
    expect([a.hg, a.ag, a.stats[0].shots]).toEqual([b.hg, b.ag, b.stats[0].shots]);
  });
  it('estadísticas de un partido medio parecidas a LaLiga', () => {
    const N = 30;
    let goals = 0, shots = 0, sot = 0, passes = 0, ok = 0, fouls = 0, yellow = 0, corners = 0, home = 0, draws = 0;
    for (let i = 0; i < N; i++) {
      const r = simulateMatch(teams[(i * 3) % 20]!.team, teams[(i * 3 + 7) % 20]!.team, 1000 + i);
      goals += r.hg + r.ag;
      if (r.hg > r.ag) home++;
      if (r.hg === r.ag) draws++;
      for (const s of r.stats) {
        shots += s.shots; sot += s.sot; passes += s.passes; ok += s.passes_ok; fouls += s.fouls; yellow += s.yellow; corners += s.corners;
      }
    }
    expect(goals / N).toBeGreaterThan(1.8);
    expect(goals / N).toBeLessThan(3.6);
    expect(shots / N).toBeGreaterThan(17);
    expect(shots / N).toBeLessThan(34);
    expect(sot / shots).toBeGreaterThan(0.28);
    expect(sot / shots).toBeLessThan(0.5);
    expect(ok / passes).toBeGreaterThan(0.75);
    expect(ok / passes).toBeLessThan(0.9);
    expect(fouls / N).toBeGreaterThan(15);
    expect(fouls / N).toBeLessThan(35);
    expect(yellow / N).toBeGreaterThan(2);
    expect(corners / N).toBeGreaterThan(6);
    expect(draws).toBeGreaterThan(2);
  }, 120000);
  it('los minutos, la posesión y las notas tienen sentido', () => {
    const r = simulateMatch(teams[2]!.team, teams[9]!.team, 5);
    expect(r.stats[0].poss + r.stats[1].poss).toBe(100);
    const starters = r.players.filter((p) => p.st.started);
    expect(starters.length).toBe(22);
    for (const p of r.players) {
      expect(p.st.minutes).toBeLessThanOrEqual(120);
      expect(p.st.rating).toBeGreaterThanOrEqual(3);
      expect(p.st.rating).toBeLessThanOrEqual(10);
    }
    const goals = r.players.reduce((s, p) => s + p.st.goals, 0);
    expect(goals).toBe(r.hg + r.ag);
  });
  it('en eliminatoria siempre hay ganador', () => {
    for (let i = 0; i < 6; i++) {
      const r = simulateMatch(teams[4]!.team, teams[5]!.team, 300 + i, true);
      const pen = r.hp !== null;
      expect(r.hg !== r.ag || (pen && r.hp !== r.ap)).toBe(true);
    }
  }, 60000);
  it('un equipo mucho mejor gana la mayoría de las veces (pero no siempre)', () => {
    let w = 0;
    for (let i = 0; i < 16; i++) {
      const r = simulateMatch(teams[0]!.team, teams[19]!.team, 700 + i); // Real Madrid vs Málaga
      if (r.hg > r.ag) w++;
    }
    expect(w).toBeGreaterThanOrEqual(8);
  }, 60000);
  it('los cambios en directo funcionan y respetan el máximo', () => {
    const m = new Match(teams[0]!.team, teams[1]!.team, 11);
    for (let i = 0; i < 4000; i++) m.step();
    const out = m.P.find((p) => p.team === 0 && p.on && p.pos !== 'GK')!;
    const inn = m.P.find((p) => p.team === 0 && !p.on && p.exitT === null)!;
    expect(m.apply({ team: 0, sub: { out: out.info.id, in: inn.info.id } })).toBeNull();
    expect(m.onPitch[0].length).toBe(11);
    expect(m.subsLeft[0]).toBe(4);
    expect(m.apply({ team: 0, sub: { out: inn.info.id, in: out.info.id } })).not.toBeNull();
  });
});
