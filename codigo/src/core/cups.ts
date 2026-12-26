/** Copas además de la Copa grande: Supercopa del país, Supercopa de Europa y las copas de las demás ligas. Y lo que se paga en cada una. */
import { CUP_DAYS, EURO_SUPER_DAY, SUPER_DAYS, SUPER_LEAGUE } from './calendar';
import { buildWorldCups, ensureWorldClubs, euroKing, worldCupsProgress } from './worldclubs';
import { addNews } from './news';
import { Rng, mixSeed } from './rng';
import { type Db, getSetting, setSetting } from './schema';
import type { FixtureRow } from './season';
import { book } from './finance';
import { cupOf, getWorld } from './worldcfg';

export const SUPER = 8, EURO_SUPER = 9;
export const isFCup = (comp: number) => comp >= 300 && comp < 400;
/** Finales y torneos en campo neutral: supercopas (8, 9), Mundial de Clubes (13) e Intercontinental (14). */
export const isSuper = (comp: number) => comp === SUPER || comp === EURO_SUPER || comp === 13 || comp === 14;
/** Parte de cada premio que llega a la caja (el resto son primas y gastos del club). */
export const PRIZE = 0.5;
/** Copa: lo que se cobra por pasar cada ronda (la última cifra, por ganar la final; la de la semifinal, por ser finalista). En euros. */
export const CUP_PRIZE = [6e4, 1.2e5, 2.4e5, 4e5, 8e5, 1.2e6];
/** Supercopa: por ir, por perder la semifinal, por perder la final y por ganarla. */
export const SUPER_PRIZE = { go: 3e6, semi: 8e5, final: 1.4e6, win: 2e6 };
/** Supercopa de Europa: por jugarla y extra por ganarla. */
export const EURO_SUPER_PRIZE = { go: 4e6, win: 1e6 };
const mil = (x: number) => (x >= 1e6 ? `${(x / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 2 })} M€` : `${Math.round(x / 1e3)} mil €`);
/** Paga un premio a unos clubes; si uno es el tuyo, lo apunta y devuelve la frase para la noticia. */
export function pay(db: Db, clubs: number[], eur: number, note: string): string {
  if (!clubs.length || !eur) return '';
  const got = Math.round(eur * PRIZE);
  db.exec(`UPDATE club SET budget = budget + ? WHERE id IN (${clubs.join(',')})`, [got]);
  const me = db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m;
  if (!me || !clubs.includes(me)) return '';
  book(db, 'premio', got, note);
  return ` Entran ${mil(got)} en caja.`;
}
export const champKey = (comp: number, season: number) => `champ_${comp}_${season}`;
const champ = (db: Db, key: string) => Number(getSetting(db, key) ?? 0) || undefined;
const win = (f: FixtureRow) => (f.hg! !== f.ag! ? (f.hg! > f.ag! ? f.home_id : f.away_id) : (f.hp ?? 0) >= (f.ap ?? 0) ? f.home_id : f.away_id);
const lose = (f: FixtureRow) => (win(f) === f.home_id ? f.away_id : f.home_id);
const nameOf = (db: Db, id: number) => db.rows<{ name: string }>('SELECT name FROM club WHERE id = ?', [id])[0]?.name ?? '';

