/**
 * Importación de plantillas reales desde un fichero (JSON del script de FIFA Index o un CSV/Excel exportado a CSV).
 * Los datos se quedan en tu dispositivo: el juego publicado no lleva jugadores reales.
 */
import { ATTR_KEYS, type AttrKey, type Attrs, type Foot, type Pos, ratingAt, toPos } from './attributes';
import { genPlayer, marketValue, marketWage } from './generate';
import { Rng } from './rng';
import { type Db, bumpRevision, transaction } from './schema';
import { assignShirts, insertPlayer, shortName, wageBudgetFor } from './world';

export const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/** Nombres de columnas/atributos aceptados (español de FIFA Index, inglés de EA/SoFIFA y Kaggle). */
const ATTR_ALIASES: Record<string, AttrKey> = {};
const add = (k: AttrKey, ...names: string[]) => {
  for (const n of [k, ...names]) ATTR_ALIASES[norm(n)] = k;
};
add('acceleration', 'aceleracion', 'acc');
add('sprint_speed', 'velocidad', 'sprint speed', 'velocidad sprint', 'velocidad punta', 'sprintspeed');
add('positioning', 'colocacion', 'posicionamiento', 'att position', 'attacking position', 'posicionamiento ofensivo');
add('finishing', 'definicion', 'finalizacion');
add('shot_power', 'potencia de tiro', 'potencia', 'shot power', 'shotpower');
add('long_shots', 'tiros lejanos', 'disparos lejanos', 'tiros largos', 'long shots', 'longshots');
add('volleys', 'voleas', 'volea');
add('penalties', 'penaltis', 'penales');
add('vision', 'vision de juego');
add('crossing', 'centros', 'centro');
add('fk_accuracy', 'precision de faltas', 'precision en faltas', 'faltas', 'free kick accuracy', 'fk accuracy', 'freekickaccuracy');
add('short_passing', 'pase corto', 'pases cortos', 'short pass', 'short passing', 'shortpassing');
add('long_passing', 'pase largo', 'pases largos', 'long pass', 'long passing', 'longpassing');
add('curve', 'efecto', 'curva');
add('agility', 'agilidad');
add('balance', 'equilibrio');
add('reactions', 'reacciones');
add('ball_control', 'control del balon', 'control de balon', 'ball control', 'ballcontrol');
add('dribbling', 'regate', 'regates', 'dribbling skill');
add('composure', 'compostura', 'serenidad');
add('interceptions', 'intercepciones', 'intercepcion');
add('heading', 'precision de cabeza', 'cabezazo', 'heading accuracy', 'headingaccuracy', 'precision cabeza', 'remate de cabeza');
add('def_awareness', 'conciencia defensiva', 'marcaje', 'def awareness', 'defensive awareness', 'marking', 'defensiveawareness', 'concentracion defensiva');
add('standing_tackle', 'entrada de pie', 'robo', 'standing tackle', 'standingtackle', 'entrada');
add('sliding_tackle', 'entrada en carrera', 'entrada agresiva', 'entrada deslizante', 'sliding tackle', 'slidingtackle', 'barrida');
add('jumping', 'salto');
add('stamina', 'resistencia', 'aguante');
add('strength', 'fuerza');
add('aggression', 'agresividad', 'agresion');
add('gk_diving', 'estirada', 'gk diving', 'diving', 'gkdiving', 'por estirada');
add('gk_handling', 'paradas', 'blocaje', 'gk handling', 'handling', 'gkhandling', 'por paradas');
add('gk_kicking', 'saque', 'saques', 'gk kicking', 'kicking', 'gkkicking', 'por saque');
add('gk_positioning', 'colocacion portero', 'colocacion por', 'gk positioning', 'gkpositioning', 'por colocacion');
add('gk_reflexes', 'reflejos', 'gk reflexes', 'reflexes', 'gkreflexes', 'por reflejos');

