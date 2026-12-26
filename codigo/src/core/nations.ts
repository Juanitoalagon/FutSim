/**
 * Selecciones: Liga de Naciones, clasificaciones, Eurocopa, Copa América, Mundial, Copa África, Copa Asia, Copa Oro y amistosos.
 * Se juegan en los parones (y los torneos, en junio) en modo rápido: cada país convoca a sus mejores jugadores, que suman
 * partidos, goles y asistencias con su selección y vuelven más cansados al club.
 */
import { BREAKS } from './calendar';
import { COUNTRY_ES } from './names';
import { addNews } from './news';
import { Rng, mixSeed } from './rng';
import { type Db, getSetting, setSetting } from './schema';

type Conf = 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC';
export interface Nation { code: string; name: string; conf: Conf; base: number }
const RAW: Record<Conf, string> = {
  UEFA: 'ES 87,FR 86.4,GB 85.8,PT 85,BE 82.6,NL 83.5,DE 83.6,CH 79.5,IT 82.3,HR 80.4,NO 80.6,DK 79.6,AT 78.6,TR 79.2,SE 77.6,UA 77,HU 76.4,PL 76.6,GR 76.6,XW 75.4,XS 75.8,RS 77,SK 74.6,SI 74.6,CZ 75.8,RO 74.8,IE 74.2,GE 74.8,AL 73.6,BA 73.6,FI 72,XN 71.8,IS 72.4,IL 71.8,MK 71.8,ME 71.4,XK 72,BG 70.4,AM 69.4,LU 69.6,BY 69,KZ 68.6,AZ 67.8,EE 67.2,CY 67,LV 65.8,LT 65.6,FO 65.4,MD 65,MT 63,AD 60.5,GI 57.5,LI 57,SM 53',
  CONMEBOL: 'AR 86.6,BR 85,UY 80.8,CO 82,EC 79.8,PY 77.8,VE 74.6,CL 75.4,PE 74.4,BO 71.8',
  CONCACAF: 'MX 79.4,US 79,CA 78.6,PA 75,CR 73.6,JM 73,HN 71.6,HT 71.4,CW 71,GT 70.2,SV 69,TT 68.8,DO 68.2,SR 68.6,NI 67,CU 65.6',
  CAF: 'MA 83,SN 80.8,EG 78,NG 78.4,CI 78.6,DZ 77.4,CM 76.4,ML 75.6,ZA 74.8,CD 75.8,TN 75.2,GH 75.4,BF 74.2,CV 73,GN 73.2,GA 73.4,AO 72.4,ZM 71.6,UG 71,BJ 71.4,GQ 71.6,MZ 70.4,MG 69.8,TG 69.4,GM 70,SL 69,MR 69.2,KE 69,TZ 68.8,NA 68.6,SD 68.4,LY 68.4,ZW 69,GW 69.4,KM 68.4,RW 67',
  AFC: 'JP 80.8,KR 78.4,IR 78,AU 77.8,SA 74.6,QA 74.4,UZ 75.2,IQ 74,JO 73.8,AE 73.6,OM 71.8,BH 71.2,CN 70.4,PS 69.8,SY 69.8,TH 69.6,VN 69,KG 69,TJ 68.6,LB 68,KW 67.6,IN 67.2,ID 69.2,MY 67.8,KP 69,TM 66.4,HK 65.8,PH 66,YE 64.6,BD 63,SG 65,AF 63.6',
  OFC: 'NZ 71.6',
};
const ES_NAMES: Record<string, string> = {
  XS: 'Escocia', XW: 'Gales', XN: 'Irlanda del Norte', BY: 'Bielorrusia', SM: 'San Marino', FO: 'Islas Feroe', MD: 'Moldavia', GI: 'Gibraltar', MT: 'Malta', LI: 'Liechtenstein', CW: 'Curazao', TT: 'Trinidad y Tobago', SR: 'Surinam', NI: 'Nicaragua',
  UG: 'Uganda', MG: 'Madagascar', MR: 'Mauritania', KE: 'Kenia', TZ: 'Tanzania', NA: 'Namibia', SD: 'Sudán', LY: 'Libia', GW: 'Guinea-Bisáu', KM: 'Comoras', RW: 'Ruanda', QA: 'Catar', UZ: 'Uzbekistán', JO: 'Jordania', AE: 'Emiratos Árabes', OM: 'Omán', BH: 'Baréin',
  CN: 'China', PS: 'Palestina', SY: 'Siria', TH: 'Tailandia', VN: 'Vietnam', KG: 'Kirguistán', TJ: 'Tayikistán', LB: 'Líbano', KW: 'Kuwait', IN: 'India', ID: 'Indonesia', MY: 'Malasia', KP: 'Corea del Norte', TM: 'Turkmenistán', HK: 'Hong Kong', PH: 'Filipinas', YE: 'Yemen', BD: 'Bangladés', SG: 'Singapur', AF: 'Afganistán', NE: 'Níger', CF: 'República Centroafricana', CG: 'Congo', BI: 'Burundi',
};
for (const [k, v] of Object.entries(ES_NAMES)) COUNTRY_ES[k] ??= v;
export const NATIONS = new Map<string, Nation>(Object.entries(RAW).flatMap(([conf, t]) => t.split(',').map((x) => { const [code, b] = x.split(' ') as [string, string]; return [code, { code, conf: conf as Conf, base: Number(b), name: COUNTRY_ES[code] ?? code }] as [string, Nation]; })));
export const nationName = (c: string) => NATIONS.get(c)?.name ?? COUNTRY_ES[c] ?? c;
const byBase = (conf: Conf) => [...NATIONS.values()].filter((n) => n.conf === conf).sort((a, b) => b.base - a.base).map((n) => n.code);

