/**
 * El tiempo de cada partido: sale de la época del año y de dónde está el campo (en San Sebastián llueve más que en
 * Almería, y en Burgos puede nevar en enero). Con el mismo partido sale siempre lo mismo, en directo o simulado.
 */
import { nationCode } from './importer';
import { Rng, mixSeed } from './rng';
import { type Db, getSetting } from './schema';
import { dateOf } from './world';

export type Clima = 'sol' | 'nubes' | 'lluvia' | 'diluvio' | 'nieve';
export const CLIMA: Record<Clima, { name: string; icon: string; what: string }> = {
  sol: { name: 'Despejado', icon: '☀️', what: '' },
  nubes: { name: 'Nublado', icon: '⛅', what: '' },
  lluvia: { name: 'Lluvia', icon: '🌧️', what: 'El balón corre más y se controla algo peor.' },
  diluvio: { name: 'Lluvia fuerte', icon: '⛈️', what: 'Cuesta jugar en corto: más pérdidas, más rechaces del portero y más cansancio.' },
  nieve: { name: 'Nieve', icon: '🌨️', what: 'El balón se frena, se corre menos y el pase raso falla. Balón naranja.' },
};
/** `corto`/`largo`: error del pase por abajo y por arriba · `bote`: velocidad del pase raso · `control`: controles malos · `corre` y `cansa`. */
export const CLIMA_FX: Record<Clima, { corto: number; largo: number; bote: number; control: number; corre: number; cansa: number; falta: number; rechace: number; lesion: number }> = {
  sol: { corto: 1, largo: 1, bote: 1, control: 1, corre: 1, cansa: 1, falta: 1, rechace: 0, lesion: 1 },
  nubes: { corto: 1, largo: 1, bote: 1, control: 1, corre: 1, cansa: 1, falta: 1, rechace: 0, lesion: 1 },
  lluvia: { corto: 1.07, largo: 1.05, bote: 1.05, control: 1.15, corre: 1, cansa: 1.02, falta: 1.04, rechace: 0.1, lesion: 1.05 },
  diluvio: { corto: 1.24, largo: 1.1, bote: 0.95, control: 1.4, corre: 0.985, cansa: 1.08, falta: 1.08, rechace: 0.2, lesion: 1.15 },
  nieve: { corto: 1.32, largo: 1.08, bote: 0.88, control: 1.35, corre: 0.965, cansa: 1.12, falta: 1.05, rechace: 0.1, lesion: 1.2 },
};