export interface ImportPlayer {
  name: string;
  short?: string;
  club: string;
  league?: string;
  nation?: string;
  positions: string[];
  ovr: number;
  pot?: number;
  age?: number;
  birth?: string;
  height?: number;
  weight?: number;
  foot?: string;
  weakFoot?: number;
  skillMoves?: number;
  value?: number;
  wage?: number;
  shirt?: number;
  contractEnd?: number;
  attrs: Partial<Record<AttrKey, number>>;
  card?: Partial<Record<'pac' | 'sho' | 'pas' | 'dri' | 'def' | 'phy', number>>;
  ext?: string;
}

const NATION_CODES: Record<string, string> = {
  espana: 'ES', spain: 'ES', argentina: 'AR', uruguay: 'UY', brasil: 'BR', brazil: 'BR', francia: 'FR', france: 'FR', portugal: 'PT',
  colombia: 'CO', marruecos: 'MA', morocco: 'MA', senegal: 'SN', nigeria: 'NG', ghana: 'GH', 'costa de marfil': 'CI', 'ivory coast': 'CI', "cote d ivoire": 'CI',
  'paises bajos': 'NL', holanda: 'NL', netherlands: 'NL', holland: 'NL', alemania: 'DE', germany: 'DE', italia: 'IT', italy: 'IT', inglaterra: 'GB', england: 'GB',
  escocia: 'XS', gales: 'XW', wales: 'XW', scotland: 'XS', belgica: 'BE', belgium: 'BE', croacia: 'HR', croatia: 'HR', serbia: 'RS', japon: 'JP', japan: 'JP',
  mexico: 'MX', venezuela: 'VE', mali: 'ML', camerun: 'CM', cameroon: 'CM', dinamarca: 'DK', denmark: 'DK', suecia: 'SE', sweden: 'SE', noruega: 'NO', norway: 'NO',
  austria: 'AT', suiza: 'CH', switzerland: 'CH', paraguay: 'PY', ecuador: 'EC', argelia: 'DZ', algeria: 'DZ', guinea: 'GN', 'corea del sur': 'KR', 'korea republic': 'KR',
  georgia: 'GE', chipre: 'CY', cyprus: 'CY', kazajistan: 'KZ', kazakhstan: 'KZ', azerbaijan: 'AZ', bosnia: 'BA', ireland: 'IE', ucrania: 'UA', ukraine: 'UA', polonia: 'PL', poland: 'PL', chequia: 'CZ', 'czech republic': 'CZ', czechia: 'CZ', grecia: 'GR', greece: 'GR', turquia: 'TR', turkiye: 'TR', turkey: 'TR',
  'estados unidos': 'US', 'united states': 'US', usa: 'US', canada: 'CA', chile: 'CL', peru: 'PE', bolivia: 'BO', 'republica dominicana': 'DO', 'guinea ecuatorial': 'GQ', 'equatorial guinea': 'GQ',
  'cabo verde': 'CV', 'cape verde': 'CV', gabon: 'GA', 'rd congo': 'CD', 'congo dr': 'CD', angola: 'AO', mozambique: 'MZ', tunez: 'TN', tunisia: 'TN', egipto: 'EG', egypt: 'EG',
  irlanda: 'IE', 'republic of ireland': 'IE', escandinavia: 'SE', eslovaquia: 'SK', slovakia: 'SK', eslovenia: 'SI', slovenia: 'SI', hungria: 'HU', hungary: 'HU', rumania: 'RO', romania: 'RO',
  bulgaria: 'BG', finlandia: 'FI', finland: 'FI', islandia: 'IS', iceland: 'IS', israel: 'IL', australia: 'AU', 'nueva zelanda': 'NZ', 'new zealand': 'NZ', honduras: 'HN', 'costa rica': 'CR',
  panama: 'PA', jamaica: 'JM', haiti: 'HT', kosovo: 'XK', albania: 'AL', montenegro: 'ME', 'bosnia y herzegovina': 'BA', 'bosnia and herzegovina': 'BA', 'macedonia del norte': 'MK', 'north macedonia': 'MK',
  luxemburgo: 'LU', luxembourg: 'LU', andorra: 'AD', armenia: 'AM', azerbaiyan: 'AZ', rusia: 'RU', russia: 'RU', 'burkina faso': 'BF', togo: 'TG', benin: 'BJ', gambia: 'GM', 'sierra leona': 'SL', 'sierra leone': 'SL',
  zambia: 'ZM', zimbabue: 'ZW', sudafrica: 'ZA', 'south africa': 'ZA', 'irlanda del norte': 'XN', 'northern ireland': 'XN', lituania: 'LT', letonia: 'LV', estonia: 'EE', cuba: 'CU', 'el salvador': 'SV', guatemala: 'GT',
  'guinea bissau': 'GW', 'central african republic': 'CF', mauritania: 'MR', comoros: 'KM', suriname: 'SR', indonesia: 'ID', niger: 'NE', kenya: 'KE', 'dominican republic': 'DO', philippines: 'PH', congo: 'CG', moldova: 'MD', 'china pr': 'CN', china: 'CN', 'trinidad and tobago': 'TT', 'united arab emirates': 'AE',
  madagascar: 'MG', tanzania: 'TZ', 'cape verde islands': 'CV', 'saudi arabia': 'SA', thailand: 'TH', burundi: 'BI', jordan: 'JO', iraq: 'IQ', qatar: 'QA', lithuania: 'LT', latvia: 'LV', uzbekistan: 'UZ', belarus: 'BY', 'faroe islands': 'FO', malta: 'MT', uganda: 'UG', namibia: 'NA', libya: 'LY', sudan: 'SD', rwanda: 'RW', curacao: 'CW', nicaragua: 'NI', syria: 'SY', palestine: 'PS', lebanon: 'LB', kuwait: 'KW', oman: 'OM', bahrain: 'BH', india: 'IN', malaysia: 'MY', vietnam: 'VN', iran: 'IR',
};
export function nationCode(s: string | undefined): string {
  if (!s) return 'ES';
  const t = s.trim();
  if (/^[A-Z]{2}$/.test(t)) return t;
  return NATION_CODES[norm(t)] ?? t.slice(0, 2).toUpperCase();
}