/* ---------------- competiciones ---------------- */
export const NCOMP: Record<string, { name: string; short: string; kind: 'liga' | 'clasif' | 'torneo' | 'amistoso' }> = {
  NL: { name: 'Liga de Naciones', short: 'L. Naciones', kind: 'liga' },
  EQ: { name: 'Clasificación para la Eurocopa', short: 'Clasif. Eurocopa', kind: 'clasif' },
  EU: { name: 'Eurocopa', short: 'Eurocopa', kind: 'torneo' },
  CA: { name: 'Copa América', short: 'C. América', kind: 'torneo' },
  WQ: { name: 'Clasificación para el Mundial', short: 'Clasif. Mundial', kind: 'clasif' },
  WC: { name: 'Mundial', short: 'Mundial', kind: 'torneo' },
  AQ: { name: 'Clasificación para la Copa África', short: 'Clasif. C. África', kind: 'clasif' },
  AN: { name: 'Copa África', short: 'C. África', kind: 'torneo' },
  AC: { name: 'Copa Asia', short: 'C. Asia', kind: 'torneo' },
  GC: { name: 'Copa Oro', short: 'C. Oro', kind: 'torneo' },
  AM: { name: 'Amistoso', short: 'Amistosos', kind: 'amistoso' },
};
export const WIN_DAYS = [54, 57, 61, 64, 103, 106, 236, 239];
const JUNE = [312, 316];
/** Torneos: tres jornadas de grupos y las eliminatorias (dieciseisavos solo en el Mundial). */
const CUP = { group: [311, 314, 317], r32: 320, r16: 323, qf: 326, sf: 329, f: 333 };
const NL_FINAL = [313, 317];
const HOSTS: Record<number, string[]> = { 2030: ['ES', 'PT', 'MA', 'AR', 'UY', 'PY'], 2034: ['SA'], 2038: [] };
/** Grupos reales de la Liga de Naciones 2026-27. */
const NL_2026 = [['FR IT BE TR', 'DE NL RS GR', 'ES HR GB CZ', 'PT DK NO XW'], ['XS CH SI MK', 'HU UA GE XN', 'IL AT IE XK', 'PL BA RO SE'], ['AL FI BY SM', 'ME AM CY LV', 'KZ SK FO MD', 'IS BG EE LU'], ['GI MT AD', 'LT AZ LI']].map((l) => l.map((g) => g.split(' ')));

export interface NFix { id: number; season: number; comp: string; round: number; grp: string | null; label: string | null; day: number; h: string; a: string; hg: number | null; ag: number | null; hp: number | null; ap: number | null; played: number; neutral: number; seed: number; goals: string | null }
const put = (db: Db, S: number, comp: string, round: number, day: number, h: string, a: string, rng: Rng, o: { grp?: string; label?: string; neutral?: boolean } = {}) =>
  db.exec('INSERT INTO nfix (season, comp, round, grp, label, day, h, a, neutral, seed) VALUES (?,?,?,?,?,?,?,?,?,?)', [S, comp, round, o.grp ?? null, o.label ?? null, day, h, a, o.neutral ? 1 : 0, Math.floor(rng.next() * 2 ** 31)]);

/** Jornadas de un grupo de 3 o 4 (ida y vuelta, o solo ida). */
function groupRounds(t: string[], double: boolean): [string, string][][] {
  const [a, b, c, d] = t as [string, string, string, string | undefined];
  const one: [string, string][][] = d ? [[[a, d], [b, c]], [[d, c], [a, b]], [[b, d], [c, a]]] : [[[a, b]], [[b, c]], [[c, a]]];
  return double ? [...one, ...[one[1]!, one[0]!, one[2]!].map((r) => r.map(([x, y]) => [y, x] as [string, string]))] : one;
}
/** Reparte por bombos: cada grupo lleva uno de cada nivel. */
function draw(list: string[], groups: number, rng: Rng): string[][] {
  const g: string[][] = Array.from({ length: groups }, () => []);
  for (let i = 0; i < list.length; i += groups) rng.shuffle(list.slice(i, i + groups)).forEach((c, k) => g[k]!.push(c));
  return g;
}
const letter = (i: number) => String.fromCharCode(65 + i);
function quali(db: Db, S: number, comp: string, list: string[], tag: string, rng: Rng) {
  const n = Math.floor(list.length / 4);
  draw(list.slice(0, n * 4), n, rng).forEach((g, i) => groupRounds(g, true).forEach((r, k) => r.forEach(([h, a]) => put(db, S, comp, k + 1, WIN_DAYS[k]!, h, a, rng, { grp: `${tag}${letter(i)}` }))));
}
function tournament(db: Db, S: number, comp: string, teams: string[], rng: Rng) {
  const n = teams.length / 4;
  draw([...teams].sort((a, b) => NATIONS.get(b)!.base - NATIONS.get(a)!.base), n, rng).forEach((g, i) => groupRounds(g, false).forEach((r, k) => r.forEach(([h, a]) => put(db, S, comp, k + 1, CUP.group[k]!, h, a, rng, { grp: letter(i), neutral: true }))));
}
/** Amistosos para quien no tiene competición: rivales de nivel parecido. */
function friendlies(db: Db, S: number, list: string[], days: number[], rng: Rng) {
  const l = [...list].sort((a, b) => NATIONS.get(b)!.base - NATIONS.get(a)!.base);
  days.forEach((d, k) => {
    const t = l.map((c, i) => ({ c, v: i + rng.next() * 9 })).sort((a, b) => a.v - b.v).map((x) => x.c);
    for (let i = 0; i + 1 < t.length; i += 2) put(db, S, 'AM', k + 1, d, t[i]!, t[i + 1]!, rng);
  });
}
const tiers = (db: Db): string[][] => { const s = getSetting(db, 'nl_tiers'); return s ? JSON.parse(s) as string[][] : NL_2026.map((l) => l.flat()); };

