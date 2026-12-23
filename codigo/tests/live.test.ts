import { describe, expect, it } from 'vitest';
import { Match } from '../src/core/engine';
import { Scout, clipSeconds, pickClips } from '../src/core/director';
import { makeTeams } from '../scripts/teams';

const teams = makeTeams(11);
describe('directo', () => {
  it('lo que se mira por adelantado es lo que luego pasa', () => {
    const m = new Match(teams[0]!.team, teams[5]!.team, 77);
    const s = new Scout(m);
    while (!s.run(1000));
    const goals = s.moments.filter((x) => x.kind === 'goal').length;
    while (m.half === 1) m.step();
    expect(m.stepN).toBe(s.end);
    expect(m.score[0] + m.score[1]).toBe(goals);
  });
  it('las jugadas elegidas caben en el tiempo, van en orden e incluyen los goles', () => {
    const m = new Match(teams[1]!.team, teams[6]!.team, 78);
    const s = new Scout(m);
    while (!s.run(1000));
    const c = pickClips(s.moments, 0, s.end, 120, { start: true });
    for (let i = 1; i < c.length; i++) expect(c[i]!.a).toBeGreaterThan(c[i - 1]!.b);
    for (const g of s.moments.filter((x) => x.kind === 'goal')) expect(c.some((x) => x.a <= g.a && x.b >= g.b)).toBe(true);
    expect(clipSeconds(c)).toBeLessThan(190);
  });
  it('una copia del partido sigue exactamente igual y no toca al original', () => {
    const m = new Match(teams[2]!.team, teams[7]!.team, 79);
    for (let i = 0; i < 4000; i++) m.step();
    const k = m.clone();
    const t = m.t;
    const r1 = k.runToEnd();
    expect(m.t).toBe(t);
    const r2 = m.runToEnd();
    expect([r1.hg, r1.ag, r1.stats]).toEqual([r2.hg, r2.ag, r2.stats]);
  });
  it('repetir los cambios en los mismos pasos da el mismo partido (retomar)', () => {
    const go = () => {
      const m = new Match({ ...teams[3]!.team, ai: false }, teams[8]!.team, 80);
      while (m.stepN < 9000) m.step();
      m.apply({ team: 0, sub: { out: m.P[m.onPitch[0][9]!]!.info.id, in: m.P[m.bench[0][2]!]!.info.id } });
      return m.runToEnd();
    };
    const a = go(), b = go();
    expect([a.hg, a.ag, a.stats, a.events.length]).toEqual([b.hg, b.ag, b.stats, b.events.length]);
  });
});
