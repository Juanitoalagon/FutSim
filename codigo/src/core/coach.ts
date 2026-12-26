/**
 * Entrenadores: el tuyo (el que hace la táctica, los cambios y te aconseja) y los del resto de clubes.
 * Con datos reales cada club trae su entrenador real; los libres del mercado son inventados.
 */
import { makeName, pickNationality } from './names';
import { Rng } from './rng';
import { type Db, transaction } from './schema';
import { addNews } from './news';
import { FORMATION_NAMES } from './tactics';

export interface CoachStyle {
  formation: string;
  press: number;
  line: number;
  passing: number;
  tempo: number;
  width: number;
}
export interface CoachRow {
  id: number;
  name: string;
  nationality: string;
  birth_year: number;
  tactics: number;
  motivation: number;
  development: number;
  formation: string;
  style: string;
  club_id: number | null;
  wage: number;
  contract_end: number;
  origin: string;
}
export const coachOverall = (c: Pick<CoachRow, 'tactics' | 'motivation' | 'development'>) => Math.round(c.tactics * 0.45 + c.motivation * 0.3 + c.development * 0.25);

/** Formación de EA FC → la más parecida del juego. */
export function mapFormation(f: string | undefined | null): string {
  if (!f) return '4-4-2';
  const t = f.trim();
  if (FORMATION_NAMES.includes(t)) return t;
  const M: Record<string, string> = {
    '4-2-1-3': '4-2-3-1', '4-3-2-1': '4-3-3', '4-5-1': '4-1-4-1', '4-4-1-1': '4-4-2', '4-2-2-2': '4-4-2', '4-1-2-1-2': '4-4-2 rombo', '4-1-3-2': '4-4-2 rombo',
    '4-2-4': '4-4-2', '3-1-4-2': '3-5-2', '3-4-1-2': '3-5-2', '5-2-1-2': '5-3-2', '5-2-3': '3-4-3', '4-3-3 (2)': '4-3-3', '4-3-3 (4)': '4-3-3', '4-1-2-3': '4-3-3', '4-2-3-1 (2)': '4-2-3-1',
    '3-4-2-1': '3-4-2-1', '3-5-1-1': '3-5-2', '5-4-1 diamond': '5-4-1',
  };
  if (M[t]) return M[t]!;
  const d = t.replace(/[^0-9-]/g, '');
  if (M[d]) return M[d]!;
  if (d.startsWith('5')) return '5-3-2';
  if (d.startsWith('3')) return '3-5-2';
  return '4-3-3';
}

/** Estilo de la casa desde los datos de EA FC (plan de juego, presión y altura de la línea). */
export function styleFromEa(t: { formation?: string | null; buildUp?: string | null; defApproach?: string | null; lineHeight?: number | null }): CoachStyle {
  const b = (t.buildUp ?? '').toLowerCase();
  const d = (t.defApproach ?? '').toLowerCase();
  const passing = b.includes('short') ? 30 : b.includes('long') ? 75 : b.includes('counter') ? 60 : 48;
  const tempo = b.includes('counter') ? 68 : b.includes('short') ? 45 : 55;
  const press = d.includes('high') || d.includes('aggress') ? 70 : d.includes('deep') || d.includes('low') ? 32 : 50;
  const line = t.lineHeight ? Math.round(Math.max(20, Math.min(85, t.lineHeight))) : press;
  return { formation: mapFormation(t.formation), press, line, passing, tempo, width: 55 };
}

export function genCoachRatings(rng: Rng, quality: number) {
  const q = Math.max(30, Math.min(95, quality));
  const r = () => Math.round(Math.max(25, Math.min(97, q + (rng.next() - 0.5) * 22)));
  return { tactics: r(), motivation: r(), development: r() };
}
export function coachWage(overall: number): number {
  return Math.max(150000, Math.round(3e5 * Math.exp((overall - 55) * 0.075) / 5e4) * 5e4);
}

export function insertCoach(db: Db, c: Omit<CoachRow, 'id'>): number {
  db.exec('INSERT INTO coach (name, nationality, birth_year, tactics, motivation, development, formation, style, club_id, wage, contract_end, origin) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [
    c.name, c.nationality, c.birth_year, c.tactics, c.motivation, c.development, c.formation, c.style, c.club_id, c.wage, c.contract_end, c.origin,
  ]);
  const id = Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
  if (c.club_id) db.exec('UPDATE club SET coach_id = ? WHERE id = ?', [id, c.club_id]);
  return id;
}

/** Un entrenador inventado. */
export function genCoach(rng: Rng, quality: number, season: number, style: CoachStyle, clubId: number | null, nat?: string): Omit<CoachRow, 'id'> {
  const n = nat ?? pickNationality(rng, 1.2);
  const r = genCoachRatings(rng, quality);
  return { name: makeName(rng, n, new Set()), nationality: n, birth_year: season - rng.int(36, 66), ...r, formation: style.formation, style: JSON.stringify(style), club_id: clubId, wage: coachWage(coachOverall(r)), contract_end: season + rng.int(1, 3), origin: 'generado' };
}