/** Quién juega la Copa y quién entra ya en dieciseisavos (de más débil a más fuerte). */
export function cupEntrants(db: Db, season: number): { id: number; level: number; comp_id: number }[] {
  const all = db.rows<{ id: number; level: number; comp_id: number }>('SELECT id, level, comp_id FROM club WHERE comp_id IN (1,2) ORDER BY comp_id DESC, level ASC, id');
  if (!getWorld(db).third) return all;
  // de la tercera categoría, los nueve primeros de cada grupo del año pasado (o los mejores, el primer año): 60 en total
  const me = db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m ?? -1;
  const pos = new Map(db.rows<{ club_id: number; pos: number }>('SELECT club_id, pos FROM history WHERE season = ? AND comp_id IN (4, 6)', [season - 1]).map((r) => [r.club_id, r.pos]));
  const low = db.rows<{ id: number; level: number; comp_id: number }>('SELECT id, level, comp_id FROM club WHERE comp_id IN (4, 6)');
  low.sort((a, b) => Number(b.id === me) - Number(a.id === me) || (pos.get(a.id) ?? 30) - (pos.get(b.id) ?? 30) || b.level - a.level || a.id - b.id);
  const byes = new Set(superTeams(db, season));
  const top = [...low.slice(0, Math.max(0, 60 - all.length)).reverse(), ...all.filter((c) => !byes.has(c.id)), ...all.filter((c) => byes.has(c.id))];
  return top;
}

/** Los cuatro de la Supercopa: los dos primeros de la liga y los finalistas de Copa del año pasado; si se repiten, corre la liga. */
export function superTeams(db: Db, season: number): number[] {
  const league = db.rows<{ club_id: number }>('SELECT club_id FROM history WHERE season = ? AND comp_id = 1 ORDER BY pos', [season - 1]).map((r) => r.club_id);
  const fin = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = 3 AND round = 6 AND played = 1', [season - 1])[0];
  if (!league.length) {
    // primera temporada: los que la juegan de verdad (campeón de liga, subcampeón de Copa, campeón de Copa y segundo)
    const l1 = db.rows<{ id: number; short: string }>('SELECT id, short FROM club WHERE comp_id = 1 ORDER BY level DESC, id');
    const real = ['FCB', 'ATM', 'RSO', 'RMA'].map((s) => l1.find((c) => c.short === s)?.id);
    return real.every((x) => x !== undefined) ? (real as number[]) : l1.slice(0, 4).map((c) => c.id);
  }
  const cw = fin ? win(fin) : undefined, cl = fin ? lose(fin) : undefined, out: number[] = [];
  const next = () => league.find((id) => !out.includes(id) && id !== cw && id !== cl)!;
  // orden: campeón de liga, subcampeón de Copa, campeón de Copa, segundo de liga
  out[0] = league[0]!;
  const taken = (id: number | undefined) => id === undefined || out.includes(id);
  out[2] = taken(cw) ? next() : cw!;
  out[3] = league[1] !== undefined && !out.includes(league[1]) ? league[1] : next();
  out[1] = taken(cl) ? next() : cl!;
  return out;
}

const ins = (db: Db, season: number, comp: number, round: number, day: number, h: number, a: number, rng: Rng, label: string) =>
  db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,?)', [season, comp, round, day, h, a, Math.floor(rng.next() * 2 ** 31), label]);
const ensure = (db: Db, id: number, code: string, name: string, short: string, kind: string, country: string | null) => {
  if (!db.rows('SELECT 1 FROM competition WHERE id = ?', [id]).length) db.exec('INSERT INTO competition (id, code, name, short, kind, tier, country) VALUES (?,?,?,?,?,0,?)', [id, code, name, short, kind, country]);
};
export const superName = (country: string, es: string) => ({ Spain: 'Supercopa de España', England: 'Community Shield', Germany: 'Supercopa de Alemania', Italy: 'Supercopa de Italia', France: 'Trofeo de Campeones' })[country] ?? `Supercopa de ${es}`;

