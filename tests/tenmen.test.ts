import { describe, expect, it } from 'vitest';
import { Match, type RP } from '../src/core/engine';
import { FORMATION_NAMES, type SquadPlayer, changeFormation, slotPos } from '../src/core/tactics';
import { makeTeams } from '../scripts/teams';

const okSlots = (m: Match, tm: 0 | 1) => {
  const sl = m.tactic[tm].slots;
  const on = m.onPitch[tm].map((i) => m.P[i]!);
  return on.every((p) => sl[p.slot]?.pid === p.info.id && slotPos(sl[p.slot]!) === p.pos) && sl.filter((s) => s.pid !== null).length === on.length;
};
describe('con uno menos', () => {
  it('se recoloca atrás, admite cambios de dibujo y sustituciones, y nadie queda sin hueco', () => {
    const T = makeTeams(11), home = T[0]!.team, away = T[5]!.team;
    const m = new Match(home, away, 77);
    while (m.t < 20 * 60) m.step();
    const cb = m.onPitch[0].map((i) => m.P[i]!).find((p) => p.pos === 'CB')!;
    (m as unknown as { sendOff(p: RP): void }).sendOff(cb);
    expect(m.onPitch[0].length).toBe(10);
    expect(okSlots(m, 0)).toBe(true);
    expect(m.tactic[0].slots.filter((s) => s.row <= 1 && s.pid === null).length).toBe(0);
    for (const f of FORMATION_NAMES) {
      const pl = m.onPitch[0].map((i) => ({ ...m.P[i]!.info, available: true, nationality: 'ES' }) as SquadPlayer);
      m.reform(0, changeFormation(m.tactic[0], f, pl));
      expect(okSlots(m, 0)).toBe(true);
      expect(m.tactic[0].slots[0]!.pid).not.toBeNull();
    }
    const out = m.onPitch[0].map((i) => m.P[i]!).find((p) => p.pos !== 'GK')!, inn = m.bench[0].map((i) => m.P[i]!).find((p) => p.info.positions[0] !== 'GK')!;
    expect(m.apply({ team: 0, sub: { out: out.info.id, in: inn.info.id } })).toBeNull();
    expect(okSlots(m, 0)).toBe(true);
    m.runToEnd();
    expect(okSlots(m, 0)).toBe(true);
  });
});
