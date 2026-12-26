/**
 * Clubes de fuera de Europa, Copa Intercontinental (cada diciembre) y Mundial de Clubes (cada cuatro años, 32 equipos).
 * Los clubes, la ciudad y el estadio son los de verdad; sus plantillas, inventadas mientras no cargues las reales.
 */
import type { Kit, Pattern } from './clubs';
import { INTER_DAYS, CWC_DAYS } from './calendar';
import { ensureCoaches } from './coach';
import { champKey, pay } from './cups';
import { genSquad, marketWage } from './generate';
import { nationCode, norm } from './importer';
import { addNews } from './news';
import { Rng, mixSeed } from './rng';
import { type Db, getSetting, setSetting } from './schema';
import type { FixtureRow } from './season';
import { assignShirts } from './shirts';
import { insertPlayer, wageBudgetFor } from './world';

export const CWC = 13, INTER = 14, WORLD = 15, MINI = 16;
/** 2029, 2033…: el Mundial de Clubes cae en junio de las temporadas que empiezan en año múltiplo de 4. */
export const cwcSeason = (S: number) => S % 4 === 0;
type Conf = 'CONMEBOL' | 'CONCACAF' | 'AFC' | 'CAF' | 'OFC';
export const CONF: Record<string, Conf> = { Brazil: 'CONMEBOL', Argentina: 'CONMEBOL', Uruguay: 'CONMEBOL', Ecuador: 'CONMEBOL', Colombia: 'CONMEBOL', Mexico: 'CONCACAF', 'United States': 'CONCACAF', Canada: 'CONCACAF', 'Saudi Arabia': 'AFC', 'United Arab Emirates': 'AFC', Japan: 'AFC', 'Korea Republic': 'AFC', Qatar: 'AFC', China: 'AFC', Egypt: 'CAF', Morocco: 'CAF', Tunisia: 'CAF', 'South Africa': 'CAF', 'New Zealand': 'OFC' };
const PLACES: Record<Conf, number> = { CONMEBOL: 6, CONCACAF: 5, AFC: 4, CAF: 4, OFC: 1 };
// País | nombre | abreviatura | ciudad | estadio | aforo | nivel | camiseta | segundo color | pantalón | dibujo
const RAW = `Brazil|Flamengo|FLA|Río de Janeiro|Maracanã|78838|79|#c8102e|#141414|#f4f4f4|hoops
Brazil|Palmeiras|PAL|São Paulo|Allianz Parque|43713|79|#0a6b3d|#f4f4f4|#f4f4f4|solid
Brazil|Fluminense|FLU|Río de Janeiro|Maracanã|78838|76|#7a1631|#0a6b3d|#f4f4f4|stripes
Brazil|Corinthians|COR|São Paulo|Neo Química Arena|49205|75|#f4f4f4|#141414|#141414|solid
Brazil|Cruzeiro|CRU|Belo Horizonte|Mineirão|61927|76|#0a3a9a|#f4f4f4|#f4f4f4|solid
Argentina|River Plate|RIV|Buenos Aires|Monumental|85018|77|#f4f4f4|#d8101f|#141414|sash
Argentina|Boca Juniors|BOC|Buenos Aires|La Bombonera|54000|76|#0a2f7a|#f7c600|#0a2f7a|hoops
Argentina|Racing Club|RAC|Avellaneda|El Cilindro|51389|74|#8cc6ec|#f4f4f4|#141414|stripes
Uruguay|Peñarol|PEN|Montevideo|Campeón del Siglo|40700|71|#f7c600|#141414|#141414|stripes
Ecuador|Independiente del Valle|IDV|Sangolquí|Banco Guayaquil|12000|71|#141414|#1c4fa0|#141414|solid
Mexico|América|AME|Ciudad de México|Estadio Azteca|83264|76|#f5e000|#0a2f7a|#0a2f7a|solid
Mexico|Monterrey|MTY|Monterrey|BBVA|53500|75|#0a2f5c|#f4f4f4|#f4f4f4|stripes
Mexico|Cruz Azul|CAZ|Ciudad de México|Olímpico Universitario|72000|75|#0a3a9a|#f4f4f4|#f4f4f4|solid
United States|Inter Miami|MIA|Miami|Miami Freedom Park|25000|75|#f4b5cd|#141414|#f4b5cd|solid
United States|Seattle Sounders|SEA|Seattle|Lumen Field|37722|72|#5d9741|#005595|#5d9741|solid
United States|LAFC|LAF|Los Ángeles|BMO Stadium|22000|74|#141414|#c39e6d|#141414|solid
Saudi Arabia|Al Hilal|HIL|Riad|Kingdom Arena|27000|80|#1c4fa0|#f4f4f4|#1c4fa0|solid
Saudi Arabia|Al Nassr|NAS|Riad|Al-Awwal Park|25000|79|#f7d700|#1c4fa0|#1c4fa0|solid
Saudi Arabia|Al Ahli|AHL|Yeda|King Abdullah Sports City|62345|79|#0a7a48|#f4f4f4|#0a7a48|solid
United Arab Emirates|Al Ain|AIN|Al Ain|Hazza bin Zayed|25053|73|#5a2d82|#f4f4f4|#5a2d82|solid
Japan|Urawa Reds|URA|Saitama|Saitama Stadium 2002|63700|72|#d8101f|#f4f4f4|#f4f4f4|solid
Korea Republic|Ulsan HD|ULS|Ulsan|Munsu|44102|71|#1c4fa0|#f7c600|#f4f4f4|solid
Egypt|Al Ahly|AHY|El Cairo|Internacional de El Cairo|75000|73|#c8102e|#f4f4f4|#f4f4f4|solid
Morocco|Wydad|WYD|Casablanca|Mohamed V|45000|71|#c8102e|#f4f4f4|#f4f4f4|solid
Tunisia|Espérance|EST|Túnez|Hammadi Agrebi|60000|71|#d8101f|#f7c600|#f7c600|stripes
South Africa|Mamelodi Sundowns|SUN|Pretoria|Loftus Versfeld|51762|72|#f7d700|#1c4fa0|#1c4fa0|solid
New Zealand|Auckland City|AKC|Auckland|Kiwitea Street|3500|60|#0a2f7a|#f4f4f4|#0a2f7a|solid`;

