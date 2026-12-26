/**
 * Tu propio club: nombre, escudo de colores, estadio y plantilla de salida. Ocupa la plaza de otro equipo de la
 * liga que elijas (que baja a las categorías inferiores con toda su gente) y empieza a competir desde el primer día.
 */
import type { Pos } from './attributes';
import type { Kit } from './clubs';
import { ensureCoaches } from './coach';
import { chooseClub } from './game';
import { genSquad, marketWage } from './generate';
import { nationCode } from './importer';
import { addNews } from './news';
import { Rng, mixSeed } from './rng';
import { getWorld } from './worldcfg';
import { type Db, transaction } from './schema';
import { type Universe, type PlayerRow, getClub } from './season';
import { FORMATION_NAMES } from './tactics';
import { assignShirts, insertPlayer, wageBudgetFor } from './world';

export interface NewClub {
  name: string;
  short: string;
  city: string;
  stadium: string;
  capacity: number;
  home: Kit;
  away: Kit;
  /** Club cuya plaza ocupas. */
  replace: number;
  /** Cómo de buena es la plantilla de salida. */
  squad: 'humilde' | 'media' | 'fuerte' | 'heredar';
  /** Dinero del dueño. */
  money: 'justo' | 'normal' | 'rico';
  formation: string;
}
export const SQUADS: Record<NewClub['squad'], string> = { humilde: 'Humilde: de lo peor de la liga', media: 'Media: de mitad de tabla', fuerte: 'Fuerte: para luchar arriba', heredar: 'Quedarme con la plantilla del equipo que se va' };

export function checkClub(c: Partial<NewClub>): string | null {
  const name = (c.name ?? '').trim(), short = (c.short ?? '').trim();
  if (name.length < 3 || name.length > 28) return 'El nombre, entre 3 y 28 letras.';
  if (!/^[\p{L}\d]{2,4}$/u.test(short)) return 'La abreviatura, de 2 a 4 letras.';
  if (!(c.stadium ?? '').trim()) return 'Ponle nombre al estadio.';
  return null;
}