/** Calendario de selecciones de una temporada (S: el año en el que empieza). `day`: si ya va empezada, lo anterior se juega de golpe. */
export function buildNations(db: Db, S: number, seed: number, day = 0) {
  if (db.rows('SELECT 1 FROM nfix WHERE season = ? LIMIT 1', [S]).length) return;
  const rng = new Rng(mixSeed(seed, S * 77 + 5));
  const A = byBase('CONMEBOL'), N = byBase('CONCACAF'), F = byBase('CAF'), Q = byBase('AFC'), O = byBase('OFC');
  const c = ((S % 4) + 4) % 4;
  if (c === 2 || c === 0) {
    const nl = c === 2 && !getSetting(db, 'nl_tiers') ? NL_2026 : tiers(db).map((l) => draw(l, l.length < 12 ? Math.floor(l.length / 3) : 4, rng));
    nl.forEach((l, i) => l.forEach((g, k) => groupRounds(g, true).forEach((r, j) => r.forEach(([h, a]) => put(db, S, 'NL', j + 1, WIN_DAYS[j]!, h, a, rng, { grp: `${letter(i)}${nl[i]!.length > 1 ? k + 1 : ''}` })))));
  }
  if (c === 2) { // 2026-27: Copa África, Copa Asia y Copa Oro en junio
    quali(db, S, 'AQ', F, '', rng);
    friendlies(db, S, [...A, ...N, ...Q, ...O], WIN_DAYS, rng);
    tournament(db, S, 'AC', Q.slice(0, 24), rng);
    tournament(db, S, 'GC', N.slice(0, 16), rng);
    friendlies(db, S, [...F, ...byBase('UEFA')], WIN_DAYS.slice(6), rng);
  } else if (c === 3) { // Eurocopa y Copa América
    quali(db, S, 'EQ', byBase('UEFA').slice(0, 48), '', rng);
    friendlies(db, S, [...A, ...N, ...F, ...Q, ...O], WIN_DAYS, rng);
    tournament(db, S, 'CA', [...A, ...N.slice(0, 6)], rng);
  } else if (c === 0) { // Liga de Naciones y arranca Sudamérica hacia el Mundial
    southAmerica(db, S, A, rng, 0);
    friendlies(db, S, [...N, ...F, ...Q, ...O], [...WIN_DAYS, ...JUNE], rng);
  } else { // clasificación y Mundial
    const host = HOSTS[S + 1] ?? [], ok = (l: string[]) => l.filter((x) => !host.includes(x));
    quali(db, S, 'WQ', ok(byBase('UEFA')).slice(0, 48), 'Europa ', rng);
    quali(db, S, 'WQ', ok(F), 'África ', rng);
    quali(db, S, 'WQ', ok(Q), 'Asia ', rng);
    quali(db, S, 'WQ', ok(N), 'Norteamérica ', rng);
    southAmerica(db, S, A, rng, 1);
    friendlies(db, S, [...host.filter((x) => !A.includes(x)), ...O], WIN_DAYS.slice(0, 6), rng);
  }
  for (let d = 0; d <= day; d++) nationsDay(db, S, d, seed, true);
}
/** Sudamérica: todos contra todos, 18 jornadas en dos temporadas. */
function southAmerica(db: Db, S: number, list: string[], rng: Rng, part: number) {
  const t = new Rng(mixSeed((S - part) * 13, 5)).shuffle([...list]), n = t.length, rounds: [string, string][][] = [];
  const arr = [...t];
  for (let r = 0; r < n - 1; r++) {
    rounds.push(arr.slice(0, n / 2).map((x, i) => (r % 2 ? [x, arr[n - 1 - i]!] : [arr[n - 1 - i]!, x]) as [string, string]));
    arr.splice(1, 0, arr.pop()!);
  }
  const all = [...rounds, ...rounds.map((r) => r.map(([h, a]) => [a, h] as [string, string]))];
  const days = part ? WIN_DAYS : [...WIN_DAYS, ...JUNE], from = part ? 10 : 0;
  days.forEach((d, i) => all[from + i]?.forEach(([h, a]) => put(db, S, 'WQ', from + i + 1, d, h, a, rng, { grp: 'Sudamérica' })));
}

