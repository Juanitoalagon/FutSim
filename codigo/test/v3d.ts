import { Match } from '../src/core/engine';
import { makeTeams } from '../scripts/teams';
import { VistaBloques } from '../src/ui/bloques/vista';
const q = new URLSearchParams(location.search), T = makeTeams(Number(q.get('eq') ?? 11)), h = T[Number(q.get('l') ?? 1)]!.team, a = T[Number(q.get('v') ?? 4)]!.team;
const m = new Match({ ...h, ai: true, clima: (q.get('clima') ?? 'sol') as never }, { ...a, ai: true }, Number(q.get('s') ?? 5));
const c = document.getElementById('c') as HTMLCanvasElement;
const v = new VistaBloques(c, m, { me: 0, night: q.get('noche') === '1', aforo: Number(q.get('aforo') ?? 22000) });
v.cam = q.get('cam') ?? 'top'; const w = window as any; w.m = m; w.v = v; w.n = 0;
/** Avanza hasta que se cumple algo (o N pasos) y deja la imagen lista. */
w.go = (cond: string, max = 40000, extra = 0) => { const f = new Function('m', 'v', `return ${cond}`); let k = 0; while (!m.finished && k++ < max) { m.step(); if (f(m, v)) break; } v.reset(m); for (let i = 0; i < 5 + extra; i++) { m.step(); v.push(); } w.n = v.firstN; for (let i = 0; i < 8; i++) { v.render(w.n, 1 / 30); w.n += 1 / 6; } return m.minute(); };
w.av = (s: number, fps = 30) => { for (let i = 0; i < s * fps; i++) { while (v.lastN < w.n + 4 && !m.finished) { m.step(); v.push(); } v.render(w.n, 1 / fps); w.n += 5 / fps; } return [m.minute(), m.ball, m.dead?.kind]; };
w.listo = true;
