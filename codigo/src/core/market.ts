/** Mercado: fichajes, ventas, renovaciones y movimientos de la IA. */
import { type Pos, POS_LINE } from './attributes';
import { marketValue, marketWage } from './generate';
import { addNews } from './news';
import { Rng } from './rng';
import { type Db, transaction } from './schema';
import { SEASON_END_DAY, windowOpen } from './world';
import type { PlayerRow } from './season';

const posOf = (p: { positions: string }) => p.positions.split(',')[0] as Pos;
const fmtM = (x: number) => (x >= 1e6 ? `${(x / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 1 })} M€` : `${Math.round(x / 1e3)} mil €`);

interface ClubLite {
  id: number;
  name: string;
  short: string;
  level: number;
  budget: number;
  wage_budget: number;
  comp_id: number;
}
const club = (db: Db, id: number) => db.rows<ClubLite>('SELECT id, name, short, level, budget, wage_budget, comp_id FROM club WHERE id = ?', [id])[0]!;
const uni = (db: Db) => db.rows<{ season: number; day: number; user_club_id: number | null }>('SELECT season, day, user_club_id FROM universe LIMIT 1')[0]!;
export function wagesOf(db: Db, clubId: number): number {
  return Number(db.rows<{ w: number | null }>('SELECT SUM(wage) AS w FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [clubId])[0]!.w ?? 0);
}

type LoanCols = { loan_from?: number | null; loan_ext?: string | null };
/** Está cedido (aquí o fuera): su club no puede venderlo y el que lo tiene tampoco. */
export const onLoan = (p: PlayerRow) => !!((p as LoanCols).loan_from || (p as LoanCols).loan_ext);
/** Jugadores disponibles en un club (sin contar los que tiene cedidos fuera). */
const squadSize = (db: Db, clubId: number) => Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [clubId])[0]!.n);
/** Por debajo de esto no se puede llenar convocatoria. */
export const MIN_SQUAD = 16;
export const MAX_SQUAD = 32;
export const MAX_LOANS_IN = 5;

/** Cuánto pide el club por su jugador (según lo importante que es para ellos). */
export function askingFee(db: Db, p: PlayerRow): number {
  if (!p.club_id) return 0;
  const c = club(db, p.club_id);
  const age = uni(db).season - p.birth_year;
  const v = marketValue(p.ovr, p.pot, age, posOf(p));
  const importance = Math.max(0, Math.min(1, (p.ovr - c.level + 4) / 10));
  const years = Math.max(0, p.contract_end - uni(db).season);
  return Math.round((v * (1.05 + importance * 0.7) * (years <= 0 ? 0.25 : years === 1 ? 0.75 : 1)) / 5e4) * 5e4;
}
/** Sueldo que pide para venir a tu club. */
export function wageDemand(db: Db, p: PlayerRow, toClub: number): number {
  const c = club(db, toClub);
  const age = uni(db).season - p.birth_year;
  const base = marketWage(p.ovr, age, c.level);
  return Math.max(Math.round(base * 1.05 / 5e3) * 5e3, Math.round(p.wage * 1.1 / 5e3) * 5e3);
}
/** ¿Le interesa venir? (nivel del club, categoría y minutos que tendría). */
export function interest(db: Db, p: PlayerRow, toClub: number): { ok: boolean; why: string } {
  const c = club(db, toClub);
  const from = p.club_id ? club(db, p.club_id) : null;
  let score = 1 - Math.max(0, p.ovr - (c.level + 6)) * 0.14;
  const lower = !!from && uCompRank(from.comp_id) < uCompRank(c.comp_id);
  if (lower) score -= 0.3;
  if (from && from.level > c.level + 4) score -= 0.2;
  if (score >= 0.45) return { ok: true, why: '' };
  return { ok: false, why: lower ? 'No quiere bajar de categoría.' : 'Tu club no le parece un paso adelante.' };
}

