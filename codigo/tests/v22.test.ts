import { describe, expect, it } from 'vitest';
import { Match, TRICKS } from '../src/core/engine';
import { Scout, clipTitle, gapText, pickClips } from '../src/core/director';
import { makeTeams } from '../scripts/teams';

const teams = makeTeams(22);
/* eslint-disable @typescript-eslint/no-explicit-any */
const game = (a: number, b: number, seed: number, instr: any = {}) => {
  const f = (t: any) => ({ ...t, tactic: { ...t.tactic, instr: { ...t.tactic.instr, ...instr } } });
  return new Match(f(teams[a]!.team), f(teams[b]!.team), seed) as any;
};

describe('continuidad', () => {
  it('nadie se transporta: ni jugadores ni balón dan saltos imposibles', () => {
    const m = game(1, 2, 5);
    let worst = 0, ball = 0, roll = 0;
    while (!m.finished) {
      const P = m.P.map((p: any) => [p.x, p.y, p.on]), b = [m.bx, m.by], h = m.half, dead = m.ball === 'dead';
      m.step();
      if (m.half !== h) continue;
      for (const p of m.P) if (p.on && P[p.i][2]) worst = Math.max(worst, Math.hypot(p.x - P[p.i][0], p.y - P[p.i][1]));
      const d = Math.hypot(m.bx - b[0]!, m.by - b[1]!);
      ball = Math.max(ball, d);
      if (dead && m.ball === 'dead') roll = Math.max(roll, d);
    }
    expect(worst).toBeLessThan(2.4);
    expect(ball).toBeLessThan(9);
    expect(roll).toBeLessThan(6);
  });
  it('no se saca hasta que el balón está en su sitio', () => {
    const m = game(3, 4, 6);
    for (let i = 0; i < 9000 && !m.finished; i++) {
      const d = m.dead, was = m.ball === 'dead' && d ? [d.x, d.y, m.bx, m.by, m.half] : null;
      m.step();
      if (was && m.ball !== 'dead' && was[4] === m.half) expect(Math.hypot(was[0] - was[2], was[1] - was[3])).toBeLessThan(4.2);
    }
  });
});

describe('regates y paredes', () => {
  it('hay regates de varias clases, paredes, y una copia a medio regate sigue igual', () => {
    const kinds = new Set<string>(); let walls = 0, copied = false;
    for (let s = 0; s < 3; s++) {
      const m = game(s, s + 5, 40 + s);
      for (const p of m.P) p.info.skill = 4;
      while (!m.finished) {
        m.step();
        if (m.trick) kinds.add(m.trick.k);
        if (m.trick && !copied && m.stepN > 14000) { copied = true; const k = m.clone(); const a = k.runToEnd(), b = m.runToEnd(); expect([a.hg, a.ag, a.stats]).toEqual([b.hg, b.ag, b.stats]); }
      }
      walls += m.walls[0] + m.walls[1];
    }
    expect(copied).toBe(true);
    expect(kinds.size).toBeGreaterThanOrEqual(5);
    expect(walls).toBeGreaterThan(8);
    for (const k of kinds) expect(TRICKS[k as keyof typeof TRICKS].T).toBeGreaterThan(0);
  });
  it('las filigranas difíciles, solo para quien las sabe', () => {
    const m = game(6, 7, 44);
    for (const p of m.P) p.info.skill = 1;
    while (!m.finished) { m.step(); if (m.trick) expect(['amago', 'recorte', 'ritmo', 'autopase']).toContain(m.trick.k); }
  });
});