/** Bolsa de entrenadores libres para el mercado. */
export function seedFreeCoaches(db: Db, rng: Rng, season: number, n = 24) {
  const forms = ['4-3-3', '4-2-3-1', '4-4-2', '3-5-2', '4-1-4-1', '3-4-3', '5-3-2', '4-4-2 rombo'];
  for (let i = 0; i < n; i++) {
    const q = 45 + rng.next() * 35;
    const st: CoachStyle = { formation: rng.pick(forms), press: rng.int(30, 75), line: rng.int(30, 75), passing: rng.int(25, 75), tempo: rng.int(35, 70), width: rng.int(40, 65) };
    insertCoach(db, genCoach(rng, q, season, st, null));
  }
}

export function coachOf(db: Db, clubId: number): CoachRow | null {
  return db.rows<CoachRow>('SELECT * FROM coach WHERE club_id = ? LIMIT 1', [clubId])[0] ?? null;
}
export function coachStyle(c: CoachRow | null): CoachStyle | null {
  if (!c) return null;
  try {
    return JSON.parse(c.style) as CoachStyle;
  } catch {
    return null;
  }
}

/** Partidas antiguas o ficticias: cada club recibe un entrenador inventado acorde a su nivel. */
export function ensureCoaches(db: Db, seed: number, season: number) {
  const missing = db.rows<{ id: number; level: number; kits: string }>('SELECT id, level, kits FROM club WHERE comp_id != 16 AND id NOT IN (SELECT club_id FROM coach WHERE club_id IS NOT NULL)');
  if (!missing.length && db.rows('SELECT 1 FROM coach WHERE club_id IS NULL LIMIT 1').length) return;
  const rng = new Rng(seed ^ 0x51ed);
  transaction(db, () => {
    for (const c of missing) {
      let st: CoachStyle = { formation: '4-3-3', press: 50, line: 50, passing: 50, tempo: 50, width: 50 };
      try {
        const s = JSON.parse(c.kits).style;
        if (s) st = { ...st, ...s };
      } catch { /* sin estilo */ }
      insertCoach(db, genCoach(rng, 40 + (c.level - 60) * 1.6 + rng.next() * 10, season, st, c.id, 'ES'));
    }
    if (!db.rows('SELECT 1 FROM coach WHERE club_id IS NULL LIMIT 1').length) seedFreeCoaches(db, rng, season);
  });
}

/** Coste de contratar a un entrenador: libre = nada; con contrato = indemnización a su club. */
export function coachFee(c: CoachRow, season: number): number {
  if (!c.club_id) return 0;
  return Math.round((c.wage * Math.max(1, c.contract_end - season) * 0.8) / 5e4) * 5e4;
}

export function hireCoach(db: Db, userClub: number, coachId: number, season: number): { ok: boolean; msg: string } {
  const c = db.rows<CoachRow>('SELECT * FROM coach WHERE id = ?', [coachId])[0];
  if (!c) return { ok: false, msg: 'Ese entrenador ya no está disponible.' };
  if (c.club_id === userClub) return { ok: false, msg: 'Ya es tu entrenador.' };
  const fee = coachFee(c, season);
  const club = db.rows<{ budget: number; name: string }>('SELECT budget, name FROM club WHERE id = ?', [userClub])[0]!;
  if (fee > club.budget) return { ok: false, msg: `Su club pide ${Math.round(fee / 1e5) / 10} M€ y no llega el presupuesto.` };
  const old = coachOf(db, userClub);
  transaction(db, () => {
    if (old) {
      // el anterior queda libre (y su sitio en el otro club lo ocupa un interino)
      db.exec('UPDATE coach SET club_id = NULL WHERE id = ?', [old.id]);
    }
    if (c.club_id) {
      const other = c.club_id;
      db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [fee, other]);
      // el club que pierde a su entrenador contrata al mejor libre que pueda
      const repl = db.rows<CoachRow>('SELECT * FROM coach WHERE club_id IS NULL AND id != ? ORDER BY (tactics * 0.45 + motivation * 0.3 + development * 0.25) DESC LIMIT 1', [old?.id ?? -1])[0];
      if (repl) db.exec('UPDATE coach SET club_id = ?, contract_end = ? WHERE id = ?', [other, season + 2, repl.id]);
      db.exec('UPDATE club SET coach_id = ? WHERE id = ?', [repl?.id ?? null, other]);
    }
    db.exec('UPDATE coach SET club_id = ?, contract_end = ? WHERE id = ?', [userClub, Math.max(c.contract_end, season + 2), c.id]);
    db.exec('UPDATE club SET coach_id = ?, budget = budget - ? WHERE id = ?', [c.id, fee, userClub]);
    db.exec('UPDATE club SET assistant = ? WHERE id = ?', [JSON.stringify({ name: c.name, quality: Math.round(coachOverall(c) / 20) }), userClub]);
    addNews(db, 'entrenador', `${c.name}, nuevo entrenador del ${club.name}`, `${old ? `${old.name} deja el banquillo. ` : ''}Táctica ${c.tactics}, motivación ${c.motivation}, desarrollo de jóvenes ${c.development}. Prefiere el ${c.formation}.`);
  });
  return { ok: true, msg: `${c.name} es tu nuevo entrenador.` };
}