export interface OfferResult {
  ok: boolean;
  msg: string;
  counterFee?: number;
  counterWage?: number;
}

export function buyPlayer(db: Db, pid: number, fee: number, wage: number, years: number): OfferResult {
  const u = uni(db);
  if (!u.user_club_id) return { ok: false, msg: 'No diriges ningún club.' };
  if (!windowOpen(u.day)) return { ok: false, msg: 'El mercado está cerrado (abre en verano y en enero).' };
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id === u.user_club_id) return { ok: false, msg: 'Jugador no válido.' };
  if (onLoan(p)) return { ok: false, msg: `${p.short} está cedido: no se puede fichar hasta que acabe la temporada.` };
  const me = club(db, u.user_club_id);
  if (squadSize(db, me.id) >= MAX_SQUAD) return { ok: false, msg: `Tienes ${MAX_SQUAD} jugadores, el máximo. Vende, cede o libera a alguien.` };
  const it = interest(db, p, me.id);
  if (!it.ok) return { ok: false, msg: `${p.short} no quiere venir. ${it.why}` };
  const ask = askingFee(db, p);
  if (fee > me.budget) return { ok: false, msg: `No tienes presupuesto: te quedan ${fmtM(me.budget)}.` };
  if (p.club_id && fee < ask) {
    if (fee < ask * 0.8) return { ok: false, msg: `${club(db, p.club_id).name} rechaza la oferta. Piden ${fmtM(ask)}.`, counterFee: ask };
    const mid = Math.round(((fee + ask) / 2) / 5e4) * 5e4;
    return { ok: false, msg: `${club(db, p.club_id).name} contraoferta: ${fmtM(mid)}.`, counterFee: mid };
  }
  const demand = wageDemand(db, p, me.id);
  if (wage < demand) {
    if (wage < demand * 0.85) return { ok: false, msg: `${p.short} quiere al menos ${fmtM(demand)} al año.`, counterWage: demand };
    return { ok: false, msg: `${p.short} acepta si subes a ${fmtM(Math.round((wage + demand) / 2 / 5e3) * 5e3)} al año.`, counterWage: Math.round((wage + demand) / 2 / 5e3) * 5e3 };
  }
  if (wagesOf(db, me.id) + wage > me.wage_budget * 1.08) return { ok: false, msg: `Te pasas del límite salarial (${fmtM(me.wage_budget)}). Vende o libera a alguien.` };
  transaction(db, () => {
    const from = p.club_id;
    db.exec('UPDATE player SET club_id = ?, wage = ?, contract_end = ?, shirt = NULL, listed = 0, morale = 75 WHERE id = ?', [me.id, wage, u.season + years, pid]);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [fee, me.id]);
    if (from) db.exec('UPDATE club SET budget = budget + ?, tactic = NULL WHERE id = ?', [fee, from]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [u.season, u.day, pid, from, me.id, fee, from ? 'traspaso' : 'libre']);
    addNews(db, 'fichaje', `Fichado: ${p.name}`, `${fee ? fmtM(fee) : 'Libre'} · ${years} temporadas · ${fmtM(wage)}/año`);
  });
  return { ok: true, msg: `¡${p.name} es nuevo jugador del ${me.name}!` };
}

