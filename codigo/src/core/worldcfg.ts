/**
 * Configuración del mundo de la partida: país en el que se juega, nombres de las competiciones
 * y reglas de ascensos/descensos. La partida ficticia usa España; la real, el país que elijas.
 */
import { type Db, getSetting, setSetting } from './schema';

export interface WorldCfg {
  mode: 'ficticio' | 'real';
  /** País (nombre en inglés tal como viene en los datos) y en español. */
  country: string;
  countryEs: string;
  l1: string;
  l1Short: string;
  l2: string | null;
  l2Short: string | null;
  cup: string;
  cupShort: string;
  cupFinal: string;
  /** Categoría inferior de la que suben clubes a la 2.ª (sin calendario propio). */
  pool: string | null;
  rel1: number;
  up2Direct: number;
  playoff: boolean;
  rel2: number;
  /** Límite de extracomunitarios convocados (solo en España). */
  extLimit: number | null;
  /** Plazas europeas (para colorear la tabla): [Champions, Europa League, Conference]. */
  euro: [number, number, number];
  source?: string;
  /** Hay tercera categoría con calendario (Primera Federación, grupos 4 y 6). */
  third?: boolean;
}

export const SPAIN: WorldCfg = {
  mode: 'ficticio', country: 'Spain', countryEs: 'España', l1: 'LaLiga EA Sports', l1Short: 'LaLiga', l2: 'LaLiga Hypermotion', l2Short: 'Segunda',
  cup: 'Copa del Rey', cupShort: 'Copa', cupFinal: 'La Cartuja (Sevilla)', pool: 'Primera Federación', rel1: 3, up2Direct: 2, playoff: true, rel2: 4,
  extLimit: 3, euro: [4, 2, 1],
};