/** Probabilidad de agua por mes (de enero a diciembre) y lo fácil que es que sea nieve en pleno invierno. */
type Zona = 'oceano' | 'interior' | 'levante' | 'sur' | 'islas' | 'norte' | 'suave';
const AGUA: Record<Zona, number[]> = {
  oceano: [0.38, 0.35, 0.32, 0.32, 0.28, 0.2, 0.15, 0.16, 0.24, 0.34, 0.39, 0.38], interior: [0.2, 0.18, 0.19, 0.21, 0.2, 0.12, 0.06, 0.07, 0.13, 0.2, 0.22, 0.21],
  levante: [0.15, 0.14, 0.15, 0.17, 0.12, 0.06, 0.03, 0.06, 0.15, 0.18, 0.17, 0.15], sur: [0.19, 0.18, 0.17, 0.16, 0.09, 0.02, 0.01, 0.02, 0.08, 0.17, 0.21, 0.21],
  islas: [0.12, 0.1, 0.1, 0.06, 0.03, 0.01, 0.01, 0.01, 0.04, 0.1, 0.13, 0.14], norte: [0.36, 0.32, 0.29, 0.27, 0.27, 0.28, 0.27, 0.27, 0.29, 0.33, 0.37, 0.37], suave: [0.2, 0.19, 0.19, 0.19, 0.18, 0.16, 0.14, 0.14, 0.16, 0.19, 0.21, 0.21],
};
const CIUDAD: [RegExp, Zona, number][] = [
  [/coruña|vigo|ferrol|gijón|oviedo|santander|bilbao|san sebasti|eibar|lugo|avilés|irun|barakaldo|getxo|santiago|pontevedra/i, 'oceano', 0.05],
  [/burgos|león|soria|andorra|ponferrada|miranda|vitoria|pamplona|ávila|segovia|huesca|teruel|palencia|tudela/i, 'interior', 0.55],
  [/madrid|getafe|leganés|alcorcón|valladolid|zaragoza|salamanca|cuenca|guadalajara|albacete|logroño|granada|alcalá|fuenlabrada|majadahonda/i, 'interior', 0.16],
  [/barcelona|cornell|sabadell|girona|tarragona|valencia|castell|vila-real|villarreal|alicante|elche|elda|murcia|cartagena|almería|palma|ibiza|reus|lleida/i, 'levante', 0.02],
  [/sevilla|cádiz|córdoba|málaga|huelva|jerez|ceuta|melilla|badajoz|mérida|algeciras|antequera|marbella/i, 'sur', 0],
  [/palmas|tenerife/i, 'islas', 0],
];
const PAIS: Record<string, [Zona, number]> = {
  GB: ['oceano', 0.12], XS: ['oceano', 0.3], XW: ['oceano', 0.1], XN: ['oceano', 0.12], IE: ['oceano', 0.06], NL: ['oceano', 0.18], BE: ['oceano', 0.2], FR: ['suave', 0.15], PT: ['suave', 0.02], DE: ['norte', 0.4], AT: ['norte', 0.6], CH: ['norte', 0.55], DK: ['norte', 0.4],
  SE: ['norte', 0.75], NO: ['norte', 0.75], FI: ['norte', 0.85], IS: ['norte', 0.7], PL: ['norte', 0.6], CZ: ['norte', 0.6], SK: ['norte', 0.6], HU: ['suave', 0.45], RO: ['suave', 0.5], BG: ['suave', 0.45], UA: ['norte', 0.7], KZ: ['suave', 0.85], RS: ['suave', 0.4], HR: ['suave', 0.25], SI: ['norte', 0.5], BA: ['suave', 0.45],
  IT: ['suave', 0.1], GR: ['levante', 0.05], TR: ['suave', 0.15], CY: ['levante', 0], IL: ['levante', 0], AZ: ['levante', 0.15], ES: ['interior', 0.15], US: ['suave', 0.15], CA: ['norte', 0.5], SA: ['islas', 0], MA: ['sur', 0], EG: ['islas', 0],
};
const FRIO = [1, 0.9, 0.35, 0.08, 0, 0, 0, 0, 0, 0.02, 0.28, 0.8];

export function climaDe(city: string | null, country: string | null, month: number, seed: number): Clima {
  const hit = CIUDAD.find(([r]) => city && r.test(city)), nat = country ? nationCode(country) : 'ES', [z, frio] = hit && nat === 'ES' ? [hit[1], hit[2]] as [Zona, number] : PAIS[nat] ?? ['suave', 0] as [Zona, number];
  const rng = new Rng(mixSeed(seed, 0x71c1a)), wet = rng.next(), kind = rng.next(), hard = rng.next(), agua = AGUA[z][month]!;
  if (wet < agua) return kind < frio * FRIO[month]! ? 'nieve' : hard < 0.28 ? 'diluvio' : 'lluvia';
  return wet < agua * 2.1 + 0.12 ? 'nubes' : 'sol';
}
export const climaOn = (db: Db) => getSetting(db, 'clima') !== '0';
/** El tiempo de un partido (en casa del local). */
export function weatherOf(db: Db, f: { seed: number; season: number; day: number; home_id: number }): Clima {
  if (!climaOn(db)) return 'sol';
  const c = db.rows<{ city: string | null; country: string | null }>('SELECT city, country FROM club WHERE id = ?', [f.home_id])[0];
  return climaDe(c?.city ?? null, c?.country ?? null, dateOf(f.season, f.day).getUTCMonth(), f.seed);
}