export function acceptOffer(db: Db, offerId: number, accept: boolean): string {
  const u = uni(db);
  const o = db.rows<{ id: number; player_id: number; from_club: number; fee: number; status: string }>('SELECT * FROM offer WHERE id = ?', [offerId])[0];
  if (!o || o.status !== 'pendiente') return 'La oferta ya no está disponible.';
  if (!accept) {
    db.exec("UPDATE offer SET status = 'rechazada' WHERE id = ?", [offerId]);
    return 'Oferta rechazada.';
  }
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [o.player_id])[0]!;
  const drop = (msg: string) => {
    db.exec("UPDATE offer SET status = 'caducada' WHERE id = ?", [offerId]);
    return msg;
  };
  if (p.club_id !== u.user_club_id) return drop('El jugador ya no es tuyo.');
  if (onLoan(p)) return drop('Está cedido: ahora no se puede vender.');
  if (!windowOpen(u.day)) return drop('El mercado ya ha cerrado: la oferta ha caducado.');
  if (squadSize(db, u.user_club_id!) <= MIN_SQUAD) return `Te quedarías con menos de ${MIN_SQUAD} jugadores. Ficha antes a alguien.`;
  transaction(db, () => {
    const buyer = club(db, o.from_club);
    db.exec('UPDATE player SET club_id = ?, shirt = NULL, listed = 0, wage = ?, contract_end = ? WHERE id = ?', [buyer.id, Math.max(p.wage, marketWage(p.ovr, u.season - p.birth_year, buyer.level)), u.season + 3, p.id]);
    db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [o.fee, u.user_club_id]);
    db.exec('UPDATE club SET budget = MAX(0, budget - ?), tactic = NULL WHERE id = ?', [o.fee, buyer.id]);
    db.exec("UPDATE offer SET status = 'aceptada' WHERE id = ?", [offerId]);
    db.exec("UPDATE offer SET status = 'caducada' WHERE player_id = ? AND status = 'pendiente'", [p.id]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [u.season, u.day, p.id, u.user_club_id, buyer.id, o.fee, 'traspaso']);
    removeFromTactic(db, u.user_club_id!, p.id);
  });
  return `${p.short} vendido por ${fmtM(o.fee)}.`;
}

export function removeFromTactic(db: Db, clubId: number, pid: number) {
  const t = db.rows<{ tactic: string | null }>('SELECT tactic FROM club WHERE id = ?', [clubId])[0]?.tactic;
  if (!t) return;
  const tac = JSON.parse(t);
  for (const s of tac.slots) if (s.pid === pid) s.pid = null;
  tac.bench = tac.bench.filter((x: number) => x !== pid);
  for (const k of ['pk', 'fk', 'ck']) if (tac.takers[k] === pid) tac.takers[k] = null;
  db.exec('UPDATE club SET tactic = ? WHERE id = ?', [JSON.stringify(tac), clubId]);
}

export const releaseCost = (p: { wage: number; contract_end: number }, season: number) => Math.round((p.wage * Math.max(1, p.contract_end - season) * 0.5) / 1e4) * 1e4;
export function releasePlayer(db: Db, pid: number): string {
  const u = uni(db);
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id !== u.user_club_id) return 'Jugador no válido.';
  if (onLoan(p)) return `${p.short} está cedido: no puedes rescindirle.`;
  if (squadSize(db, u.user_club_id!) <= MIN_SQUAD) return `Te quedarías con menos de ${MIN_SQUAD} jugadores. Ficha antes a alguien.`;
  const cost = releaseCost(p, u.season);
  if (cost > club(db, u.user_club_id!).budget) return `La indemnización es de ${fmtM(cost)} y no te llega el presupuesto.`;
  transaction(db, () => {
    db.exec('UPDATE player SET club_id = NULL, shirt = NULL, listed = 0 WHERE id = ?', [pid]);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [cost, u.user_club_id]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [u.season, u.day, pid, u.user_club_id, null, 0, 'rescision']);
    removeFromTactic(db, u.user_club_id!, pid);
  });
  return `${p.short} queda libre. Indemnización: ${fmtM(cost)}.`;
}