/** «€80.5M», «80,5 M€», «750K», «€1.2M» → euros. */
export function parseMoney(s: unknown): number | undefined {
  if (s === null || s === undefined || s === '') return undefined;
  if (typeof s === 'number') return s;
  const t = String(s).replace(/\s/g, '').replace('€', '').toUpperCase();
  const m = t.match(/^([0-9]+(?:[.,][0-9]+)?)(M|K|MIL)?/);
  if (!m) return undefined;
  let v = parseFloat(m[1]!.replace(',', '.'));
  if (m[2] === 'M') v *= 1e6;
  else if (m[2] === 'K' || m[2] === 'MIL') v *= 1e3;
  return Math.round(v);
}

/** Lee un CSV (separado por comas o punto y coma) con cabeceras. */
export function parseCsv(text: string): Record<string, string>[] {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim());
  if (!lines.length) return [];
  const sep = (lines[0]!.match(/;/g)?.length ?? 0) > (lines[0]!.match(/,/g)?.length ?? 0) ? ';' : ',';
  const split = (l: string) => {
    const out: string[] = [];
    let cur = '', q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i]!;
      if (ch === '"') {
        if (q && l[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = !q;
      } else if (ch === sep && !q) {
        out.push(cur);
        cur = '';
      } else cur += ch;
    }
    out.push(cur);
    return out.map((x) => x.trim());
  };
  const head = split(lines[0]!);
  return lines.slice(1).map((l) => {
    const v = split(l);
    return Object.fromEntries(head.map((h, i) => [h, v[i] ?? '']));
  });
}