export function createClub(db: Db, c: NewClub): { id: number } {
  const bad = checkClub(c);
  if (bad) throw new Error(bad);
  const u = db.rows<Universe>('SELECT * FROM universe LIMIT 1')[0]!;
  const old = getClub(db, c.replace) as ReturnType<typeof getClub> & { country: string | null };
  if (!old || ![1, 2, 4, 6].includes(old.comp_id) || (old.comp_id > 2 && !getWorld(db).third)) throw new Error('Elige un equipo de tu liga para ocupar su plaza.');
  const name = c.name.trim(), short = c.short.trim().toUpperCase();
  if (db.rows('SELECT 1 FROM club WHERE LOWER(name) = LOWER(?)', [name]).length) throw new Error('Ya hay un club con ese nombre.');
  const comp = old.comp_id, rng = new Rng(mixSeed(u.seed, 90210));
  const levels = db.rows<{ level: number }>('SELECT level FROM club WHERE comp_id = ? ORDER BY level', [comp]).map((r) => r.level);
  const at = (q: number) => levels[Math.round((levels.length - 1) * q)]!;
  const level = c.squad === 'heredar' ? old.level : c.squad === 'humilde' ? at(0) - 1 : c.squad === 'media' ? at(0.45) : at(0.82);
  const pool = getWorld(db).third ? 7 : 4;
  transaction(db, () => {
    // el que se va, con otro número de club: el calendario se queda para ti
    if (!db.rows('SELECT 1 FROM competition WHERE id = ?', [pool]).length) db.exec("INSERT INTO competition (id, code, name, short, kind, tier, country) VALUES (4, 'L3', 'Categorías inferiores', 'Inferior', 'pool', 3, ?)", [old.country]);
    const cols = db.rows<{ name: string }>('PRAGMA table_info(club)').map((r) => r.name).filter((k) => k !== 'id' && k !== 'comp_id');
    db.exec(`INSERT INTO club (comp_id, ${cols.join(',')}) SELECT ${pool}, ${cols.join(',')} FROM club WHERE id = ?`, [old.id]);
    const gone = Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
    if (c.squad !== 'heredar') db.exec('UPDATE player SET club_id = ? WHERE club_id = ?', [gone, old.id]);
    if (c.squad !== 'heredar') db.exec('UPDATE player SET loan_from = ? WHERE loan_from = ?', [gone, old.id]);
    db.exec('UPDATE coach SET club_id = ? WHERE club_id = ?', [gone, old.id]);
    // si jugaba en Europa, su sitio allí sigue siendo suyo
    db.exec('UPDATE fixture SET home_id = ? WHERE home_id = ? AND comp_id BETWEEN 8 AND 14', [gone, old.id]);
    db.exec('UPDATE fixture SET away_id = ? WHERE away_id = ? AND comp_id BETWEEN 8 AND 14', [gone, old.id]);
    const wb = Math.round(wageBudgetFor(level, comp === 1 ? 1 : 2) * { justo: 0.85, normal: 1.05, rico: 1.45 }[c.money]);
    const cash = Math.round(2.2e6 * Math.exp((level - 65) * 0.16) * { justo: 0.5, normal: 1.4, rico: 7 }[c.money] / 1e5) * 1e5;
    const style = { formation: FORMATION_NAMES.includes(c.formation) ? c.formation : '4-3-3', press: 50, line: 50, passing: 50, tempo: 50, width: 55 };
    db.exec('UPDATE club SET name = ?, full = ?, short = ?, city = ?, stadium = ?, capacity = ?, level = ?, budget = ?, wage_budget = ?, kits = ?, tactic = NULL, assistant = NULL, aliases = ?, ext_id = NULL, coach_id = NULL, prestige = NULL, rival = NULL, xi = NULL, custom = 1 WHERE id = ?', [
      name, name, short, c.city.trim() || 'Tu ciudad', c.stadium.trim(), Math.max(1500, Math.round(c.capacity)), level, cash, wb, JSON.stringify({ home: c.home, away: c.away, style }), JSON.stringify([name]), old.id,
    ]);
    if (c.squad !== 'heredar') {
      const used = new Set(db.rows<{ name: string }>('SELECT name FROM player').map((r) => r.name));
      const nat = old.country ? nationCode(old.country) : 'ES';
      for (const g of genSquad(rng, level, u.season, used, 1.2, nat)) insertPlayer(db, { ...g, wage: marketWage(g.ovr, u.season - g.birth_year, level) }, old.id, u.season, level, null, rng.int(1, 4));
      // un par de chavales con futuro para ilusionarse
      const kids = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? ORDER BY birth_year DESC LIMIT 3', [old.id]);
      for (const k of kids) db.exec('UPDATE player SET pot = MAX(pot, ?) WHERE id = ?', [Math.min(90, k.ovr + rng.int(12, 19)), k.id]);
    }
    db.exec('UPDATE player SET shirt = NULL WHERE club_id = ?', [old.id]);
    assignShirts(db, old.id);
    // el sueldo que ya se paga tiene que caber
    db.exec('UPDATE club SET wage_budget = MAX(wage_budget, COALESCE((SELECT CAST(SUM(wage) * 1.08 AS INTEGER) FROM player WHERE club_id = club.id AND retired = 0), 0)) WHERE id = ?', [old.id]);
    ensureCoaches(db, rng.int(1, 1e9), u.season);
    db.exec('UPDATE coach SET formation = ?, style = ? WHERE club_id = ?', [style.formation, JSON.stringify(style), old.id]);
  });
  chooseClub(db, old.id);
  addNews(db, 'bienvenida', `Nace el ${name}`, `Ocupa la plaza del ${old.name}. A partir de aquí, la historia la escribes tú.`);
  return { id: old.id };
}
export type { Pos };