export function renewDemand(db: Db, p: PlayerRow): number {
  const u = uni(db);
  return Math.max(p.wage, Math.round(marketWage(p.ovr, u.season - p.birth_year, club(db, p.club_id!).level) * 1.05 / 5e3) * 5e3);
}
export function renew(db: Db, pid: number, wage: number, years: number): OfferResult {
  const u = uni(db);
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id !== u.user_club_id) return { ok: false, msg: 'Jugador no válido.' };
  if (onLoan(p)) return { ok: false, msg: 'Está cedido por otro club: no puedes renovarle.' };
  const age = u.season - p.birth_year;
  if (age >= 33 && years > 2) return { ok: false, msg: 'Con su edad, como mucho dos temporadas.' };
  const d = renewDemand(db, p);
  if (wage < d) return { ok: false, msg: `Pide ${fmtM(d)} al año.`, counterWage: d };
  const me = club(db, p.club_id!);
  if (wage > p.wage && wagesOf(db, me.id) - p.wage + wage > me.wage_budget * 1.08) return { ok: false, msg: `Te pasas del límite salarial (${fmtM(me.wage_budget)}). Vende o libera a alguien.` };
  db.exec('UPDATE player SET wage = ?, contract_end = ?, morale = MIN(100, morale + 8) WHERE id = ?', [wage, u.season + years, pid]);
  return { ok: true, msg: `${p.short} renueva hasta ${u.season + years + 1}.` };
}

export function setListed(db: Db, pid: number, listed: boolean) {
  db.exec('UPDATE player SET listed = ? WHERE id = ? AND loan_from IS NULL AND loan_ext IS NULL', [listed ? 1 : 0, pid]);
}

/* ---------------- cesiones ---------------- */
const uCompRank = (comp: number) => (comp === 1 ? 1 : comp === 2 ? 2 : comp >= 100 ? 1.5 : 3);

/** Clubes que se llevarían cedido a tu jugador (hasta 3): donde tendría minutos. */
export function loanSuitors(db: Db, pid: number): { id: number; name: string; short: string; comp: string; share: number; role: string }[] {
  const u = uni(db);
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id !== u.user_club_id || onLoan(p)) return [];
  const rng = new Rng((pid * 7919 + u.season * 31 + Math.floor(u.day / 7)) >>> 0);
  const l = POS_LINE[posOf(p)];
  // no se refuerza a un rival directo: solo clubes por debajo del tuyo
  const mine = club(db, u.user_club_id!).level;
  const cand = db.rows<ClubLite & { comp: string }>('SELECT c.id, c.name, c.short, c.level, c.budget, c.wage_budget, c.comp_id, k.short AS comp FROM club c JOIN competition k ON k.id = c.comp_id WHERE c.id != ? AND c.comp_id != 4 AND c.level BETWEEN ? AND ? ORDER BY c.id', [u.user_club_id, Math.min(p.ovr - 9, mine - 9), Math.min(p.ovr + 4, mine - 1)]);
  // primero los de tu país
  const pick = rng.shuffle(cand).sort((a, b) => Math.floor(uCompRank(a.comp_id)) - Math.floor(uCompRank(b.comp_id)) || Math.abs(a.level - p.ovr) - Math.abs(b.level - p.ovr));
  const out: ReturnType<typeof loanSuitors> = [];
  for (const c of pick.slice(0, 14)) {
    if (out.length >= 3) break;
    const line = db.rows<{ positions: string; ovr: number }>('SELECT positions, ovr FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL ORDER BY ovr DESC', [c.id]).filter((r) => POS_LINE[posOf(r)] === l);
    const n = l === 0 ? 1 : l === 3 ? 3 : 4;
    const better = line.filter((r) => r.ovr > p.ovr).length;
    if (better >= n + 2 && out.length + (14 - pick.indexOf(c)) > 3) continue;
    out.push({ id: c.id, name: c.name, short: c.short, comp: c.comp, share: Math.max(0.3, Math.min(1, 0.4 + (c.level - 60) * 0.03 + rng.next() * 0.25)), role: better < n ? 'Titular' : better < n + 2 ? 'Rotación' : 'Suplente' });
  }
  return out;
}

