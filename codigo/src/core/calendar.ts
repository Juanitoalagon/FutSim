/** Cuándo se juega cada cosa: jornadas de liga, parones de selecciones y huecos entre semana. Día 0 = 1 de agosto. */
export const WEEK0 = 14;
/** Parones de selecciones: septiembre-octubre (largo), noviembre y marzo. En junio ya no hay ligas. */
export const BREAKS: [number, number][] = [[51, 66], [100, 109], [233, 242]];
export const inBreak = (d: number) => BREAKS.some(([a, b]) => d >= a && d <= b);
export const CUP_DAYS = [88, 123, 165, 186, 214, 263];
/** Supercopa de España: semifinales y final, y a dónde se mueve la jornada de liga de quien la juega. */
export const SUPER_DAYS = [158, 162], SUPER_LEAGUE = 193;
export const EURO_SUPER_DAY = 11;
/** Intercontinental: semifinales, Copa Challenger y final. */
export const INTER_DAYS = [127, 133, 137];
/** Mundial de Clubes: tres jornadas de grupos, octavos, cuartos, semifinales y final. */
export const CWC_DAYS = [316, 319, 322, 325, 328, 331, 334];
const CUP_WEEKS = new Set(CUP_DAYS.map((d) => Math.floor((d - WEEK0) / 7)));
/** Miércoles con Europa: ahí no se ponen jornadas entre semana. */
const EURO_WEEKS = new Set([39, 74, 81, 95, 116, 130, 137, 172, 179, 200, 207, 221, 228, 249, 256, 270, 277].map((d) => Math.floor((d - WEEK0) / 7)));

/**
 * Días de las jornadas de una liga: fines de semana (sábado + `offset`) que no caen en un parón. Si hay más semanas
 * que jornadas, se descansa repartido (la primera, en Navidad); si faltan, algunas van entre semana.
 */
export function leagueDaysFor(rounds: number, offset: number, weeks = 42, from = 0): number[] {
  const all: number[] = [];
  for (let w = from; w < weeks; w++) if (!inBreak(WEEK0 + 7 * w + offset)) all.push(w);
  const out: number[] = [];
  if (rounds <= all.length) {
    const skip = all.length - rounds, off = new Set<number>();
    const xmas = all.findIndex((w) => w === 19);
    if (skip && xmas >= 0) off.add(xmas);
    for (let k = 1; off.size < skip && k < 200; k++) { let i = Math.round((k * all.length) / (skip + 1)) % all.length; while (off.has(i)) i = (i + 1) % all.length; off.add(i); }
    all.forEach((w, i) => { if (!off.has(i)) out.push(WEEK0 + 7 * w + offset); });
  } else {
    for (const w of all) out.push(WEEK0 + 7 * w + offset);
    const mid = all.filter((w) => !inBreak(WEEK0 + 7 * w + 4) && w !== 20);
    const free = mid.filter((w) => !CUP_WEEKS.has(w) && !EURO_WEEKS.has(w));
    const need = rounds - out.length;
    const pool = free.length >= need ? free : mid;
    const used = new Set<number>();
    for (let k = 1; k <= need; k++) {
      let i = Math.min(pool.length - 1, Math.round((k * pool.length) / (need + 1)));
      while (used.has(i) && used.size < pool.length) i = (i + 1) % pool.length;
      used.add(i);
      out.push(WEEK0 + 7 * pool[i]! + 4);
    }
  }
  return out.sort((a, b) => a - b);
}
