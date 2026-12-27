import { describe, expect, it } from 'vitest';
import { makeTeams } from '../scripts/teams';
import { Match, simulateMatch } from '../src/core/engine';
import { FORMATIONS, FORMATION_NAMES, FORMATION_WHY, PLANS, SHAPE_ATT, SHAPE_DEF, type PlanKey, type ShapeAtt, type ShapeDef, emptySlots, guessFormation, phaseSlots, slotPos } from '../src/core/tactics';
import { gamePlan } from '../src/core/plan';
import { mapFormation } from '../src/core/coach';
import { CLIMA, type Clima, climaDe } from '../src/core/weather';
import { CAMARAS, REPES } from '../src/ui/camaras';

const T = makeTeams(7);
const run = (clima: Clima, seed = 9) => simulateMatch({ ...structuredClone(T[0]!.team), ai: true, clima }, { ...structuredClone(T[1]!.team), ai: true }, seed);

describe('formaciones y planes', () => {
  it('cada dibujo tiene once huecos distintos, un portero, no repite a otro y se explica', () => {
    const vistos = new Set<string>();
    for (const f of FORMATION_NAMES) {
      const s = FORMATIONS[f]!, k = s.map((x) => x.join()).sort().join('|');
      expect(s.length, f).toBe(11); expect(new Set(s.map((x) => x.join())).size, f).toBe(11);
      expect(vistos.has(k), f).toBe(false); vistos.add(k);
      expect(emptySlots(f).filter((x) => slotPos(x) === 'GK').length).toBe(1);
      expect(guessFormation(emptySlots(f)), f).toBe(f); expect(FORMATION_WHY[f]).toBeTruthy();
    }
    expect(FORMATION_NAMES.length).toBeGreaterThanOrEqual(22);
    expect(mapFormation('4-3-2-1')).toBe('4-3-2-1'); expect(mapFormation('4-1-2-1-2')).toBe('4-4-2 rombo');
  });
  it('ninguna forma con o sin balón junta a dos en el mismo sitio en un dibujo normal ni pierde al portero', () => {
    for (const f of FORMATION_NAMES) for (const [ks, att] of [[Object.keys(SHAPE_ATT), true], [Object.keys(SHAPE_DEF), false]] as const) for (const k of ks) {
      const p = phaseSlots(emptySlots(f), att ? { shapeAtt: k as ShapeAtt } : { shapeDef: k as ShapeDef }, att);
      expect(p.length).toBe(11); expect(p.filter((s) => s.row === 0).length, `${f} ${k}`).toBe(1);
      if (['dentro', 'llegada', 'medio5'].includes(k)) expect(new Set(p.map((s) => `${s.row},${s.col}`)).size, `${f} ${k}`).toBe(11);
    }
  });
  it('todos los planes se pueden poner a mitad de partido', () => {
    const m = new Match(structuredClone(T[0]!.team), structuredClone(T[1]!.team), 3);
    for (let i = 0; i < 300; i++) m.step();
    for (const k of Object.keys(PLANS) as PlanKey[]) { expect(m.apply(m.planIv(0, k)), k).toBeNull(); for (let i = 0; i < 60; i++) m.step(); expect(m.planOf[0]).toBe(k); }
  });
});

describe('tiempo', () => {
  it('depende del mes y de la ciudad, y siempre sale igual para el mismo partido', () => {
    const cuenta = (c: string, n: string | null, mes: number) => { const o: Record<string, number> = {}; for (let s = 1; s < 1500; s++) { const k = climaDe(c, n, mes, s * 7919); expect(climaDe(c, n, mes, s * 7919)).toBe(k); o[k] = (o[k] ?? 0) + 1; } return o; };
    const agua = (o: Record<string, number>) => (o.lluvia ?? 0) + (o.diluvio ?? 0) + (o.nieve ?? 0);
    const donosti = cuenta('San Sebastián', null, 0), almeria = cuenta('Almería', null, 7), burgos = cuenta('Burgos', null, 0);
    expect(agua(donosti)).toBeGreaterThan(agua(almeria) * 3);
    expect(burgos.nieve ?? 0).toBeGreaterThan((donosti.nieve ?? 0) * 2);
    expect(almeria.nieve ?? 0).toBe(0); expect(cuenta('Málaga', null, 0).nieve ?? 0).toBe(0);
  });
  it('se nota en el juego sin volverlo loco', () => {
    const suma = (c: Clima) => { let ok = 0, n = 0, g = 0; for (let s = 0; s < 8; s++) { const r = run(c, 40 + s); for (const q of r.stats) { ok += q.passes_ok; n += q.passes; } g += r.hg + r.ag; } return { pase: ok / n, g }; };
    const sol = suma('sol'), nieve = suma('nieve');
    expect(nieve.pase).toBeLessThan(sol.pase); expect(nieve.pase).toBeGreaterThan(sol.pase - 0.08); expect(nieve.g).toBeLessThan(60);
  });
  it('despejado y nublado se juegan igual, y el mismo partido se repite exacto con lluvia', () => {
    const a = run('sol'), b = run('nubes'), c = run('diluvio'), d = run('diluvio');
    expect([a.hg, a.ag, a.stats[0].passes]).toEqual([b.hg, b.ag, b.stats[0].passes]);
    expect([c.hg, c.ag, c.stats[0].passes]).toEqual([d.hg, d.ag, d.stats[0].passes]);
    expect(c.events.some((e) => e.text.startsWith(CLIMA.diluvio.name))).toBe(true);
  });
  it('con mucha agua el entrenador prepara un juego más directo', () => {
    const sq = (i: number) => T[i]!.team.squad.map((p) => ({ ...p, available: true, condition: 100, nationality: 'ES' })) as never[], base = { ...T[0]!.team.tactic, instr: { ...T[0]!.team.tactic.instr, passing: 30 } };
    let avisa = 0;
    for (let i = 1; i < 9; i++) {
      const p = gamePlan(base, sq(0), T[i]!.team.tactic, sq(i), { coach: 80, home: true, levels: [75, 75], seed: 5, clima: 'diluvio', keepLineup: true } as never);
      expect(p.tactic.instr.passing).toBeGreaterThan(60); if (p.notes.some((n) => n.t === 'Más balón largo')) avisa++;
    }
    expect(avisa).toBeGreaterThan(0);
  });
});

it('las cámaras no se repiten y todas empiezan por «top» (así las chapas saben cuál poner)', () => {
  const k = CAMARAS.map(([x]) => x); expect(new Set(k).size).toBe(k.length); for (const x of [...k, ...REPES]) expect(x.startsWith('top')).toBe(true);
});