/** Crea esos clubes si aún no están. */
export function ensureWorldClubs(db: Db, season: number, seed: number) {
  if (db.rows('SELECT 1 FROM competition WHERE id = ?', [WORLD]).length) return;
  db.exec("INSERT INTO competition (id, code, name, short, kind, tier) VALUES (?, 'WLD', 'Resto del mundo', 'Mundo', 'pool', 9)", [WORLD]);
  db.exec("INSERT INTO competition (id, code, name, short, kind, tier) VALUES (?, 'OTR', 'Otras ligas', 'Otras', 'pool', 9)", [MINI]);
  db.exec("INSERT INTO competition (id, code, name, short, kind, tier) VALUES (?, 'CWC', 'Mundial de Clubes', 'Mundial Clubes', 'super', 0)", [CWC]);
  db.exec("INSERT INTO competition (id, code, name, short, kind, tier) VALUES (?, 'INT', 'Copa Intercontinental', 'Intercontinental', 'super', 0)", [INTER]);
  const rng = new Rng(mixSeed(seed, 8181)), used = new Set(db.rows<{ name: string }>('SELECT name FROM player').map((r) => r.name));
  const have = new Set(db.rows<{ name: string }>('SELECT name FROM club').map((r) => norm(r.name)));
  for (const line of RAW.split('\n')) {
    const [country, name, short, city, stadium, cap, lv, shirt, s2, shorts, pattern] = line.split('|') as string[];
    if (have.has(norm(name!))) continue;
    const level = Number(lv), home: Kit = { shirt: shirt!, shirt2: s2!, shorts: shorts!, socks: shirt!, pattern: pattern as Pattern }, light = parseInt(shirt!.slice(1, 3), 16) > 200 && parseInt(shirt!.slice(3, 5), 16) > 170;
    const away: Kit = light ? { shirt: '#1f2a44', shirt2: '#f4f4f4', shorts: '#1f2a44', socks: '#1f2a44', pattern: 'solid' } : { shirt: '#f4f4f4', shirt2: shirt!, shorts: '#f4f4f4', socks: '#f4f4f4', pattern: 'solid' };
    db.exec('INSERT INTO club (name, full, short, city, stadium, capacity, comp_id, level, budget, wage_budget, kits, aliases, country) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)', [name!, name!, short!, city!, stadium!, Number(cap), WORLD, level, Math.round(2e6 * Math.exp((level - 65) * 0.18)), Math.round(wageBudgetFor(level, 1) * 0.8), JSON.stringify({ home, away, style: null }), JSON.stringify([name]), country!]);
    const id = Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
    for (const g of genSquad(rng, level, season, used, 0, nationCode(country!))) insertPlayer(db, { ...g, wage: marketWage(g.ovr, season - g.birth_year, level) }, id, season, level, null, rng.int(2, 5));
    assignShirts(db, id);
  }
  ensureCoaches(db, rng.int(1, 1e9), season);
}

