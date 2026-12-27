/**
 * Cara de un jugador inventado por el juego. Los reales no llevan ninguna: así se distinguen de un vistazo (y no se
 * inventa el aspecto de nadie que exista). La semilla se guarda con el jugador, así que siempre es la misma cara.
 */
import { useId, useMemo } from 'react';
import type { Kit } from '../core/clubs';
import { Rng } from '../core/rng';
import { type Tone, portraitSvg } from './portrait';

/** Probabilidad de tono claro y medio (el resto, oscuro) según el país. */
const MIX: Record<string, [number, number]> = {
  ES: [0.84, 0.08], FR: [0.5, 0.08], PT: [0.74, 0.12], NL: [0.62, 0.12], DE: [0.78, 0.12], IT: [0.86, 0.08], GB: [0.62, 0.1], BE: [0.62, 0.12], CH: [0.72, 0.12], AT: [0.8, 0.14], SE: [0.8, 0.08], DK: [0.84, 0.08], NO: [0.86, 0.06], TR: [0.6, 0.4],
  BR: [0.34, 0.4], AR: [0.76, 0.23], UY: [0.8, 0.15], CO: [0.2, 0.45], VE: [0.25, 0.5], EC: [0.08, 0.42], PY: [0.45, 0.53], MX: [0.2, 0.78], MA: [0.2, 0.72], DZ: [0.3, 0.65], JP: [1, 0], KR: [1, 0], IL: [0.65, 0.33], AZ: [0.65, 0.35],
  US: [0.5, 0.2], CA: [0.55, 0.15],
};
const AFRICA = new Set(['SN', 'NG', 'GH', 'CI', 'ML', 'CM', 'GN', 'GA', 'CD', 'AO', 'MZ', 'BF', 'TG', 'BJ', 'GM', 'SL', 'ZM', 'ZW', 'ZA', 'JM', 'HT', 'GQ', 'CV']);
const LATIN = new Set(['CL', 'PE', 'BO', 'DO', 'CU', 'SV', 'GT', 'HN', 'CR', 'PA', 'TN', 'EG', 'SA', 'IR', 'IQ']);
const cache = new Map<string, string>();

/** Tono de piel de esa semilla: el mismo en el retrato y en el muñeco del partido. */
export function toneOf(seed: number, nat: string): Tone {
  const m = MIX[nat] ?? (AFRICA.has(nat) ? [0.02, 0.08] : LATIN.has(nat) ? [0.25, 0.65] : [0.92, 0.04]), x = new Rng(seed * 7919 + 17).next();
  return x < m[0]! ? 'light' : x < m[0]! + m[1]! ? 'mid' : 'dark';
}

export function Face({ seed, nat, age, kit, size = 44 }: { seed: number; nat: string; age: number; kit?: Pick<Kit, 'shirt' | 'shirt2'> | null; size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const a = age >= 28 ? Math.min(age, 40) : age <= 18 ? 18 : age <= 20 ? 20 : age <= 24 ? 24 : 27;
  const c1 = kit?.shirt ?? '#4b5a55', c2 = kit?.shirt2 ?? '#ffffff';
  const svg = useMemo(() => {
    const key = `${seed}|${nat}|${a}|${c1}|${c2}`;
    let s = cache.get(key);
    if (!s) {
      s = portraitSvg(seed, toneOf(seed, nat), a, [c1, c2, c1], !['JP', 'KR'].includes(nat));
      if (cache.size > 500) cache.clear();
      cache.set(key, s);
    }
    return s.replaceAll(`p${seed}_`, uid);
  }, [seed, nat, a, c1, c2, uid]);
  return <span className="face" aria-hidden="true" style={{ width: size, height: size * 1.1 }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