/** Cede a un jugador tuyo hasta final de temporada. El otro club paga su parte del sueldo (te lo descuenta del límite). */
export function loanOut(db: Db, pid: number, clubId: number): OfferResult {
  const u = uni(db);
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id !== u.user_club_id) return { ok: false, msg: 'Jugador no válido.' };
  if (!windowOpen(u.day) || u.day >= SEASON_END_DAY) return { ok: false, msg: 'El mercado está cerrado (abre en verano y en enero).' };
  if (onLoan(p)) return { ok: false, msg: 'Ya está cedido.' };
  if (p.contract_end <= u.season) return { ok: false, msg: 'Le queda menos de un año de contrato: renuévalo antes de cederlo.' };
  if (squadSize(db, u.user_club_id!) <= MIN_SQUAD) return { ok: false, msg: `Te quedarías con menos de ${MIN_SQUAD} jugadores.` };
  const s = loanSuitors(db, pid).find((x) => x.id === clubId);
  if (!s) return { ok: false, msg: 'Ese club ya no está interesado.' };
  transaction(db, () => {
    const paid = Math.round((p.wage * s.share * Math.max(0.3, 1 - u.day / 330)) / 5e3) * 5e3;
    db.exec('UPDATE player SET club_id = ?, loan_from = ?, shirt = NULL, listed = 0 WHERE id = ?', [clubId, u.user_club_id, pid]);
    db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [paid, u.user_club_id]);
    db.exec('UPDATE club SET tactic = NULL WHERE id = ?', [clubId]);
    db.exec("UPDATE offer SET status = 'caducada' WHERE player_id = ? AND status = 'pendiente'", [pid]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [u.season, u.day, pid, u.user_club_id, clubId, 0, 'cesion']);
    removeFromTactic(db, u.user_club_id!, pid);
    addNews(db, 'cesion', `${p.short}, cedido al ${s.name}`, 'Vuelve a final de temporada. Si juega, crecerá más que en tu banquillo.');
  });
  return { ok: true, msg: `${p.short} se va cedido al ${s.name} hasta final de temporada.` };
}

/** ¿Lo cederían? Solo suplentes o jóvenes; se paga el sueldo y un pequeño canon. */
export function loanTerms(db: Db, p: PlayerRow): { ok: boolean; why: string; fee: number; wage: number } {
  const u = uni(db);
  const no = (why: string) => ({ ok: false, why, fee: 0, wage: p.wage });
  if (!u.user_club_id || !p.club_id || p.club_id === u.user_club_id) return no('');
  if (onLoan(p)) return no('Ya está cedido.');
  const c = club(db, p.club_id);
  const age = u.season - p.birth_year;
  const line = db.rows<{ positions: string; ovr: number }>('SELECT positions, ovr FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL AND id != ? AND ovr >= ?', [c.id, p.id, p.ovr]).filter((r) => POS_LINE[posOf(r)] === POS_LINE[posOf(p)]).length;
  const starters = POS_LINE[posOf(p)] === 0 ? 1 : POS_LINE[posOf(p)] === 3 ? 3 : 4;
  if (line < starters) return no(`El ${c.name} no lo cede: es importante para ellos.`);
  if (age > 23 && line < starters + 2 && !p.listed) return no(`El ${c.name} cuenta con él y no quiere cederlo.`);
  if (p.contract_end <= u.season) return no('Acaba contrato este año: mejor ficharlo.');
  const it = interest(db, p, u.user_club_id);
  if (!it.ok && age > 22) return no(it.why);
  return { ok: true, why: '', fee: Math.round((p.value * 0.05) / 5e4) * 5e4, wage: p.wage };
}
export function loanIn(db: Db, pid: number): OfferResult {
  const u = uni(db);
  if (!windowOpen(u.day) || u.day >= SEASON_END_DAY) return { ok: false, msg: 'El mercado está cerrado (abre en verano y en enero).' };
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || !u.user_club_id) return { ok: false, msg: 'Jugador no válido.' };
  const t = loanTerms(db, p);
  if (!t.ok) return { ok: false, msg: t.why || 'No es posible.' };
  const me = club(db, u.user_club_id);
  const n = Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM player WHERE club_id = ? AND loan_from IS NOT NULL AND retired = 0', [me.id])[0]!.n);
  if (n >= MAX_LOANS_IN) return { ok: false, msg: `Ya tienes ${MAX_LOANS_IN} cedidos, el máximo.` };
  if (squadSize(db, me.id) >= MAX_SQUAD) return { ok: false, msg: `Tienes ${MAX_SQUAD} jugadores, el máximo.` };
  if (t.fee > me.budget) return { ok: false, msg: `La cesión cuesta ${fmtM(t.fee)} y te quedan ${fmtM(me.budget)}.` };
  if (wagesOf(db, me.id) + p.wage > me.wage_budget * 1.08) return { ok: false, msg: `Su sueldo (${fmtM(p.wage)}) te pasa del límite salarial.` };
  transaction(db, () => {
    db.exec('UPDATE player SET club_id = ?, loan_from = ?, shirt = NULL, listed = 0, morale = 75 WHERE id = ?', [me.id, p.club_id, pid]);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [t.fee, me.id]);
    db.exec('UPDATE club SET budget = budget + ?, tactic = NULL WHERE id = ?', [t.fee, p.club_id]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [u.season, u.day, pid, p.club_id, me.id, t.fee, 'cesion']);
    addNews(db, 'cesion', `${p.name} llega cedido`, `Del ${club(db, p.club_id!).name}, hasta final de temporada.`);
  });
  return { ok: true, msg: `${p.name} llega cedido hasta final de temporada.` };
}

