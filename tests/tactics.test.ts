import { describe, expect, it } from 'vitest';
import { genPlayer } from '../src/core/generate';
import { Rng } from '../src/core/rng';
import { roleRating, zoneMap, aiTactic, FORMATIONS, slotPos } from '../src/core/tactics';
import { familiarity } from '../src/core/attributes';

describe('posiciones y roles', () => {
  const rng = new Rng(4);
  it('un lateral defensivo rinde más de central que uno ofensivo, y al revés de extremo', () => {
    const base = genPlayer(rng, 'LB', 75, 26, 2026, new Set());
    const def = { ...base.attrs, standing_tackle: 84, def_awareness: 82, sliding_tackle: 82, interceptions: 80, heading: 74, strength: 76, crossing: 58, dribbling: 55, stamina: 70, sprint_speed: 66 };
    const att = { ...base.attrs, standing_tackle: 66, def_awareness: 62, sliding_tackle: 66, interceptions: 64, heading: 55, strength: 60, crossing: 84, dribbling: 80, stamina: 86, sprint_speed: 88, acceleration: 87 };
    const cbDef = roleRating(def, ['LB'], 'CB', 'cb', 'I', 3), cbAtt = roleRating(att, ['LB'], 'CB', 'cb', 'I', 3);
    const lwDef = roleRating(def, ['LB'], 'LW', 'w', 'I', 3), lwAtt = roleRating(att, ['LB'], 'LW', 'w', 'I', 3);
    expect(cbDef).toBeGreaterThan(cbAtt + 5);
    expect(lwAtt).toBeGreaterThan(lwDef + 8);
    expect(roleRating(def, ['LB'], 'LB', 'dfb', 'I', 3)).toBeGreaterThan(roleRating(def, ['LB'], 'LB', 'wb', 'I', 3));
    expect(roleRating(att, ['LB'], 'LB', 'wb', 'I', 3)).toBeGreaterThan(roleRating(att, ['LB'], 'LB', 'dfb', 'I', 3));
  });
  it('el mapa de zonas da números razonables y la mejor zona es la suya', () => {
    const p = genPlayer(rng, 'ST', 80, 27, 2026, new Set());
    const z = zoneMap(p.attrs, p.positions, p.foot, p.weak_foot);
    expect(z.length).toBe(1 + 5 + 5 + 5 + 5 + 3);
    const best = [...z].sort((a, b) => b.best - a.best)[0]!;
    expect(best.pos).toBe('ST');
    const gk = z.find((q) => q.pos === 'GK')!;
    expect(gk.best).toBeLessThan(40);
  });
  it('la familiaridad baja con la distancia entre puestos', () => {
    expect(familiarity(['CB'], 'CB')).toBe(1);
    expect(familiarity(['RB'], 'LB')).toBeGreaterThan(familiarity(['RB'], 'ST'));
    expect(familiarity(['CM'], 'CDM')).toBeGreaterThan(familiarity(['CM'], 'CB'));
  });
  it('la IA forma un once completo con su portero', () => {
    const squad = Array.from({ length: 24 }, (_, i) => {
      const pos = (['GK', 'GK', 'CB', 'CB', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CM', 'CAM', 'LW', 'RW', 'ST', 'ST', 'CB', 'CM', 'LM', 'RM', 'LB', 'RB', 'CDM', 'ST', 'LW'] as const)[i]!;
      const g = genPlayer(rng, pos, 72, 25, 2026, new Set());
      return { id: i + 1, short: g.name, positions: g.positions, attrs: g.attrs, foot: g.foot, weak_foot: g.weak_foot, ovr: g.ovr, condition: 100, available: true, nationality: 'ES' };
    });
    const t = aiTactic(squad);
    expect(Object.keys(FORMATIONS)).toContain(t.formation);
    expect(t.slots.every((s) => s.pid !== null)).toBe(true);
    const gkSlot = t.slots.find((s) => slotPos(s) === 'GK')!;
    expect(squad.find((p) => p.id === gkSlot.pid)!.positions[0]).toBe('GK');
    expect(t.bench.length).toBe(9);
  });
});