/* ---------------- clasificaciones ---------------- */
export interface NRow { code: string; pj: number; pg: number; pe: number; pp: number; gf: number; gc: number; pts: number }
export function nTable(db: Db, S: number, comp: string, grp: string): NRow[] {
  // Sudamérica se arrastra de la temporada anterior
  const ss = comp === 'WQ' && grp === 'Sudamérica' && ((S % 4) + 4) % 4 === 1 ? [S - 1, S] : [S];
  const fx = db.rows<NFix>(`SELECT * FROM nfix WHERE season IN (${ss.join(',')}) AND comp = ? AND grp = ? ORDER BY day, id`, [comp, grp]);
  const m = new Map<string, NRow>();
  const g = (c: string) => m.get(c) ?? m.set(c, { code: c, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }).get(c)!;
  for (const f of fx) {
    const h = g(f.h), a = g(f.a);
    if (!f.played) continue;
    h.pj++; a.pj++; h.gf += f.hg!; h.gc += f.ag!; a.gf += f.ag!; a.gc += f.hg!;
    if (f.hg! > f.ag!) { h.pg++; h.pts += 3; a.pp++; } else if (f.hg! < f.ag!) { a.pg++; a.pts += 3; h.pp++; } else { h.pe++; a.pe++; h.pts++; a.pts++; }
  }
  return [...m.values()].sort(cmp);
}
const cmp = (x: NRow, y: NRow) => y.pts - x.pts || y.gf - y.gc - (x.gf - x.gc) || y.gf - x.gf || NATIONS.get(y.code)!.base - NATIONS.get(x.code)!.base;
/** Para comparar grupos de distinto tamaño. */
const cmpAvg = (x: NRow, y: NRow) => y.pts / Math.max(1, y.pj) - x.pts / Math.max(1, x.pj) || cmp(x, y);
const groupsOf = (db: Db, S: number, comp: string, like = '%') => db.rows<{ grp: string }>('SELECT DISTINCT grp FROM nfix WHERE season = ? AND comp = ? AND grp LIKE ? ORDER BY grp', [S, comp, like]).map((r) => r.grp);

/* ---------------- los jugadores ---------------- */
interface NP { id: number; nationality: string; pos: string; ovr: number; form: number; club_id: number | null; short: string; age: number }
const LINE: Record<string, number> = { GK: 0, CB: 1, LB: 1, RB: 1, LWB: 1, RWB: 1, CDM: 2, CM: 2, CAM: 2, LM: 2, RM: 2, LW: 3, RW: 3, ST: 3, CF: 3 };
const QUOTA = [3, 8, 7, 5];
/** Los 23 de cada país, por media y forma. */
export function callUps(db: Db, S: number, codes?: string[], skipClub?: number | null): Map<string, NP[]> {
  const rows = db.rows<NP>(`SELECT id, nationality, substr(positions, 1, instr(positions || ',', ',') - 1) AS pos, ovr, form, club_id, short, ? - birth_year AS age FROM player WHERE retired = 0 AND injury_days < 4 ${codes ? `AND nationality IN (${codes.map((c) => `'${c}'`).join(',')})` : ''} ORDER BY ovr + form * 1.6 DESC, id`, [S]);
  const out = new Map<string, NP[]>(), cnt = new Map<string, number[]>();
  for (const p of rows) {
    if (skipClub && p.club_id === skipClub) continue;
    const n = NATIONS.get(p.nationality);
    if (!n || p.ovr < Math.min(76, n.base - 15)) continue;
    const c = cnt.get(p.nationality) ?? cnt.set(p.nationality, [0, 0, 0, 0]).get(p.nationality)!, l = LINE[p.pos] ?? 2;
    if (c[l]! >= QUOTA[l]!) continue;
    c[l]!++;
    (out.get(p.nationality) ?? out.set(p.nationality, []).get(p.nationality)!).push(p);
  }
  return out;
}
/** Nivel de una selección: lo que valen de verdad sus mejores jugadores de la partida, junto a su nivel de siempre. */
export function nationLevel(code: string, squad: NP[] | undefined): number {
  const b = NATIONS.get(code)!.base, top = (squad ?? []).slice(0, 14);
  if (!top.length) return b;
  const w = 0.55 * Math.min(1, top.length / 14);
  return b * (1 - w) + (top.reduce((t, p) => t + p.ovr, 0) / top.length + 0.8) * w;
}
const XI = [1, 4, 3, 3], SCORE = [0, 0.35, 1, 2.6], ASSIST = [0.03, 0.7, 1.5, 1.3];

function poisson(rng: Rng, l: number) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rng.next(); } while (p > L && k < 11); return k - 1; }
const win = (f: Pick<NFix, 'h' | 'a' | 'hg' | 'ag' | 'hp' | 'ap'>) => (f.hg! !== f.ag! ? (f.hg! > f.ag! ? f.h : f.a) : (f.hp ?? 0) >= (f.ap ?? 0) ? f.h : f.a);

/** Juega los partidos de selecciones de un día. `past`: los de antes de tener selecciones en la partida (no cansan a nadie ni salen en la bandeja). */
export function nationsDay(db: Db, S: number, day: number, seed: number, past = false) {
  const me = db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m ?? null;
  if (!past) breakNews(db, S, day, me);
  const fx = db.rows<NFix>('SELECT * FROM nfix WHERE season = ? AND day = ? AND played = 0 ORDER BY id', [S, day]);
  if (fx.length) {
    // en junio, quien aún se juega algo con su club no va
    const busy = day > 300 && me ? db.rows('SELECT 1 FROM fixture WHERE season = ? AND played = 0 AND (home_id = ? OR away_id = ?) LIMIT 1', [S, me, me]).length > 0 : false;
    const call = callUps(db, S, [...new Set(fx.flatMap((f) => [f.h, f.a]))], busy ? me : null);
    const lv = new Map<string, number>();
    const L = (c: string) => lv.get(c) ?? lv.set(c, nationLevel(c, call.get(c))).get(c)!;
    const mine: string[] = [];
    for (const f of fx) playOne(db, f, call, L, me, mine, past);
    if (mine.length && !past) addNews(db, 'seleccion', mine.length === 1 ? mine[0]!.split('|')[0]! : 'Tus internacionales marcan', mine.map((x) => x.split('|').join(': ')).join('. '));
  }
  progress(db, S, day, seed, me, past);
}