interface Preset { es: string; l1: [string, string]; l2?: [string, string]; cup: [string, string]; final?: string; euro?: [number, number, number] }
const PRESETS: Record<string, Preset> = {
  Spain: { es: 'España', l1: ['LaLiga EA Sports', 'LaLiga'], l2: ['LaLiga Hypermotion', 'Segunda'], cup: ['Copa del Rey', 'Copa'], final: 'La Cartuja (Sevilla)', euro: [4, 2, 1] },
  England: { es: 'Inglaterra', l1: ['Premier League', 'Premier'], l2: ['Championship', 'Championship'], cup: ['FA Cup', 'FA Cup'], final: 'Wembley (Londres)', euro: [4, 2, 1] },
  Germany: { es: 'Alemania', l1: ['Bundesliga', 'Bundesliga'], l2: ['2. Bundesliga', '2. Bundesliga'], cup: ['DFB-Pokal', 'Pokal'], final: 'Olympiastadion (Berlín)', euro: [4, 2, 1] },
  Italy: { es: 'Italia', l1: ['Serie A', 'Serie A'], l2: ['Serie B', 'Serie B'], cup: ['Coppa Italia', 'Coppa'], final: 'Stadio Olimpico (Roma)', euro: [4, 2, 1] },
  France: { es: 'Francia', l1: ['Ligue 1', 'Ligue 1'], l2: ['Ligue 2', 'Ligue 2'], cup: ['Coupe de France', 'Coupe'], final: 'Stade de France (París)', euro: [3, 1, 1] },
  Portugal: { es: 'Portugal', l1: ['Liga Portugal', 'Liga'], l2: ['Liga Portugal 2', 'Liga 2'], cup: ['Taça de Portugal', 'Taça'], final: 'Estádio Nacional (Oeiras)', euro: [2, 1, 1] },
  Netherlands: { es: 'Países Bajos', l1: ['Eredivisie', 'Eredivisie'], cup: ['KNVB Beker', 'Beker'], euro: [2, 1, 1] },
  Belgium: { es: 'Bélgica', l1: ['Pro League', 'Pro League'], cup: ['Copa de Bélgica', 'Copa'], euro: [2, 1, 1] },
  Scotland: { es: 'Escocia', l1: ['Premiership', 'Premiership'], cup: ['Scottish Cup', 'Copa'], euro: [2, 1, 1] },
  Turkey: { es: 'Turquía', l1: ['Süper Lig', 'Süper Lig'], cup: ['Copa de Turquía', 'Copa'], euro: [2, 1, 1] },
  'Türkiye': { es: 'Turquía', l1: ['Süper Lig', 'Süper Lig'], cup: ['Copa de Turquía', 'Copa'], euro: [2, 1, 1] },
  'United States': { es: 'Estados Unidos', l1: ['MLS', 'MLS'], cup: ['US Open Cup', 'Open Cup'], euro: [0, 0, 0] },
  USA: { es: 'Estados Unidos', l1: ['MLS', 'MLS'], cup: ['US Open Cup', 'Open Cup'], euro: [0, 0, 0] },
  'Saudi Arabia': { es: 'Arabia Saudí', l1: ['Saudi Pro League', 'Pro League'], cup: ["King's Cup", 'Copa'], euro: [0, 0, 0] },
  Denmark: { es: 'Dinamarca', l1: ['Superliga', 'Superliga'], cup: ['Copa de Dinamarca', 'Copa'], euro: [1, 1, 1] },
  Norway: { es: 'Noruega', l1: ['Eliteserien', 'Eliteserien'], cup: ['Copa de Noruega', 'Copa'], euro: [1, 1, 1] },
  Sweden: { es: 'Suecia', l1: ['Allsvenskan', 'Allsvenskan'], cup: ['Copa de Suecia', 'Copa'], euro: [1, 1, 1] },
  Austria: { es: 'Austria', l1: ['Bundesliga austriaca', 'Bundesliga'], cup: ['Copa de Austria', 'Copa'], euro: [1, 1, 1] },
  Switzerland: { es: 'Suiza', l1: ['Super League', 'Super League'], cup: ['Copa de Suiza', 'Copa'], euro: [1, 1, 1] },
  Poland: { es: 'Polonia', l1: ['Ekstraklasa', 'Ekstraklasa'], cup: ['Copa de Polonia', 'Copa'], euro: [1, 1, 1] },
  'Republic of Ireland': { es: 'Irlanda', l1: ['Premier Division', 'Premier'], cup: ['FAI Cup', 'Copa'], euro: [1, 1, 1] },
  Ireland: { es: 'Irlanda', l1: ['Premier Division', 'Premier'], cup: ['FAI Cup', 'Copa'], euro: [1, 1, 1] },
  Argentina: { es: 'Argentina', l1: ['Liga Profesional', 'Liga'], cup: ['Copa Argentina', 'Copa'], euro: [0, 0, 0] },
  Brazil: { es: 'Brasil', l1: ['Brasileirão', 'Brasileirão'], cup: ['Copa do Brasil', 'Copa'], euro: [0, 0, 0] },
  Mexico: { es: 'México', l1: ['Liga MX', 'Liga MX'], cup: ['Copa MX', 'Copa'], euro: [0, 0, 0] },
  Japan: { es: 'Japón', l1: ['J1 League', 'J1'], cup: ["Copa del Emperador", 'Copa'], euro: [0, 0, 0] },
  'Korea Republic': { es: 'Corea del Sur', l1: ['K League 1', 'K League'], cup: ['Copa de Corea', 'Copa'], euro: [0, 0, 0] },
  Australia: { es: 'Australia', l1: ['A-League', 'A-League'], cup: ['Australia Cup', 'Copa'], euro: [0, 0, 0] },
  China: { es: 'China', l1: ['Super League china', 'Super League'], cup: ['Copa de China', 'Copa'], euro: [0, 0, 0] },
  'China PR': { es: 'China', l1: ['Super League china', 'Super League'], cup: ['Copa de China', 'Copa'], euro: [0, 0, 0] },
  Greece: { es: 'Grecia', l1: ['Super League griega', 'Super League'], cup: ['Copa de Grecia', 'Copa'], euro: [1, 1, 1] },
  Croatia: { es: 'Croacia', l1: ['HNL', 'HNL'], cup: ['Copa de Croacia', 'Copa'], euro: [1, 1, 1] },
  Czechia: { es: 'Chequia', l1: ['Chance Liga', 'Liga'], cup: ['Copa de Chequia', 'Copa'], euro: [1, 1, 1] },
  'Czech Republic': { es: 'Chequia', l1: ['Chance Liga', 'Liga'], cup: ['Copa de Chequia', 'Copa'], euro: [1, 1, 1] },
  Romania: { es: 'Rumanía', l1: ['SuperLiga', 'SuperLiga'], cup: ['Copa de Rumanía', 'Copa'], euro: [1, 1, 1] },
  India: { es: 'India', l1: ['Indian Super League', 'ISL'], cup: ['Super Cup', 'Copa'], euro: [0, 0, 0] },
};

