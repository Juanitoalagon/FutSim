// Cuánto dura un partido en pantalla a cada velocidad (sin dibujar).
(globalThis as any).localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
import { LiveGame } from '../src/ui/livegame';
import { makeTeams } from './teams';
const teams = makeTeams(11);
for (const speed of [1, 2, 4, 8] as const) {
  const out: string[] = [];
  for (let g = 0; g < 6; g++) {
    const prep: any = { home: { ...teams[g]!.team, ai: true }, away: teams[g + 5]!.team, fixture: { id: 1, seed: 100 + g }, knockout: false, neutral: false, userSide: 0, calibration: 'ficticio' };
    const L = new LiveGame(prep, { speed, mode: 'resumen', minutes: 5, replays: true });
    const v: any = { cam: 'tv', m: L.match, fs: [0], reset(m: any) { this.m = m; this.fs = [m.stepN]; }, push() { this.fs.push(this.m.stepN); }, get lastN() { return this.fs[this.fs.length - 1]; }, get firstN() { return this.fs[0]; }, render() {} };
    let t = 0, gaps = 0, wasGap = false, rep = 0, maxJump = 0;
    L.attach(v); L.play();
    while (!L.match.finished && t < 2000) { L.frame(1 / 30); t += 1 / 30; if (L.gap && !wasGap) gaps++; wasGap = L.gap; if (L.replay) rep += 1 / 30; if (L.halfTime) L.play(); }
    out.push(`${(t / 60).toFixed(1)}min (${gaps} saltos, rep ${rep.toFixed(0)}s, ${L.score.join('-')}${L.score.join() === L.match.score.join() ? '' : ' !!' + L.match.score})`);
  }
  console.log('x' + speed, out.join(' · '));
}