function playOne(db: Db, f: NFix, call: Map<string, NP[]>, L: (c: string) => number, me: number | null, mine: string[], past: boolean) {
  const rng = new Rng(f.seed), d = Math.max(-17, Math.min(17, L(f.h) - L(f.a))) * 0.075 * 0.95, home = f.neutral ? 0.03 : 0.12, tame = f.comp === 'AM' ? 0.8 : 1;
  const g = [poisson(rng, 1.28 * Math.exp(d * tame + home)), poisson(rng, 1.28 * Math.exp(-d * tame - home))] as [number, number];
  let hp: number | null = null, ap: number | null = null;
  const leg = f.label?.endsWith('vuelta') ? db.rows<NFix>('SELECT * FROM nfix WHERE season = ? AND comp = ? AND round = ? AND h = ? AND a = ?', [f.season, f.comp, f.round - 1, f.a, f.h])[0] : null;
  if (f.label && !f.label.endsWith('ida') && g[0] + (leg?.ag ?? 0) === g[1] + (leg?.hg ?? 0)) {
    // prórroga y penaltis
    if (rng.chance(0.45)) g[rng.chance(0.5 + d * 0.25) ? 0 : 1]!++;
    else [hp, ap] = rng.chance(0.5) ? [4, 3] : [3, 4];
  }
  const goals: [string, number | null, string, number | null, string][] = [];
  for (const side of [0, 1] as const) {
    const code = side ? f.a : f.h, squad = call.get(code) ?? [], r2 = new Rng(f.seed ^ (side ? 0x5a5a : 0xa5a5));
    // once con algo de rotación, y cambios
    const xi: NP[] = [], bench: NP[] = [];
    for (let l = 0; l < 4; l++) {
      const pool = squad.filter((p) => (LINE[p.pos] ?? 2) === l).map((p, i) => ({ p, v: p.ovr + p.form - i * 0.2 + r2.next() * (l ? (f.comp === 'AM' ? 6 : 3) : 2) })).sort((a, b) => b.v - a.v).map((x) => x.p);
      xi.push(...pool.slice(0, XI[l])); bench.push(...pool.slice(XI[l]!));
    }
    const subs = bench.filter((p) => p.pos !== 'GK').slice(0, 9).filter(() => r2.chance(0.5)).slice(0, 5), on = [...xi, ...subs];
    const st = new Map<number, [number, number]>();
    for (let k = 0; k < g[side]; k++) {
      // los goles de los que no están en la partida (países con pocos jugadores) quedan sin nombre
      const some = (w: number[], not?: number) => {
        const c = on.filter((p) => p.id !== not).map((p) => ({ p, w: w[LINE[p.pos] ?? 2]! * Math.exp((p.ovr - 75) * 0.05) * (xi.includes(p) ? 1 : 0.4) }));
        let x = r2.next() * (c.reduce((t, y) => t + y.w, 0) + Math.max(0, 11 - xi.length) * 1.1);
        for (const y of c) if ((x -= y.w) < 0) return y.p;
        return null;
      };
      const s = some(SCORE), as = r2.chance(0.72) ? some(ASSIST, s?.id) : null;
      if (s) (st.get(s.id) ?? st.set(s.id, [0, 0]).get(s.id)!)[0]++;
      if (as) (st.get(as.id) ?? st.set(as.id, [0, 0]).get(as.id)!)[1]++;
      goals.push([code, s?.id ?? null, s?.short ?? '', r2.int(2, 92), as?.short ?? '']);
    }
    for (const p of on) {
      const [gl, a] = st.get(p.id) ?? [0, 0], full = xi.includes(p), cs = p.pos === 'GK' && !g[1 - side] ? 1 : 0;
      db.exec('INSERT INTO nstat (player_id, season, comp, nat, gp, goals, assists, cs) VALUES (?,?,?,?,1,?,?,?) ON CONFLICT(player_id, season, comp) DO UPDATE SET gp = gp + 1, goals = goals + excluded.goals, assists = assists + excluded.assists, cs = cs + excluded.cs', [p.id, f.season, f.comp, code, gl, a, cs]);
      if (past) continue;
      const hurt = r2.chance(full ? 0.009 : 0.003) ? r2.pick([5, 8, 12, 18, 25, 40]) : 0;
      db.exec('UPDATE player SET condition = MAX(45, condition - ?), load = MIN(100, load + ?), morale = MIN(100, morale + ?), injury_days = MAX(injury_days, ?), injury = CASE WHEN ? > 0 THEN ? ELSE injury END WHERE id = ?', [full ? 17 : 6, full ? 9 : 3, 0.8 + gl, hurt, hurt, 'Lesión con su selección', p.id]);
      if (me && p.club_id === me) {
        if (gl) mine.push(`${p.short} marca ${gl > 1 ? `${gl} goles` : ''} con ${nationName(code)}`.replace('  ', ' ') + `|${nationName(f.h)} ${g[0]}-${g[1]} ${nationName(f.a)}`);
        if (hurt) addNews(db, 'lesion', `${p.short} vuelve lesionado de su selección`, `Estará de baja unos ${hurt} días.`);
      }
    }
  }
  goals.sort((x, y) => x[3]! - y[3]!);
  db.exec('UPDATE nfix SET hg = ?, ag = ?, hp = ?, ap = ?, played = 1, goals = ? WHERE id = ?', [g[0], g[1], hp, ap, goals.length ? JSON.stringify(goals) : null, f.id]);
}