/** Campeón de una competición europea (los de antes de tu partida, los reales). */
export function euroKing(db: Db, comp: number, S: number): number | undefined {
  const v = Number(getSetting(db, `euro_champ_${comp}_${S}`) ?? 0);
  if (v) return v;
  const re = comp === 10 ? (S === 2025 || S === 2024 ? /paris saint|^psg$/ : null) : comp === 11 && S === 2025 ? /aston villa/ : null;
  return re ? db.rows<{ id: number; name: string }>('SELECT id, name FROM club WHERE comp_id != 16 ORDER BY id').find((c) => re.test(norm(c.name)))?.id : undefined;
}
interface C { id: number; name: string; level: number; country: string | null }
const world = (db: Db): (C & { conf: Conf })[] => db.rows<C>('SELECT id, name, level, country FROM club WHERE comp_id = ? OR comp_id BETWEEN 100 AND 299 ORDER BY level DESC, id', [WORLD]).flatMap((c) => { const conf = CONF[(c.country ?? '').replace('USA', 'United States').replace('China PR', 'China')]; return conf ? [{ ...c, conf }] : []; });
const meOf = (db: Db) => db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m ?? null;
const ins = (db: Db, S: number, comp: number, round: number, day: number, h: number, a: number, rng: Rng, label: string) =>
  db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,?)', [S, comp, round, day, h, a, Math.floor(rng.next() * 2 ** 31), label]);

/** Premios (euros, antes de repartir): Intercontinental y Mundial de Clubes. */
export const INTER_PRIZE = { final: 3.5e6, win: 4.5e6 };
export const CWC_PRIZE = { go: 20e6, groupWin: 1.8e6, r16: 6.8e6, qf: 12e6, sf: 19e6, final: 27e6, win: 36e6 };