/** «Spain Primera División (1)» → «Primera División». */
export function leagueBaseName(name: string, country: string): string {
  return name.replace(/\s*\(\d\)\s*$/, '').replace(new RegExp('^' + country.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+'), '').trim() || name;
}
/** Plazas europeas de un país: [Champions, Europa League, Conference]. */
export function euroSpots(country: string): [number, number, number] {
  return PRESETS[country]?.euro ?? [0, 0, 0];
}
/** La copa de un país: nombre y nombre corto. */
export const cupOf = (country: string): [string, string] => PRESETS[country]?.cup ?? [`Copa de ${countryEs(country)}`, 'Copa'];
export function countryEs(country: string): string {
  return PRESETS[country]?.es ?? country;
}

export function worldFor(country: string, l1Raw: string, l2Raw: string | null, n1: number, n2: number, hasPool: boolean): WorldCfg {
  const p = PRESETS[country];
  const l1 = p?.l1 ?? [leagueBaseName(l1Raw, country), leagueBaseName(l1Raw, country)];
  const l2 = l2Raw ? p?.l2 ?? [leagueBaseName(l2Raw, country), leagueBaseName(l2Raw, country)] : null;
  const rel1 = l2 ? (n1 >= 20 ? 3 : 2) : 0;
  const playoff = !!l2 && n2 >= 18;
  return {
    mode: 'real', country, countryEs: p?.es ?? country, l1: l1[0], l1Short: l1[1], l2: l2?.[0] ?? null, l2Short: l2?.[1] ?? null,
    cup: p?.cup[0] ?? `Copa de ${p?.es ?? country}`, cupShort: p?.cup[1] ?? 'Copa', cupFinal: p?.final ?? 'Estadio nacional',
    pool: hasPool ? (country === 'Spain' ? 'Primera Federación' : 'categorías inferiores') : null,
    rel1, up2Direct: playoff ? rel1 - 1 : rel1, playoff, rel2: l2 && hasPool ? (country === 'Spain' ? 4 : 3) : 0,
    extLimit: country === 'Spain' ? 3 : null, euro: p?.euro ?? [1, 1, 1],
  };
}

export function getWorld(db: Db): WorldCfg {
  const raw = getSetting(db, 'world');
  if (!raw) return SPAIN;
  try {
    return { ...SPAIN, ...(JSON.parse(raw) as Partial<WorldCfg>) };
  } catch {
    return SPAIN;
  }
}
export function setWorld(db: Db, w: WorldCfg) {
  setSetting(db, 'world', JSON.stringify(w));
}
export function compName(w: WorldCfg, comp: number, short = true): string {
  if (comp === 1) return short ? w.l1Short : w.l1;
  if (comp === 2) return (short ? w.l2Short : w.l2) ?? '';
  if (comp === 3) return short ? w.cupShort : w.cup;
  if (comp === 4) return w.third ? (short ? '1ª Fed. G1' : 'Primera Federación · Grupo 1') : w.pool ?? '';
  if (comp === 6) return short ? '1ª Fed. G2' : 'Primera Federación · Grupo 2';
  if (comp === 7) return 'Segunda Federación';
  return '';
}