/** Al empezar un parón o un torneo: quién de los tuyos se va. */
function breakNews(db: Db, S: number, day: number, me: number | null) {
  if (!me) return;
  const w = BREAKS.find(([a]) => a === day), june = day === 309;
  if (!w && !june) return;
  const to = w ? w[1] : 335;
  const nats = db.rows<{ h: string; a: string }>('SELECT h, a FROM nfix WHERE season = ? AND day BETWEEN ? AND ?', [S, day, to]).flatMap((r) => [r.h, r.a]);
  if (!nats.length) return;
  const mine = [...callUps(db, S, [...new Set(nats)]).entries()].flatMap(([c, l]) => l.filter((p) => p.club_id === me).map((p) => `${p.short} (${nationName(c)})`));
  const comps = db.rows<{ comp: string }>("SELECT DISTINCT comp FROM nfix WHERE season = ? AND day BETWEEN ? AND ? AND comp != 'AM'", [S, day, to]).map((r) => NCOMP[r.comp]!.name);
  addNews(db, 'seleccion', mine.length ? `${june ? 'Verano de selecciones' : 'Parón de selecciones'}: ${mine.length} de los tuyos` : june ? 'Verano de selecciones' : 'Parón de selecciones', `${mine.length ? `Se van: ${mine.join(', ')}.` : 'No se va ninguno de los tuyos.'}${comps.length ? ` Se juega: ${comps.join(', ')}.` : ''} Lo tienes en Competición › Selecciones.`);
}

/* ---------------- rondas siguientes ---------------- */
const left = (db: Db, S: number, comp: string, extra = '') => Number(db.rows<{ n: number }>(`SELECT COUNT(*) AS n FROM nfix WHERE season = ? AND comp = ? AND played = 0 ${extra}`, [S, comp])[0]!.n);
const has = (db: Db, S: number, comp: string, extra = '') => db.rows(`SELECT 1 FROM nfix WHERE season = ? AND comp = ? ${extra} LIMIT 1`, [S, comp]).length > 0;
const base = (c: string) => NATIONS.get(c)!.base;
function champion(db: Db, S: number, comp: string, code: string, rival: string, me: number | null, past: boolean) {
  setSetting(db, `nchamp_${comp}_${S}`, code);
  if (past) return;
  const own = me ? callUps(db, S, [code]).get(code)?.filter((p) => p.club_id === me).map((p) => p.short) ?? [] : [];
  addNews(db, 'seleccion', `${nationName(code)} gana ${comp === 'WC' ? 'el Mundial' : `la ${NCOMP[comp]!.name}`}`, `En la final, a ${nationName(rival)}.${own.length ? ` De los tuyos, ${own.length > 1 ? 'campeones' : 'campeón'}: ${own.join(', ')}.` : ''}`);
}
/** Clasificados para un torneo final, con las repescas ya jugadas. */
function qualified(db: Db, S: number, comp: 'EU' | 'WC' | 'AN'): string[] {
  return JSON.parse(getSetting(db, `nqual_${comp}_${S}`) ?? '[]') as string[];
}
const setQ = (db: Db, S: number, comp: string, l: string[]) => setSetting(db, `nqual_${comp}_${S}`, JSON.stringify(l));