/* ---------------- la IA ---------------- */
interface Lite { id: number; positions: string; ovr: number; pot: number; club_id: number | null; birth_year: number; wage: number; contract_end: number; clevel: number | null; ccomp: number | null }

/** Un día de mercado de la IA: fichajes entre clubes y ofertas por tus jugadores. */
export function aiMarketDay(db: Db, season: number, day: number, rng: Rng) {
  if (!windowOpen(day)) {
    db.exec("UPDATE offer SET status = 'caducada' WHERE status = 'pendiente'");
    return;
  }
  const u = uni(db);
  const all = db.rows<ClubLite>('SELECT id, name, short, level, budget, wage_budget, comp_id FROM club WHERE comp_id != 4 ORDER BY id');
  // más movimiento en verano y en los últimos días de cada mercado
  const late = (day >= 26 && day <= 31) || (day >= 180 && day <= 184) ? 1.8 : 1;
  const heat = (day <= 31 || day >= SEASON_END_DAY ? 1 : 0.55) * late;
  for (const c of all) {
    if (c.id === u.user_club_id || !rng.chance((c.comp_id <= 2 ? 0.075 : c.comp_id >= 100 ? 0.028 : 0.012) * heat)) continue;
    aiSign(db, c, u.user_club_id, season, day, rng);
  }
  if (u.user_club_id) offersForUser(db, all, u.user_club_id, season, day, rng);
  db.exec("UPDATE offer SET status = 'caducada' WHERE status = 'pendiente' AND (season < ? OR day < ?)", [season, day - 10]);
}

