/**
 * Cómo le está yendo de verdad a cada equipo esta temporada (goles a favor y en contra), para que la liga se parezca
 * más a la real: el que ataca bien en la vida real también lo hace aquí, aunque sus medias no lo digan.
 * Clasificación de la liga española 2026-27 a 24 de diciembre de 2026: partidos, goles a favor y goles en contra.
 */
export const REAL_FORM: Record<string, [number, number, number]> = {
  barcelona: [18, 71, 18], 'real madrid': [18, 47, 14], 'atletico madrid': [18, 39, 22], betis: [17, 29, 25], sevilla: [17, 32, 23], athletic: [17, 28, 18], villarreal: [17, 29, 21], 'real sociedad': [18, 28, 37],
  alaves: [17, 27, 24], rayo: [17, 21, 32], racing: [17, 25, 40], espanyol: [17, 19, 17], deportivo: [17, 20, 27], osasuna: [17, 17, 32], valencia: [17, 15, 25], getafe: [17, 9, 26], celta: [17, 14, 21], levante: [17, 22, 31], elche: [17, 17, 28], malaga: [17, 15, 43],
};
const norm = (s: string) => s.normalize('NFD').replace(/[^a-zA-Z ]/g, '').toLowerCase();
const KEYS = Object.keys(REAL_FORM).sort((a, b) => b.length - a.length);
/** Nombre del club → su clave en la tabla (sin filiales). */
export function formKey(name: string): string | null {
  const n = ` ${norm(name)} `;
  if (/ (b|ii|atletic|promesas|castilla|mirandilla) $/.test(n)) return null;
  if (n === ' atletico ' || n.includes(' atletico de madrid ') || n.includes(' atletico madrid ')) return 'atletico madrid';
  return KEYS.find((k) => n.includes(k)) ?? null;
}
/** Media de goles por equipo y partido, y cuánto se cree lo visto en media liga (el resto es la racha). */
const MEAN = Object.values(REAL_FORM).reduce((s, x) => s + x[1], 0) / Object.values(REAL_FORM).reduce((s, x) => s + x[0], 0);
export const TRUST = 0.72;
export const targetOf = (k: string): [number, number] => { const [n, f, c] = REAL_FORM[k]!; return [MEAN * Math.pow(f / n / MEAN, TRUST), MEAN * Math.pow(c / n / MEAN, TRUST)]; };
/** Ajuste de [ataque, defensa] de cada equipo; sale de jugar la liga muchas veces y comparar (`scripts/liga.ts`). */
export const TILT: Record<string, [number, number]> = {
  villarreal: [-0.017, -0.016], barcelona: [0.041, 0.003], 'real madrid': [-0.015, 0.043], 'atletico madrid': [-0.013, -0.017], rayo: [-0.059, 0.007], athletic: [-0.02, 0.05], betis: [-0.003, 0.005], sevilla: [-0.015, 0.033], celta: [-0.066, -0.006], alaves: [0.08, -0.034], espanyol: [0.042, -0.008], 'real sociedad': [0.015, -0.016], osasuna: [-0.013, -0.023], valencia: [-0.016, 0.015], deportivo: [0.015, 0.01], levante: [0.048, -0.03], getafe: [-0.022, -0.018], malaga: [-0.02, 0.013], racing: [0.006, 0.001], elche: [0.032, -0.012],
};
/** Lo que se aplica: entero la primera temporada, un tercio la segunda y después nada (ya es otra historia). */
export function tiltFor(name: string, seasons: number): [number, number] | undefined {
  const k = formKey(name), t = k ? TILT[k] : undefined, w = seasons <= 0 ? 1 : seasons === 1 ? 0.35 : 0;
  return t && w ? [t[0] * w, t[1] * w] : undefined;
}