function progress(db: Db, S: number, day: number, seed: number, me: number | null, past: boolean) {
  const rng = new Rng(mixSeed(seed, S * 1000 + day)), c = ((S % 4) + 4) % 4;
  // tras noviembre: Liga de Naciones a cuartos, y repescas
  if (day === 107) {
    if (c === 2 || c === 0) {
      const first = groupsOf(db, S, 'NL', 'A%').map((g) => nTable(db, S, 'NL', g));
      const w = first.map((t) => t[0]!.code), s = first.map((t) => t[1]!.code);
      w.forEach((x, i) => { const y = s[(i + 1) % s.length]!; put(db, S, 'NL', 7, WIN_DAYS[6]!, y, x, rng, { label: 'Cuartos · ida' }); put(db, S, 'NL', 8, WIN_DAYS[7]!, x, y, rng, { label: 'Cuartos · vuelta' }); });
      // en marzo, los que siguen en la Liga de Naciones no juegan amistosos
      const q = [...w, ...s];
      db.exec(`DELETE FROM nfix WHERE season = ? AND comp = 'AM' AND played = 0 AND day IN (236, 239) AND (h IN (${q.map((x) => `'${x}'`).join(',')}) OR a IN (${q.map((x) => `'${x}'`).join(',')}))`, [S]);
      moveTiers(db, S);
    }
    if (c === 2) setQ(db, S, 'AN', byGroups(db, S, 'AQ', '%', 24));
    if (c === 3) playoff(db, S, 'EQ', '%', 24, 'EU', [], rng);
    if (c === 1) {
      const host = HOSTS[S + 1] ?? [];
      const E = host.filter((x) => NATIONS.get(x)!.conf === 'UEFA').length;
      const from = (tag: string, conf: Conf, n: number) => byGroups(db, S, 'WQ', `${tag}%`, n - host.filter((x) => NATIONS.get(x)!.conf === conf).length);
      const af = from('África', 'CAF', 9), as = from('Asia', 'AFC', 8), nt = from('Norteamérica', 'CONCACAF', 6);
      playoff(db, S, 'WQ', 'Europa%', 16 - E, 'WC', [...host, ...af, ...as, ...nt, 'NZ'], rng);
    }
  }
  if (day === 237 && has(db, S, 'NL', "AND label = 'Cuartos · ida'")) { /* la vuelta ya está puesta */ }
  if (day === 236) for (const k of ['EQ', 'WQ']) {
    const sf = db.rows<NFix>("SELECT * FROM nfix WHERE season = ? AND comp = ? AND label = 'Repesca: semifinal' AND played = 1 ORDER BY id", [S, k]);
    for (let i = 0; i + 1 < sf.length; i += 2) put(db, S, k, 8, 239, win(sf[i]!), win(sf[i + 1]!), rng, { label: 'Repesca: final' });
  }
  if (day === 240) {
    if (c === 2 || c === 0) {
      const v = db.rows<NFix>("SELECT * FROM nfix WHERE season = ? AND comp = 'NL' AND label = 'Cuartos · vuelta' ORDER BY id", [S]).map((f) => {
        const i = db.rows<NFix>("SELECT * FROM nfix WHERE season = ? AND comp = 'NL' AND label = 'Cuartos · ida' AND h = ? AND a = ?", [S, f.a, f.h])[0]!, h = f.hg! + i.ag!, a = f.ag! + i.hg!;
        return h !== a ? (h > a ? f.h : f.a) : (f.hp ?? 0) >= (f.ap ?? 0) ? f.h : f.a;
      });
      if (v.length === 4) { put(db, S, 'NL', 9, NL_FINAL[0]!, v[0]!, v[1]!, rng, { label: 'Semifinal', neutral: true }); put(db, S, 'NL', 9, NL_FINAL[0]!, v[2]!, v[3]!, rng, { label: 'Semifinal', neutral: true }); }
    }
    const extra = (k: string) => db.rows<NFix>("SELECT * FROM nfix WHERE season = ? AND comp = ? AND label = 'Repesca: final' AND played = 1", [S, k]).map(win);
    if (c === 2 && !has(db, S, 'AN')) tournament(db, S, 'AN', fill(qualified(db, S, 'AN'), byBase('CAF'), 24), rng);
    if (c === 3 && !has(db, S, 'EU')) { const t = fill([...qualified(db, S, 'EU'), ...extra('EQ')], byBase('UEFA'), 24); setQ(db, S, 'EU', t); tournament(db, S, 'EU', t, rng); tell(db, S, 'EU', t, me, past); }
    if (c === 1 && !has(db, S, 'WC')) {
      // Sudamérica acaba en marzo: seis plazas, y las dos últimas del Mundial, para los mejores que se han quedado fuera del resto
      const sa = nTable(db, S, 'WQ', 'Sudamérica').map((r) => r.code), t = [...new Set([...qualified(db, S, 'WC'), ...extra('WQ')])];
      for (const x of sa) if (t.filter((y) => NATIONS.get(y)!.conf === 'CONMEBOL').length < 6 && !t.includes(x)) t.push(x);
      const all = fill(t, [...NATIONS.values()].filter((n) => n.conf !== 'UEFA').sort((a, b) => b.base - a.base).map((n) => n.code), 48);
      setQ(db, S, 'WC', all);
      tournament(db, S, 'WC', all, rng);
      tell(db, S, 'WC', all, me, past);
    }
  }
  if (day === NL_FINAL[0] && has(db, S, 'NL', "AND label = 'Semifinal'")) {
    const w = db.rows<NFix>("SELECT * FROM nfix WHERE season = ? AND comp = 'NL' AND label = 'Semifinal' ORDER BY id", [S]).map(win);
    put(db, S, 'NL', 10, NL_FINAL[1]!, w[0]!, w[1]!, rng, { label: 'Final', neutral: true });
  }
  if (day === NL_FINAL[1] && !left(db, S, 'NL')) { const f = db.rows<NFix>("SELECT * FROM nfix WHERE season = ? AND comp = 'NL' AND label = 'Final'", [S])[0]; if (f && !getSetting(db, `nchamp_NL_${S}`)) champion(db, S, 'NL', win(f), win(f) === f.h ? f.a : f.h, me, past); }
  // eliminatorias de los torneos
  if (day >= CUP.group[2]!) for (const k of ['EU', 'CA', 'WC', 'AN', 'AC', 'GC']) if (!getSetting(db, `nchamp_${k}_${S}`) && has(db, S, k) && !left(db, S, k)) knockout(db, S, k, rng, me, past);
}
const NEXT: Record<number, [string, number]> = { 32: ['Dieciseisavos', CUP.r32], 16: ['Octavos', CUP.r16], 8: ['Cuartos', CUP.qf], 4: ['Semifinales', CUP.sf], 2: ['Final', CUP.f] };
function knockout(db: Db, S: number, k: string, rng: Rng, me: number | null, past: boolean) {
  const last = db.rows<{ r: number }>('SELECT MAX(round) AS r FROM nfix WHERE season = ? AND comp = ?', [S, k])[0]!.r;
  let t: string[];
  if (last <= 3) {
    const g = groupsOf(db, S, k).map((x) => nTable(db, S, k, x)), n = g.length;
    const size = n === 12 ? 32 : n === 6 ? 16 : n * 2;
    const third = g.map((x) => x[2]!).sort(cmp).slice(0, size - n * 2).map((r) => r.code);
    // primeros contra terceros o segundos de otro grupo
    const first = g.map((x) => x[0]!).sort(cmp).map((r) => r.code), second = g.map((x) => x[1]!).sort(cmp).map((r) => r.code);
    const seeds = [...first, ...second, ...third];
    t = bracket(seeds.length).map((i) => seeds[i]!);
  } else {
    const fx = db.rows<NFix>('SELECT * FROM nfix WHERE season = ? AND comp = ? AND round = ? ORDER BY id', [S, k, last]);
    if (fx.length === 1) return champion(db, S, k, win(fx[0]!), win(fx[0]!) === fx[0]!.h ? fx[0]!.a : fx[0]!.h, me, past);
    t = fx.map(win);
  }
  const [label, day] = NEXT[t.length]!;
  for (let i = 0; i + 1 < t.length; i += 2) put(db, S, k, last + 1, day, t[i]!, t[i + 1]!, rng, { label, neutral: true });
}
/** Orden del cuadro por cabezas de serie (1 contra el último, y los dos mejores solo se cruzan en la final). */
function bracket(n: number): number[] { let l = [0]; while (l.length < n) { const m = l.length * 2; l = l.flatMap((x) => [x, m - 1 - x]); } return l; }
const fill = (l: string[], from: string[], n: number) => { const out = [...new Set(l)].slice(0, n); for (const x of from) if (out.length < n && !out.includes(x)) out.push(x); return out; };
/** Los `n` mejores de unos grupos: primeros, luego segundos, luego terceros. */
function byGroups(db: Db, S: number, comp: string, like: string, n: number): string[] {
  const g = groupsOf(db, S, comp, like).map((x) => nTable(db, S, comp, x));
  return [0, 1, 2, 3].flatMap((k) => g.flatMap((t) => (t[k] ? [t[k]!] : [])).sort(cmpAvg)).slice(0, Math.max(0, n)).map((r) => r.code);
}
/** Primeros (y los mejores segundos que quepan) directos; las cuatro últimas plazas, por la repesca de marzo. */
function playoff(db: Db, S: number, comp: string, like: string, places: number, dest: string, plus: string[], rng: Rng) {
  const all = byGroups(db, S, comp, like, 99), g = groupsOf(db, S, comp, like).length, k = Math.max(0, Math.min(4, places - g)), direct = all.slice(0, places - k), po = all.slice(places - k, places - k + k * 4);
  setQ(db, S, dest, [...plus, ...direct]);
  // cada plaza, un cuadrito de cuatro: 1.º contra 4.º y 2.º contra 3.º
  for (let i = 0; i < k; i++) {
    const q = [po[i], po[2 * k - 1 - i], po[2 * k + i], po[4 * k - 1 - i]];
    if (q.some((x) => !x)) continue;
    put(db, S, comp, 7, 236, q[0]!, q[3]!, rng, { label: 'Repesca: semifinal' });
    put(db, S, comp, 7, 236, q[1]!, q[2]!, rng, { label: 'Repesca: semifinal' });
  }
  const busy = po.slice(0, k * 4);
  if (busy.length) db.exec(`DELETE FROM nfix WHERE season = ? AND comp = 'AM' AND played = 0 AND day IN (236, 239) AND (h IN (${busy.map((x) => `'${x}'`).join(',')}) OR a IN (${busy.map((x) => `'${x}'`).join(',')}))`, [S]);
  // los que ya están clasificados se preparan con amistosos
  friendlies(db, S, [...direct, ...plus.filter((x) => NATIONS.get(x)!.conf !== 'CONMEBOL')], [236, 239], rng);
}
/** Ascensos y descensos de la Liga de Naciones. */
function moveTiers(db: Db, S: number) {
  const t = tiers(db).map((l) => [...l]), out = t.map((l) => [...l]);
  const tab = (l: string) => groupsOf(db, S, 'NL', `${l}%`).map((g) => nTable(db, S, 'NL', g));
  for (let i = 0; i < 3; i++) {
    const down = tab(letter(i)).map((x) => x[x.length - 1]!).sort((a, b) => cmp(b, a)), up = tab(letter(i + 1)).map((x) => x[0]!);
    const n = Math.min(down.length, up.length);
    for (let k = 0; k < n; k++) { const d = down[k]!.code, u = up[k]!.code; out[i] = out[i]!.map((x) => (x === d ? u : x)); out[i + 1] = out[i + 1]!.map((x) => (x === u ? d : x)); }
  }
  setSetting(db, 'nl_tiers', JSON.stringify(out.map((l) => l.sort((a, b) => base(b) - base(a)))));
}
function tell(db: Db, S: number, comp: 'EU' | 'WC', t: string[], me: number | null, past: boolean) {
  if (past) return;
  const out = byBase('UEFA').filter((c) => !t.includes(c)).slice(0, 3).map(nationName);
  void me; void S;
  addNews(db, 'seleccion', comp === 'WC' ? 'Ya están los 48 del Mundial' : 'Ya están las 24 de la Eurocopa', `Los grupos están en Competición › Selecciones.${out.length ? ` Las ausencias más sonadas: ${out.join(', ')}.` : ''}`);
}

/* ---------------- para las pantallas ---------------- */
/** ¿Quedan selecciones por jugar? (los torneos de junio van después de las ligas) */
export const nextNations = (db: Db, S: number, day: number): number | null => db.rows<{ d: number | null }>('SELECT MIN(day) AS d FROM nfix WHERE season = ? AND played = 0 AND day > ?', [S, day])[0]?.d ?? null;
export function compactNations(db: Db, S: number) {
  // de lo viejo quedan el campeón y lo que hizo cada jugador
  db.exec('DELETE FROM nfix WHERE season < ?', [S]);
}