const FIELD: Record<string, string> = {};
const f = (k: string, ...names: string[]) => {
  for (const n of [k, ...names]) FIELD[norm(n)] = k;
};
f('name', 'nombre', 'long name', 'full name', 'long_name', 'jugador', 'player');
f('short', 'short name', 'nombre corto', 'short_name', 'known as');
f('club', 'equipo', 'team', 'club name', 'club_name');
f('league', 'liga', 'league name', 'league_name');
f('nation', 'nacionalidad', 'nationality', 'nation', 'pais', 'nationality_name');
f('positions', 'posiciones', 'posicion', 'position', 'player positions', 'player_positions', 'pos');
f('ovr', 'media', 'overall', 'ovr', 'valoracion', 'general');
f('pot', 'potencial', 'potential');
f('age', 'edad');
f('birth', 'fecha de nacimiento', 'birth date', 'dob', 'nacimiento', 'birthdate');
f('height', 'altura', 'height cm', 'height_cm');
f('weight', 'peso', 'weight kg', 'weight_kg');
f('foot', 'pie', 'pie preferido', 'preferred foot', 'preferred_foot', 'pierna buena');
f('weakFoot', 'pierna mala', 'pie malo', 'weak foot', 'weak_foot');
f('skillMoves', 'filigranas', 'skill moves', 'skill_moves', 'regates de habilidad');
f('value', 'valor', 'value eur', 'value_eur', 'valor de mercado');
f('wage', 'sueldo', 'salario', 'wage eur', 'wage_eur');
f('shirt', 'dorsal', 'numero', 'club jersey number', 'club_jersey_number', 'kit number');
f('contractEnd', 'contrato', 'contrato hasta', 'contract valid until', 'club_contract_valid_until_year', 'contract');
f('pac', 'ritmo', 'pace', 'rit');
f('sho', 'tiro', 'shooting', 'tir');
f('pas', 'pase', 'passing');
f('dri', 'regate global', 'dribbling global', 'reg');
f('def', 'defensa', 'defending');
f('phy', 'fisico', 'physical', 'physic', 'fis');

export function rowsToPlayers(rows: Record<string, unknown>[]): ImportPlayer[] {
  const out: ImportPlayer[] = [];
  for (const r of rows) {
    const p: Record<string, unknown> = { attrs: {}, card: {} };
    for (const [k, v] of Object.entries(r)) {
      const nk = norm(k);
      const attr = ATTR_ALIASES[nk] ?? ATTR_ALIASES[nk.replace(/^(skill|attacking|movement|power|mentality|defending|goalkeeping) /, '')];
      const field = FIELD[nk];
      if (field && !['pac', 'sho', 'pas', 'dri', 'def', 'phy'].includes(field)) p[field] = v;
      else if (field) (p.card as Record<string, number>)[field] = Number(v);
      else if (attr) (p.attrs as Record<string, number>)[attr] = parseInt(String(v), 10);
    }
    if (r.attrs && typeof r.attrs === 'object') for (const [k, v] of Object.entries(r.attrs as Record<string, unknown>)) {
      const a = ATTR_ALIASES[norm(k)];
      if (a) (p.attrs as Record<string, number>)[a] = parseInt(String(v), 10);
    }
    if (!p.name || !p.club) continue;
    const posRaw = Array.isArray(p.positions) ? (p.positions as string[]) : String(p.positions ?? '').split(/[,/ ]+/);
    out.push({
      name: String(p.name).trim(),
      short: p.short ? String(p.short).trim() : undefined,
      club: String(p.club).trim(),
      league: p.league ? String(p.league) : undefined,
      nation: p.nation ? String(p.nation) : undefined,
      positions: posRaw.filter(Boolean),
      ovr: parseInt(String(p.ovr ?? '60'), 10),
      pot: p.pot ? parseInt(String(p.pot), 10) : undefined,
      age: p.age ? parseInt(String(p.age), 10) : undefined,
      birth: p.birth ? String(p.birth) : undefined,
      height: p.height ? parseInt(String(p.height), 10) : undefined,
      weight: p.weight ? parseInt(String(p.weight), 10) : undefined,
      foot: p.foot ? String(p.foot) : undefined,
      weakFoot: p.weakFoot ? parseInt(String(p.weakFoot), 10) : undefined,
      skillMoves: p.skillMoves ? parseInt(String(p.skillMoves), 10) : undefined,
      value: parseMoney(p.value),
      wage: parseMoney(p.wage),
      shirt: p.shirt ? parseInt(String(p.shirt), 10) : undefined,
      contractEnd: p.contractEnd ? parseInt(String(p.contractEnd).slice(-4), 10) : undefined,
      attrs: p.attrs as ImportPlayer['attrs'],
      card: p.card as ImportPlayer['card'],
      ext: r.id ? String(r.id) : undefined,
    });
  }
  return out;
}