/** El club busca mejorar su línea más floja con alguien que pueda pagar. */
function aiSign(db: Db, c: ClubLite, userClub: number | null, season: number, day: number, rng: Rng) {
  const rows = db.rows<{ positions: string; ovr: number }>('SELECT positions, ovr FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL ORDER BY ovr DESC', [c.id]);
  if (rows.length >= 30) return;
  const lines: number[][] = [[], [], [], []];
  for (const r of rows) lines[POS_LINE[posOf(r)]]!.push(r.ovr);
  const START = [1, 4, 3, 3];
  const need = [0, 1, 2, 3].map((l) => {
    const a = lines[l]!, k = START[l]!;
    // media de los titulares de la línea y del primer suplente
    const st = Array.from({ length: k }, (_, i) => a[i] ?? 45);
    return { l, v: st.reduce((x, y) => x + y, 0) / k + (l === 0 ? 2 : 0) + ((a[k] ?? 45) - c.level) * 0.1 + rng.next() * 2 };
  }).sort((a, b) => a.v - b.v)[0]!;
  const posIn = Object.entries(POS_LINE).filter(([, l]) => l === need.l).map(([p]) => p);
  const floor = Math.round(Math.max(need.v, c.level - 3)) + 1;
  const cand = rng.shuffle(db.rows<Lite>(
    `SELECT p.id, p.positions, p.ovr, p.pot, p.club_id, p.birth_year, p.wage, p.contract_end, cl.level AS clevel, cl.comp_id AS ccomp FROM player p LEFT JOIN club cl ON cl.id = p.club_id
     WHERE p.ovr BETWEEN ? AND ? AND p.retired = 0 AND p.loan_from IS NULL AND p.loan_ext IS NULL AND (p.club_id IS NULL OR (p.club_id != ? AND p.club_id != ? AND cl.level <= ?)) AND ? - p.birth_year <= 31
     AND substr(p.positions, 1, instr(p.positions || ',', ',') - 1) IN (${posIn.map(() => '?').join(',')}) ORDER BY p.id`,
    [floor, c.level + 7, c.id, userClub ?? -1, c.level + 2, season, ...posIn],
  ));
  const wages = wagesOf(db, c.id);
  let tried = 0;
  for (const p of cand) {
    if (++tried > 40) break;
    const wage = marketWage(p.ovr, season - p.birth_year, c.level);
    if (wages + wage > c.wage_budget * 1.12) continue;
    const full = p as unknown as PlayerRow;
    const fee = p.club_id ? askingFee(db, full) : 0;
    if (fee > c.budget) continue;
    // nadie se queda sin gente por vender
    if (p.club_id && squadSize(db, p.club_id) <= 19) continue;
    transaction(db, () => {
      db.exec('UPDATE player SET club_id = ?, wage = ?, contract_end = ?, shirt = NULL, listed = 0 WHERE id = ?', [c.id, wage, season + rng.int(2, 4), p.id]);
      db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [fee, c.id]);
      if (p.club_id) db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [fee, p.club_id]);
      db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [season, day, p.id, p.club_id, c.id, fee, p.club_id ? 'traspaso' : 'libre']);
      db.exec('UPDATE club SET tactic = NULL WHERE id IN (?, ?)', [c.id, p.club_id ?? -1]);
    });
    break;
  }
}

/** Ofertas por tus jugadores (más si están en la lista de transferibles), también desde el extranjero. */
function offersForUser(db: Db, all: ClubLite[], me: number, season: number, day: number, rng: Rng) {
  const mine = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? AND retired = 0 AND loan_from IS NULL AND loan_ext IS NULL ORDER BY id', [me]);
  const lvl = club(db, me).level;
  for (const p of mine) {
    const pOffer = p.listed ? 0.16 : p.ovr >= lvl + 3 ? 0.014 : 0.006;
    if (!rng.chance(pOffer)) continue;
    const buyers = all.filter((c) => c.id !== me && c.level >= p.ovr - 6 && c.level <= p.ovr + 8 && c.budget > p.value * (p.listed ? 0.7 : 0.9));
    if (!buyers.length) continue;
    const b = rng.pick(buyers);
    const fee = Math.round((p.value * (0.85 + rng.next() * 0.45) * (p.listed ? 0.95 : 1.2)) / 5e4) * 5e4;
    if (fee > b.budget || fee <= 0) continue;
    if (db.rows("SELECT 1 FROM offer WHERE player_id = ? AND from_club = ? AND status = 'pendiente'", [p.id, b.id]).length) continue;
    db.exec('INSERT INTO offer (season, day, player_id, from_club, fee) VALUES (?,?,?,?,?)', [season, day, p.id, b.id, fee]);
    addNews(db, 'oferta', `Oferta del ${b.name} por ${p.short}`, `Ofrecen ${fmtM(fee)}. Respóndela en Mercado > Ofertas.`);
  }
}
export { fmtM };