describe('marcaje al hombre y dos contra uno', () => {
  const star = (mode: 'auto' | 'no') => {
    const m = game(8, 9, 50, { manMark: mode });
    const p = m.onPitch[1].map((i: number) => m.P[i]).find((q: any) => m.tactic[1].slots[q.slot].row >= 4);
    for (const k of ['dribbling', 'finishing', 'vision', 'short_passing', 'sprint_speed', 'reactions']) { p.a = { ...p.a, [k]: 95 }; }
    return { m, p };
  };
  it('a una estrella le sale una sombra que no se despega; si se apaga, no', () => {
    const { m, p } = star('auto');
    let d = 0, n = 0;
    for (let i = 0; i < 9000; i++) {
      m.step();
      const w = m.man[0];
      if (w && w.to === p.i && m.possTeam === 1 && m.ball !== 'dead' && m.ax(0, p.x) < 45) { d += Math.hypot(m.P[w.by].x - p.x, m.P[w.by].y - p.y); n++; }
    }
    expect(n).toBeGreaterThan(100);
    expect(d / n).toBeLessThan(8);
    expect(m.events.some((e: any) => e.kind === 'tactic' && e.text.includes('al hombre'))).toBe(true);
    const o = star('no').m;
    for (let i = 0; i < 4000; i++) { o.step(); expect(o.man[0]).toBeNull(); }
  });
  it('a quien se va siempre de su par le ponen dos, y se quita cuando se enfría', () => {
    const m = game(10, 11, 51);
    for (let i = 0; i < 3000; i++) m.step();
    const att = m.P[m.onPitch[1][9]], def = m.P[m.onPitch[0][2]];
    m.two[0] = null; att.hot = 0;
    for (let k = 0; k < 6; k++) m.beaten(att, def);
    expect(m.two[0]).toMatchObject({ to: att.i, par: def.i });
    expect(m.two[0].help).not.toBe(def.i);
    expect(m.P[m.two[0].help].team).toBe(0);
    att.hot = 0.4; m.cool();
    expect(m.two[0]).toBeNull();
    m.tactic[0].instr.double = 'no'; att.hot = 0;
    for (let k = 0; k < 6; k++) m.beaten(att, def);
    expect(m.two[0]).toBeNull();
  });
});

describe('jugadas que se ven', () => {
  it('empiezan con el juego en marcha o en el saque, acaban resueltas y no se pisan', () => {
    const m = game(12, 13, 60), s = new Scout(m);
    while (!s.run(2000));
    const c = pickClips(s.moments, 40, s.end, 125);
    expect(c.length).toBeGreaterThan(3);
    for (let i = 1; i < c.length; i++) expect(c[i]!.a - c[i - 1]!.b).toBeGreaterThanOrEqual(45);
    let i = 0;
    while (m.half === 1 && i < c.length) {
      m.step();
      if (m.stepN === c[i]!.a) { if (m.ball === 'dead') expect(m.dead.t).toBeLessThan(6); i++; }
    }
    expect(new Set(s.moments.map((x) => x.org)).size).toBeGreaterThan(3);
  });
  it('entre jugada y jugada se cuenta lo que ha pasado, sin adelantar nada', () => {
    const mk = (n: number, a: number, b: number, s: [number, number]) => ({ n, min: "10'", poss: [a, b] as [number, number], shots: s });
    expect(gapText(mk(0, 0, 0, [0, 0]), mk(900, 130, 50, [2, 0]), ['Norte', 'Sur'], [{ kind: 'yellow', text: 'Amarilla para Pérez' }])).toEqual(['Norte la tiene más (72 %). 2 tiros de Norte', 'Amarilla para Pérez']);
    expect(gapText(mk(0, 0, 0, [0, 0]), mk(900, 90, 90, [0, 0]), ['Norte', 'Sur'], [], true)).toEqual(['El córner no lleva peligro', 'Balón repartido, sin ocasiones']);
    expect(gapText(mk(0, 0, 0, [0, 0]), mk(60, 8, 2, [0, 0]), ['Norte', 'Sur'], [])).toEqual([]);
    expect(clipTitle({ a: 0, b: 1, w: 1, goal: true, team: 1, org: 'contra' }, ['Norte', 'Sur'])).toBe('Contra de Sur');
    expect(clipTitle({ a: 0, b: 1, w: 1, goal: false, team: -1, org: 'juego' }, ['Norte', 'Sur'])).toBeNull();
  });
});