export function parseImportFile(text: string): ImportPlayer[] {
  const t = text.trim();
  if (t.startsWith('{') || t.startsWith('[')) {
    const j = JSON.parse(t);
    const list = Array.isArray(j) ? j : j.players ?? [];
    return rowsToPlayers(list);
  }
  return rowsToPlayers(parseCsv(t));
}

export interface ImportSummary {
  players: number;
  matchedClubs: { id: number; name: string; n: number; level: number }[];
  unmatched: { club: string; n: number }[];
  estimatedAttrs: number;
}

export function matchClub(clubs: { id: number; aliases: string | null; name: string }[], raw: string): number | null {
  const n = norm(raw);
  const strip = (s: string) => norm(s).replace(/\b(fc|cf|cd|ud|sd|rc|rcd|real club|club|de|del|futbol|balompie|sad|s a d)\b/g, ' ').replace(/\s+/g, ' ').trim();
  const ns = strip(raw);
  for (const c of clubs) {
    const al: string[] = JSON.parse(c.aliases ?? '[]');
    if (al.some((a) => norm(a) === n)) return c.id;
  }
  for (const c of clubs) {
    const al: string[] = JSON.parse(c.aliases ?? '[]');
    if (al.some((a) => strip(a) === ns && ns.length > 2)) return c.id;
  }
  return null;
}

/** Completa los atributos que falten a partir de la media y la carta (si el fichero solo trae lo básico). */
function completeAttrs(p: ImportPlayer, pos: Pos, rng: Rng): { attrs: Attrs; estimated: boolean } {
  const have = Object.keys(p.attrs).filter((k) => Number.isFinite(p.attrs[k as AttrKey]!)).length;
  if (have >= 28 || (pos === 'GK' && have >= 6)) {
    const a = {} as Attrs;
    const base = genPlayer(rng, pos, p.ovr, p.age ?? 26, 2026, new Set()).attrs;
    for (const k of ATTR_KEYS) a[k] = Number.isFinite(p.attrs[k]!) ? p.attrs[k]! : base[k];
    return { attrs: a, estimated: false };
  }
  const g = genPlayer(rng, pos, p.ovr, p.age ?? 26, 2026, new Set());
  const c = p.card ?? {};
  const groups: Record<string, AttrKey[]> = {
    pac: ['acceleration', 'sprint_speed'],
    sho: ['finishing', 'shot_power', 'long_shots', 'volleys', 'penalties', 'positioning'],
    pas: ['short_passing', 'long_passing', 'vision', 'crossing', 'curve', 'fk_accuracy'],
    dri: ['dribbling', 'ball_control', 'agility', 'balance', 'composure', 'reactions'],
    def: ['def_awareness', 'standing_tackle', 'sliding_tackle', 'interceptions', 'heading'],
    phy: ['strength', 'stamina', 'aggression', 'jumping'],
  };
  for (const [gname, keys] of Object.entries(groups)) {
    const target = (c as Record<string, number>)[gname];
    if (!target) continue;
    const cur = keys.reduce((s, k) => s + g.attrs[k], 0) / keys.length;
    for (const k of keys) g.attrs[k] = Math.max(15, Math.min(99, Math.round(g.attrs[k] + (target - cur))));
  }
  for (const k of ATTR_KEYS) if (Number.isFinite(p.attrs[k]!)) g.attrs[k] = p.attrs[k]!;
  return { attrs: g.attrs, estimated: true };
}

/**
 * Sustituye las plantillas de los clubes que aparecen en el fichero por las reales.
 * Los clubes que no aparecen conservan su plantilla inventada.
 */