/** Supercopas y copas de fuera de una temporada (`from`: el día en el que se está, si la temporada ya ha empezado). */
export function buildCups(db: Db, season: number, seed: number, from = 0) {
  const w = getWorld(db), rng = new Rng(mixSeed(seed, season * 57 + 3));
  if (w.country && !db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = ?', [season, SUPER]).length) {
    const t = superTeams(db, season);
    ensure(db, SUPER, 'SUP', superName(w.country, w.countryEs), 'Supercopa', 'super', w.country);
    if (w.country === 'Spain' && t.length === 4 && from < SUPER_DAYS[0]! - 5) {
      ins(db, season, SUPER, 1, SUPER_DAYS[0]!, t[0]!, t[1]!, rng, 'Semifinal');
      ins(db, season, SUPER, 1, SUPER_DAYS[0]!, t[2]!, t[3]!, rng, 'Semifinal');
      // su jornada de ese fin de semana se juega más tarde
      db.exec(`UPDATE fixture SET day = ? WHERE season = ? AND comp_id = 1 AND played = 0 AND day BETWEEN ? AND ? AND (home_id IN (${t.join(',')}) OR away_id IN (${t.join(',')}))`, [SUPER_LEAGUE, season, SUPER_DAYS[0]!, SUPER_DAYS[1]! + 1]);
      const me = db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m;
      if (me && t.includes(me)) addNews(db, 'copa', 'Jugarás la Supercopa de España', `En enero, a cuatro. Solo por ir${pay(db, [me], SUPER_PRIZE.go, 'Supercopa').replace(' Entran', ' entran')}`);
      pay(db, t.filter((x) => x !== me), SUPER_PRIZE.go, 'Supercopa');
    } else if (w.country !== 'Spain' && t.length >= 2 && from < 7 && db.rows('SELECT 1 FROM history WHERE season = ? AND comp_id = 1', [season - 1]).length) ins(db, season, SUPER, 2, 7, t[0]!, t[2]!, rng, 'Final');
  }
  // Supercopa de Europa: campeón de Champions contra campeón de la Europa League
  if (db.rows('SELECT 1 FROM competition WHERE id = 10').length && from < EURO_SUPER_DAY && !db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = ?', [season, EURO_SUPER]).length) {
    ensure(db, EURO_SUPER, 'USC', 'Supercopa de Europa', 'Superc. Europa', 'super', null);
    const a = euroKing(db, 10, season - 1), b = euroKing(db, 11, season - 1);
    if (a && b && a !== b) ins(db, season, EURO_SUPER, 2, EURO_SUPER_DAY, a, b, rng, 'Final');
  }
  // copas de los demás países con liga completa
  const leagues = db.rows<{ country: string; id: number }>("SELECT country, MIN(id) AS id FROM competition WHERE kind = 'foreign' AND country IS NOT NULL GROUP BY country ORDER BY id");
  leagues.forEach((l) => {
    const id = 300 + (l.id - 100);
    if (id >= 400 || from > CUP_DAYS[1]! || db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = ?', [season, id]).length) return;
    const clubs = db.rows<{ id: number }>("SELECT c.id FROM club c JOIN competition k ON k.id = c.comp_id WHERE k.kind = 'foreign' AND k.country = ? ORDER BY c.level, c.id", [l.country]).map((c) => c.id);
    if (clubs.length < 16) return;
    const [name, short] = cupOf(l.country);
    ensure(db, id, `C${l.id}`, name, short, 'fcup', l.country);
    let B = 16;
    while (B * 2 <= clubs.length) B *= 2;
    B = Math.min(B, 16);
    const pre = Math.min(clubs.length, 2 * (clubs.length - B)), first = clubs.length > B ? rng.shuffle(clubs.slice(0, pre)) : [];
    const byes = clubs.slice(pre);
    // con muchos equipos, los que sobran del cuadro caen ya en la previa
    while (first.length / 2 + byes.length > B) first.splice(0, 2);
    for (let i = 0; i + 1 < first.length; i += 2) ins(db, season, id, 1, CUP_DAYS[1]!, first[i]!, first[i + 1]!, rng, 'Ronda previa');
    setSetting(db, `fcup_bye_${id}_${season}`, JSON.stringify(byes));
    if (!first.length) draw(db, season, id, 2, rng.shuffle([...byes]), rng);
  });
  ensureWorldClubs(db, season, seed);
  buildWorldCups(db, season, seed, from);
}
const FR: [string, number][] = [['Ronda previa', CUP_DAYS[1]!], ['Octavos', CUP_DAYS[2]!], ['Cuartos', CUP_DAYS[3]!], ['Semifinales', CUP_DAYS[4]!], ['Final', CUP_DAYS[5]!]];
const draw = (db: Db, season: number, id: number, r: number, t: number[], rng: Rng) => { for (let i = 0; i + 1 < t.length; i += 2) ins(db, season, id, r, FR[r - 1]![1], t[i]!, t[i + 1]!, rng, FR[r - 1]![0]); };

/** Tras cada día de partidos: finales y rondas siguientes. */
export function cupsProgress(db: Db, u: { season: number; seed: number; user_club_id: number | null }) {
  const S = u.season, me = u.user_club_id;
  worldCupsProgress(db, u);
  const last = db.rows<{ comp_id: number; r: number; left: number }>('SELECT comp_id, MAX(round) AS r, SUM(played = 0) AS left FROM fixture WHERE season = ? AND (comp_id IN (8, 9) OR comp_id >= 300) GROUP BY comp_id', [S]);
  for (const c of last) {
    if (Number(c.left) || getSetting(db, champKey(c.comp_id, S))) continue;
    const rng = new Rng(mixSeed(u.seed, S * 100 + c.comp_id + c.r));
    const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND round = ? ORDER BY id', [S, c.comp_id, c.r]);
    const w = fx.map(win), name = db.rows<{ name: string }>('SELECT name FROM competition WHERE id = ?', [c.comp_id])[0]!.name;
    if (isSuper(c.comp_id)) {
      if (c.r === 1) {
        ins(db, S, SUPER, 2, SUPER_DAYS[1]!, w[0]!, w[1]!, rng, 'Final');
        const cash = pay(db, fx.map(lose), SUPER_PRIZE.semi, 'Supercopa');
        if (me && fx.some((f) => f.home_id === me || f.away_id === me)) addNews(db, 'copa', w.includes(me) ? '¡A la final de la Supercopa!' : 'Fuera de la Supercopa en semifinales', w.includes(me) ? 'Se juega en cuatro días.' : `Toca pensar en la liga.${cash}`);
        continue;
      }
      const f = fx[0]!, eu = c.comp_id === EURO_SUPER, ch = win(f);
      setSetting(db, champKey(c.comp_id, S), String(ch));
      if (eu) pay(db, [f.home_id, f.away_id].filter((x) => x !== me), EURO_SUPER_PRIZE.go, name);
      const mine = me === f.home_id || me === f.away_id ? pay(db, [me!], eu ? EURO_SUPER_PRIZE.go + (ch === me ? EURO_SUPER_PRIZE.win : 0) : ch === me ? SUPER_PRIZE.win : SUPER_PRIZE.final, name) : '';
      if (!eu) { if (ch !== me) pay(db, [ch], SUPER_PRIZE.win, name); if (lose(f) !== me) pay(db, [lose(f)], SUPER_PRIZE.final, name); }
      addNews(db, 'titulo', `${nameOf(db, ch)}, campeón de la ${name}`, ch === me ? `¡Un título más para la vitrina!${mine}` : mine ? `No pudo ser.${mine}` : `Ganó la final al ${nameOf(db, lose(f))}.`);
      continue;
    }
    if (c.r === 5) { setSetting(db, champKey(c.comp_id, S), String(w[0])); continue; }
    const pool = c.r === 1 ? [...w, ...(JSON.parse(getSetting(db, `fcup_bye_${c.comp_id}_${S}`) ?? '[]') as number[])] : w;
    draw(db, S, c.comp_id, c.r + 1, rng.shuffle([...pool]), rng);
  }
}
/** Dónde se juega una final en campo neutral. */
export const superPlace = (comp: number) => (comp === EURO_SUPER || comp > 9 ? 'Sede neutral' : 'Final a cuatro, en sede neutral');