/** Intercontinental y Mundial de Clubes de una temporada. */
export function buildWorldCups(db: Db, S: number, seed: number, from = 0) {
  if (!db.rows('SELECT 1 FROM competition WHERE id = ?', [WORLD]).length) return;
  const rng = new Rng(mixSeed(seed, S * 91 + 13)), W = world(db), me = meOf(db);
  const best = (conf: Conf, n: number) => W.filter((c) => c.conf === conf).map((c) => ({ c, v: c.level + rng.next() * 7 })).sort((a, b) => b.v - a.v).slice(0, n).map((x) => x.c);
  const king = euroKing(db, 10, S - 1);
  if (king && from < INTER_DAYS[0]! && !db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = ?', [S, INTER]).length) {
    const [a, b, c, d] = (['CONMEBOL', 'CONCACAF', 'AFC', 'CAF'] as Conf[]).map((x) => best(x, 1)[0]);
    if (a && b && c && d) {
      setSetting(db, `inter_king_${S}`, String(king));
      ins(db, S, INTER, 1, INTER_DAYS[0]!, a.id, b.id, rng, 'Semifinal');
      ins(db, S, INTER, 1, INTER_DAYS[0]!, d.id, c.id, rng, 'Semifinal');
      if (king === me) addNews(db, 'copa', 'Jugarás la Copa Intercontinental', 'Como campeón de Europa vas directo a la final, en diciembre, contra el mejor de los otros continentes.');
    }
  }
  if (cwcSeason(S) && from < 200 && !getSetting(db, `cwc_${S}`)) setSetting(db, `cwc_${S}`, 'pendiente');
}
/** Los 32 del Mundial de Clubes: campeones de Europa de los cuatro últimos años y los mejores, con dos por país como mucho. */
function cwcTeams(db: Db, S: number, rng: Rng): number[] {
  const kings = [...new Set([S, S - 1, S - 2, S - 3].map((y) => euroKing(db, 10, y)).filter((x): x is number => !!x))];
  const eu = db.rows<C>("SELECT c.id, c.name, c.level, c.country FROM club c JOIN competition k ON k.id = c.comp_id WHERE c.id IN (SELECT home_id FROM fixture WHERE season = ? AND comp_id = 10) ORDER BY c.level DESC, c.id", [S]);
  // más puntos en la Champions de este año, más arriba
  const pts = new Map<number, number>();
  for (const f of db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = 10 AND played = 1', [S])) { const d = f.hg! - f.ag!; pts.set(f.home_id, (pts.get(f.home_id) ?? 0) + (d > 0 ? 3 : d ? 0 : 1)); pts.set(f.away_id, (pts.get(f.away_id) ?? 0) + (d < 0 ? 3 : d ? 0 : 1)); }
  const land = new Map<string, number>(), out: number[] = [];
  const add = (c: C, force = false) => { const k = c.country ?? 'Spain', n = land.get(k) ?? 0; if (out.length >= 12 || out.includes(c.id) || (!force && n >= 2)) return; land.set(k, n + 1); out.push(c.id); };
  for (const k of kings) { const c = db.rows<C>('SELECT id, name, level, country FROM club WHERE id = ?', [k])[0]; if (c) add(c, true); }
  for (const c of [...eu].sort((a, b) => b.level + (pts.get(b.id) ?? 0) * 0.35 - a.level - (pts.get(a.id) ?? 0) * 0.35)) add(c);
  const W = world(db);
  for (const [conf, n] of Object.entries(PLACES) as [Conf, number][]) out.push(...W.filter((c) => c.conf === conf).map((c) => ({ c, v: c.level + rng.next() * 4 })).sort((a, b) => b.v - a.v).slice(0, n).map((x) => x.c.id));
  return out;
}
const win = (f: FixtureRow) => (f.hg! !== f.ag! ? (f.hg! > f.ag! ? f.home_id : f.away_id) : (f.hp ?? 0) >= (f.ap ?? 0) ? f.home_id : f.away_id);
const lose = (f: FixtureRow) => (win(f) === f.home_id ? f.away_id : f.home_id);
const nameOf = (db: Db, id: number) => db.rows<{ name: string }>('SELECT name FROM club WHERE id = ?', [id])[0]?.name ?? '';
export interface GRow { id: number; name: string; short: string; pj: number; gf: number; gc: number; pts: number }
/** Grupos del Mundial de Clubes. */
export function cwcGroups(db: Db, S: number): { name: string; rows: GRow[] }[] {
  const names = new Map(db.rows<{ id: number; name: string; short: string }>('SELECT id, name, short FROM club WHERE id IN (SELECT home_id FROM fixture WHERE season = ? AND comp_id = ? UNION SELECT away_id FROM fixture WHERE season = ? AND comp_id = ?)', [S, CWC, S, CWC]).map((c) => [c.id, c]));
  const m = new Map<string, Map<number, GRow>>();
  for (const f of db.rows<FixtureRow>("SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND label LIKE 'Grupo %' ORDER BY label, id", [S, CWC])) {
    const g = m.get(f.label!) ?? m.set(f.label!, new Map()).get(f.label!)!;
    const r = (id: number) => g.get(id) ?? g.set(id, { id, name: names.get(id)!.name, short: names.get(id)!.short, pj: 0, gf: 0, gc: 0, pts: 0 }).get(id)!;
    const h = r(f.home_id), a = r(f.away_id);
    if (!f.played) continue;
    h.pj++; a.pj++; h.gf += f.hg!; h.gc += f.ag!; a.gf += f.ag!; a.gc += f.hg!;
    if (f.hg! > f.ag!) h.pts += 3; else if (f.hg! < f.ag!) a.pts += 3; else { h.pts++; a.pts++; }
  }
  return [...m].map(([name, g]) => ({ name, rows: [...g.values()].sort((x, y) => y.pts - x.pts || y.gf - y.gc - (x.gf - x.gc) || y.gf - x.gf || x.id - y.id) }));
}
const KO: [string, number, number][] = [['Octavos', CWC_DAYS[3]!, CWC_PRIZE.r16], ['Cuartos', CWC_DAYS[4]!, CWC_PRIZE.qf], ['Semifinales', CWC_DAYS[5]!, CWC_PRIZE.sf], ['Final', CWC_DAYS[6]!, CWC_PRIZE.final]];

/** Tras cada día de partidos (y al acabar la Champions, el sorteo). */
export function worldCupsProgress(db: Db, u: { season: number; seed: number; user_club_id: number | null }) {
  const S = u.season, me = u.user_club_id;
  const last = (comp: number) => db.rows<{ r: number | null; left: number | null }>('SELECT MAX(round) AS r, SUM(played = 0) AS left FROM fixture WHERE season = ? AND comp_id = ?', [S, comp])[0]!;
  const round = (comp: number, r: number) => db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND round = ? ORDER BY id', [S, comp, r]);
  const i = last(INTER);
  if (i.r && !Number(i.left) && !getSetting(db, champKey(INTER, S))) {
    const rng = new Rng(mixSeed(u.seed, S * 7 + i.r)), fx = round(INTER, i.r), w = fx.map(win);
    if (i.r === 1) ins(db, S, INTER, 2, INTER_DAYS[1]!, w[0]!, w[1]!, rng, 'Copa Challenger');
    else if (i.r === 2) ins(db, S, INTER, 3, INTER_DAYS[2]!, Number(getSetting(db, `inter_king_${S}`)), w[0]!, rng, 'Final');
    else {
      const f = fx[0]!;
      setSetting(db, champKey(INTER, S), String(w[0]));
      const cash = [pay(db, [w[0]!], INTER_PRIZE.win, 'Intercontinental'), pay(db, [lose(f)], INTER_PRIZE.final, 'Intercontinental')].join('');
      addNews(db, 'titulo', `${nameOf(db, w[0]!)} gana la Copa Intercontinental`, w[0] === me ? `¡Campeones del mundo!${cash}` : me === lose(f) ? `Se escapó la final.${cash}` : `Ganó la final al ${nameOf(db, lose(f))}.`);
    }
  }
  if (getSetting(db, `cwc_${S}`) === 'pendiente' && getSetting(db, `euro_champ_10_${S}`)) {
    const rng = new Rng(mixSeed(u.seed, S * 17)), t = cwcTeams(db, S, rng);
    setSetting(db, `cwc_${S}`, t.length === 32 ? 'ok' : 'no');
    if (t.length === 32) {
      const lv = new Map(db.rows<{ id: number; level: number }>('SELECT id, level FROM club').map((c) => [c.id, c.level])), G: number[][] = Array.from({ length: 8 }, () => []);
      const s = [...t].sort((a, b) => lv.get(b)! - lv.get(a)! || a - b);
      for (let p = 0; p < 4; p++) rng.shuffle(s.slice(p * 8, p * 8 + 8)).forEach((id, k) => G[k]!.push(id));
      G.forEach(([a, b, c, d], k) => {
        const l = `Grupo ${String.fromCharCode(65 + k)}`;
        [[[a, d], [b, c]], [[d, c], [a, b]], [[b, d], [c, a]]].forEach((r, j) => r.forEach(([h, x]) => ins(db, S, CWC, j + 1, CWC_DAYS[j]!, h!, x!, rng, l)));
      });
      const cash = pay(db, t, CWC_PRIZE.go, 'Mundial de Clubes');
      addNews(db, 'copa', me && t.includes(me) ? '¡Jugarás el Mundial de Clubes!' : 'Ya están los 32 del Mundial de Clubes', me && t.includes(me) ? `Empieza en junio, al acabar la temporada.${cash}` : 'Se juega en junio. Los grupos están en Competición › Copas.');
    }
  }
  const c = last(CWC);
  if (c.r && !Number(c.left) && !getSetting(db, champKey(CWC, S))) {
    const rng = new Rng(mixSeed(u.seed, S * 19 + c.r));
    const next = (t: number[], k: number) => {
      const [label, day, prize] = KO[k]!;
      const cash = pay(db, t, prize, 'Mundial de Clubes');
      for (let j = 0; j + 1 < t.length; j += 2) ins(db, S, CWC, k + 4, day, t[j]!, t[j + 1]!, rng, label);
      if (me && t.includes(me)) addNews(db, 'copa', `Mundial de Clubes: a ${label === 'Final' ? 'la final' : label.toLowerCase()}`, `Seguís vivos.${cash}`);
      else if (me && round(CWC, c.r!).some((f) => f.home_id === me || f.away_id === me)) addNews(db, 'copa', 'Fuera del Mundial de Clubes', 'Se acabó la aventura.');
    };
    if (c.r === 3) {
      const g = cwcGroups(db, S);
      for (const x of round(CWC, 1).concat(round(CWC, 2), round(CWC, 3))) if (x.hg !== x.ag) pay(db, [win(x)], CWC_PRIZE.groupWin, 'Mundial de Clubes');
      // 1.º contra 2.º del grupo vecino, por lados distintos del cuadro
      next([[0, 1], [2, 3], [4, 5], [6, 7]].map(([a, b]) => [g[a!]!.rows[0]!.id, g[b!]!.rows[1]!.id]).concat([[1, 0], [3, 2], [5, 4], [7, 6]].map(([a, b]) => [g[a!]!.rows[0]!.id, g[b!]!.rows[1]!.id])).flat(), 0);
    } else if (c.r < 7) next(round(CWC, c.r).map(win), c.r - 3);
    else {
      const f = round(CWC, 7)[0]!, w = win(f);
      setSetting(db, champKey(CWC, S), String(w));
      const cash = pay(db, [w], CWC_PRIZE.win, 'Mundial de Clubes');
      addNews(db, 'titulo', `${nameOf(db, w)}, campeón del Mundial de Clubes`, w === me ? `¡Lo más grande que se puede ganar!${cash}` : `Ganó la final al ${nameOf(db, lose(f))}.`);
    }
  }
}