export function importPlayers(db: Db, list: ImportPlayer[], dryRun = false): ImportSummary {
  const u = db.rows<{ season: number; seed: number }>('SELECT season, seed FROM universe LIMIT 1')[0]!;
  const clubs = db.rows<{ id: number; aliases: string | null; name: string; level: number; comp_id: number }>('SELECT id, aliases, name, level, comp_id FROM club');
  const byClub = new Map<number, ImportPlayer[]>();
  const unmatched = new Map<string, number>();
  for (const p of list) {
    const id = matchClub(clubs, p.club);
    if (id === null) unmatched.set(p.club, (unmatched.get(p.club) ?? 0) + 1);
    else byClub.set(id, [...(byClub.get(id) ?? []), p]);
  }
  const rng = new Rng(u.seed ^ 0x5eed);
  let estimated = 0;
  const matched: ImportSummary['matchedClubs'] = [];
  const run = () => {
    for (const [clubId, ps] of byClub) {
      const c = clubs.find((x) => x.id === clubId)!;
      const top = [...ps].sort((a, b) => b.ovr - a.ovr).slice(0, 14);
      const level = Math.round(top.reduce((s, p) => s + p.ovr, 0) / Math.max(1, top.length));
      matched.push({ id: clubId, name: c.name, n: ps.length, level });
      if (dryRun) {
        for (const p of ps) if (Object.keys(p.attrs).length < 28) estimated++;
        continue;
      }
      // fuera la plantilla inventada (y los reales que ya estuvieran, para poder reimportar)
      db.exec("UPDATE player SET club_id = NULL, retired = 1 WHERE club_id = ?", [clubId]);
      for (const p of ps) {
        const positions = p.positions.map((x) => toPos(x)).filter((x): x is Pos => !!x);
        if (!positions.length) positions.push('CM');
        const pos = positions[0]!;
        const { attrs, estimated: est } = completeAttrs(p, pos, rng);
        if (est) estimated++;
        const age = p.age ?? (p.birth ? u.season - parseInt(p.birth.slice(-4), 10) : 26);
        const foot: Foot = p.foot && /^(i|l)/i.test(norm(p.foot)) ? 'I' : 'D';
        const ovr = Number.isFinite(p.ovr) ? p.ovr : Math.round(ratingAt(attrs, pos));
        const pot = p.pot && p.pot >= ovr ? p.pot : ovr + (age <= 21 ? 6 : age <= 24 ? 3 : 0);
        const g = {
          name: p.name, short: p.short && p.short.length <= 22 ? p.short : shortName(p.name), nationality: nationCode(p.nation), birth_year: u.season - age,
          height: p.height ?? 180, weight: p.weight ?? 75, foot, weak_foot: p.weakFoot ?? 3, skill_moves: p.skillMoves ?? 2, positions, ovr, pot, attrs,
          face: Math.floor(rng.next() * 1e9), value: p.value ?? marketValue(ovr, pot, age, pos), wage: p.wage ? (p.wage < 1e6 && p.wage > 0 ? p.wage * 52 : p.wage) : marketWage(ovr, age, level),
          origin: 'real', source: est ? 'FIFA Index (atributos estimados)' : 'FIFA Index', ext_id: p.ext,
        };
        const years = p.contractEnd && p.contractEnd > u.season ? p.contractEnd - u.season - 1 : rng.int(1, 4);
        insertPlayer(db, g, clubId, u.season, level, p.shirt ?? null, Math.max(0, years));
      }
      db.exec('UPDATE club SET level = ?, wage_budget = MAX(wage_budget, ?), tactic = CASE WHEN id = (SELECT user_club_id FROM universe) THEN NULL ELSE NULL END WHERE id = ?', [level, Math.round(wageBudgetFor(level, c.comp_id === 1 ? 1 : 2)), clubId]);
      assignShirts(db, clubId);
    }
    if (!dryRun) {
      db.exec("UPDATE universe SET real_data = ?", [JSON.stringify({ at: new Date().toISOString(), players: list.length, clubs: byClub.size })]);
      bumpRevision(db);
    }
  };
  if (dryRun) run();
  else transaction(db, run);
  return { players: list.length, matchedClubs: matched.sort((a, b) => b.level - a.level), unmatched: [...unmatched.entries()].map(([club, n]) => ({ club, n })).sort((a, b) => b.n - a.n), estimatedAttrs: estimated };
}
