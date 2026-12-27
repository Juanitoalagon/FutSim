/** Mercado: fichajes, ventas, renovaciones y movimientos de la IA. */
import { TAKERS } from './tactics';
import { type Pos, POS_LINE } from './attributes';
import { marketValue, marketWage } from './generate';
import { addNews } from './news';
import { Rng } from './rng';
import { getWorld } from './worldcfg';
import { type Db, transaction } from './schema';
import { SEASON_END_DAY, windowOpen } from './world';
import type { PlayerRow } from './season';
import { book } from './finance';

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
/** Rasgo «de un solo club». */
const loyal = (p: PlayerRow) => /one club player/i.test(String((p as unknown as { styles?: string }).styles ?? ''));
const uni = (db: Db) => db.rows<{ season: number; day: number; user_club_id: number | null }>('SELECT season, day, user_club_id FROM universe LIMIT 1')[0]!;
export function wagesOf(db: Db, clubId: number): number {
  return Number(db.rows<{ w: number | null }>('SELECT SUM(wage) AS w FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [clubId])[0]!.w ?? 0);
}

type LoanCols = { loan_from?: number | null; loan_ext?: string | null };
const isSurplus = (p: PlayerRow) => !!(p as Record<string, unknown>).surplus;
const nextClub = (p: PlayerRow) => (p as Record<string, unknown>).next_club as number | null;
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
  const years = Math.max(0, p.contract_end - uni(db).season);
  // su club no cuenta con él: lo deja salir barato
  if (isSurplus(p)) return Math.round((v * 0.62 * (years <= 0 ? 0.3 : years === 1 ? 0.75 : 1)) / 5e4) * 5e4;
  const importance = Math.max(0, Math.min(1, (p.ovr - c.level + 4) / 10));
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
  if (isSurplus(p)) score += 0.28;
  if (from && from.id !== toClub && loyal(p)) score -= 0.35;
  if (score >= 0.45) return { ok: true, why: '' };
  return { ok: false, why: lower ? 'No quiere bajar de categoría.' : 'Tu club no le parece un paso adelante.' };
}

export interface OfferResult {
  ok: boolean;
  msg: string;
  counterFee?: number;
  counterWage?: number;
  /** Paciencia que les queda (0-4). */
  patience?: number;
}

/* ---------------- negociar ---------------- */
/** Con dos decimales: al regatear, 7,16 y 7,2 no es lo mismo. */
const fmt2 = (x: number) => (x >= 1e6 ? `${(x / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 2 })} M€` : `${Math.round(x / 1e3).toLocaleString('es-ES')} mil €`);
/** Lo que piden ahora mismo, hasta dónde bajarían y la paciencia que les queda. */
interface Nego { fee: number; feeMin: number; wage: number; wageMin: number; patience: number; closed?: number }
const hash = (a: number, b: number) => (Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b + 77, 1597334677)) >>> 0;
const roundTo = (x: number) => { const k = x >= 2e7 ? 1e5 : x >= 2e6 ? 5e4 : x >= 2e5 ? 1e4 : 1e3; return Math.round(x / k) * k; };
export function negoOf(db: Db, p: PlayerRow, kind: 'compra' | 'renovar' | 'julio', fee: number, wage: number): Nego {
  const u = uni(db), r = db.rows<{ season: number; day: number; data: string }>('SELECT season, day, data FROM nego WHERE kind = ? AND player_id = ?', [kind, p.id])[0];
  // a las tres semanas se empieza de cero
  if (r && r.season === u.season && u.day - r.day < 21) return JSON.parse(r.data) as Nego;
  // unos clubes (y jugadores) tienen más margen que otros; quien no juega o acaba contrato, más
  const h = hash(p.id, u.season * 13 + (kind === 'compra' ? 1 : 2));
  const a = (h % 1000) / 1000, b = ((h >>> 12) % 1000) / 1000;
  const soft = (isSurplus(p) || p.listed ? 0.05 : 0) + (p.contract_end <= u.season ? 0.05 : 0);
  const happy = kind === 'renovar' ? (p.morale - 60) / 400 : 0;
  return { fee, feeMin: roundTo(fee * (0.92 - a * 0.14 - soft)), wage, wageMin: Math.max(kind === 'renovar' ? Math.min(p.wage, wage) * 0.94 : 0, roundTo(wage * (0.94 - b * 0.13 - happy))), patience: 4 };
}
const keepNego = (db: Db, pid: number, kind: string, n: Nego) => { const u = uni(db); db.exec('INSERT OR REPLACE INTO nego (kind, player_id, season, day, data) VALUES (?,?,?,?,?)', [kind, pid, u.season, u.day, JSON.stringify(n)]); };
/** Una vuelta de la negociación por una cantidad: acepta, baja lo que pide o se planta. */
function haggle(now: number, min: number, offer: number, n: Nego): { ok: boolean; ask: number; tone: 'bien' | 'cerca' | 'lejos' | 'insulto' } {
  if (offer >= now || offer >= min) return { ok: true, ask: offer, tone: 'bien' };
  const r = offer / now;
  if (r < 0.62) { n.patience -= 2; return { ok: false, ask: now, tone: 'insulto' }; }
  n.patience -= 1;
  // cuanto más te acercas, más ceden; nunca por debajo de su mínimo
  const give = r > 0.88 ? 0.55 : r > 0.75 ? 0.35 : 0.16;
  return { ok: false, ask: Math.max(min, roundTo(now - (now - Math.max(offer, min * 0.9)) * give)), tone: r > 0.82 ? 'cerca' : 'lejos' };
}
/** Lo que se ve al abrir la negociación. */
export function negoView(db: Db, p: PlayerRow, kind: 'compra' | 'renovar' | 'julio', fee: number, wage: number) {
  const n = negoOf(db, p, kind, fee, wage), u = uni(db);
  return { fee: n.fee, wage: n.wage, patience: Math.max(0, n.patience), closed: n.closed !== undefined && n.closed > u.day ? n.closed - u.day : 0 };
}

export function buyPlayer(db: Db, pid: number, fee: number, wage: number, years: number): OfferResult {
  const u = uni(db);
  if (!u.user_club_id) return { ok: false, msg: 'No diriges ningún club.' };
  if (!windowOpen(u.day)) return { ok: false, msg: 'El mercado está cerrado (abre en verano y en enero).' };
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id === u.user_club_id) return { ok: false, msg: 'Jugador no válido.' };
  if (onLoan(p)) return { ok: false, msg: `${p.short} está cedido: no se puede fichar hasta que acabe la temporada.` };
  if (nextClub(p)) return { ok: false, msg: `${p.short} ya ha firmado con otro club para la próxima temporada.` };
  const me = club(db, u.user_club_id);
  if (squadSize(db, me.id) >= MAX_SQUAD) return { ok: false, msg: `Tienes ${MAX_SQUAD} jugadores, el máximo. Vende, cede o libera a alguien.` };
  const it = interest(db, p, me.id);
  if (!it.ok) return { ok: false, msg: `${p.short} no quiere venir. ${it.why}` };
  if (fee > me.budget) return { ok: false, msg: `No tienes presupuesto: te quedan ${fmtM(me.budget)}.` };
  const n = negoOf(db, p, 'compra', askingFee(db, p), wageDemand(db, p, me.id));
  const who = p.club_id ? club(db, p.club_id).name : '';
  if (n.closed !== undefined && n.closed > u.day) return { ok: false, msg: `Se han levantado de la mesa. Vuelve a intentarlo en ${n.closed - u.day} día${n.closed - u.day > 1 ? 's' : ''}.`, patience: 0 };
  // el jugador valora también los años: contratos largos, algo menos de sueldo (si no es muy veterano)
  const age = u.season - p.birth_year, long = age <= 29 ? 1 - (years - 3) * 0.012 : 1 + Math.max(0, 2 - years) * 0.04;
  const a = p.club_id ? haggle(n.fee, n.feeMin, fee, n) : { ok: true, ask: 0, tone: 'bien' as const };
  const b = haggle(n.wage * long, n.wageMin * long, wage, n);
  if (!a.ok || !b.ok) {
    if (!a.ok) n.fee = a.ask;
    if (!b.ok) n.wage = roundTo(b.ask / long);
    if (n.patience <= 0) {
      n.closed = u.day + 10;
      n.patience = 2;
      keepNego(db, pid, 'compra', n);
      return { ok: false, msg: `${!a.ok ? who : p.short} se cansa y rompe la negociación. Podrás volver en diez días.`, patience: 0 };
    }
    keepNego(db, pid, 'compra', n);
    const T = { insulto: 'ni se lo plantea con esa cifra', lejos: 'baja un poco, pero sigue lejos', cerca: 'cede: está cerca', bien: '' };
    const say = [!a.ok ? `${who} ${T[a.tone]}: ahora ${fmt2(n.fee)}.` : p.club_id ? `${who} acepta los ${fmt2(fee)}.` : '', !b.ok ? `${p.short} ${T[b.tone]}: ${fmt2(roundTo(n.wage * long))} al año.` : `${p.short} acepta el sueldo.`].filter(Boolean).join(' ');
    return { ok: false, msg: say, ...(a.ok ? {} : { counterFee: n.fee }), ...(b.ok ? {} : { counterWage: roundTo(n.wage * long) }), patience: n.patience };
  }
  if (wagesOf(db, me.id) + wage > me.wage_budget * 1.08) return { ok: false, msg: `Te pasas del límite salarial (${fmtM(me.wage_budget)}). Vende o libera a alguien.` };
  transaction(db, () => {
    const from = p.club_id;
    db.exec('UPDATE player SET club_id = ?, wage = ?, contract_end = ?, shirt = NULL, listed = 0, surplus = 0, morale = 75 WHERE id = ?', [me.id, wage, u.season + years, pid]);
    db.exec('DELETE FROM nego WHERE player_id = ?', [pid]);
    book(db, 'fichaje', -fee, p.short);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [fee, me.id]);
    if (from) db.exec('UPDATE club SET budget = budget + ?, tactic = NULL WHERE id = ?', [fee, from]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [u.season, u.day, pid, from, me.id, fee, from ? 'traspaso' : 'libre']);
    addNews(db, 'fichaje', `Fichado: ${p.name}`, `${fee ? fmtM(fee) : 'Libre'} · ${years} temporadas · ${fmtM(wage)}/año`);
  });
  return { ok: true, msg: `¡${p.name} es nuevo jugador del ${me.name}!` };
}

/** Pedir más por un jugador tuyo: el comprador tiene un tope y poca paciencia. */
export function counterOffer(db: Db, offerId: number, want: number): { ok: boolean; msg: string } {
  const o = db.rows<{ id: number; player_id: number; from_club: number; fee: number; status: string; cap: number | null; tries: number }>('SELECT * FROM offer WHERE id = ?', [offerId])[0];
  if (!o || o.status !== 'pendiente') return { ok: false, msg: 'La oferta ya no está disponible.' };
  const b = club(db, o.from_club), p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [o.player_id])[0]!;
  const cap = Math.min(b.budget, o.cap ?? roundTo(o.fee * (1.04 + ((hash(o.id, o.player_id) % 1000) / 1000) * 0.32)));
  if (want <= o.fee) return { ok: false, msg: 'Eso es lo que ya ofrecen (o menos).' };
  if (want <= cap) { db.exec('UPDATE offer SET fee = ?, cap = ?, tries = tries + 1 WHERE id = ?', [want, cap, offerId]); return { ok: true, msg: `El ${b.name} sube a ${fmt2(want)} por ${p.short}. Ya puedes aceptarla.` }; }
  if (o.tries >= 2 || want > cap * 1.7) {
    db.exec("UPDATE offer SET status = 'retirada' WHERE id = ?", [offerId]);
    return { ok: false, msg: `Demasiado para el ${b.name}: se retiran.` };
  }
  const mid = Math.min(cap, roundTo(o.fee + (cap - o.fee) * 0.55));
  db.exec('UPDATE offer SET fee = ?, cap = ?, tries = tries + 1 WHERE id = ?', [mid, cap, offerId]);
  return { ok: false, msg: mid > o.fee ? `No llegan a tanto, pero suben a ${fmt2(mid)}.` : `El ${b.name} no sube más: ${fmt2(o.fee)}.` };
}
/** Intransferible: no llegan ofertas por él. */
export function setNoSell(db: Db, pid: number, v: boolean) {
  db.exec('UPDATE player SET nosell = ?, listed = CASE WHEN ? THEN 0 ELSE listed END WHERE id = ?', [v ? 1 : 0, v ? 1 : 0, pid]);
  if (v) db.exec("UPDATE offer SET status = 'rechazada' WHERE player_id = ? AND status = 'pendiente'", [pid]);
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
    book(db, 'venta', o.fee, p.short);
  });
  return `${p.short} vendido por ${fmtM(o.fee)}.`;
}

export function removeFromTactic(db: Db, clubId: number, pid: number) {
  const t = db.rows<{ tactic: string | null }>('SELECT tactic FROM club WHERE id = ?', [clubId])[0]?.tactic;
  if (!t) return;
  const tac = JSON.parse(t);
  for (const s of tac.slots) if (s.pid === pid) s.pid = null;
  tac.bench = tac.bench.filter((x: number) => x !== pid);
  for (const k of TAKERS) if (tac.takers[k] === pid) tac.takers[k] = null;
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
    book(db, 'indemnizacion', -cost, p.short);
  });
  return `${p.short} queda libre. Indemnización: ${fmtM(cost)}.`;
}

export function renewDemand(db: Db, p: PlayerRow): number {
  const u = uni(db);
  return Math.max(p.wage, Math.round(marketWage(p.ovr, u.season - p.birth_year, club(db, p.club_id!).level) * (loyal(p) ? 0.88 : 1.05) / 5e3) * 5e3);
}
export function renew(db: Db, pid: number, wage: number, years: number): OfferResult {
  const u = uni(db);
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id !== u.user_club_id) return { ok: false, msg: 'Jugador no válido.' };
  if (onLoan(p)) return { ok: false, msg: 'Está cedido por otro club: no puedes renovarle.' };
  if (nextClub(p)) return { ok: false, msg: `${p.short} ya ha firmado con el ${club(db, nextClub(p)!).name} para la próxima temporada.` };
  const age = u.season - p.birth_year;
  if (age >= 33 && years > 2) return { ok: false, msg: 'Con su edad, como mucho dos temporadas.' };
  const n = negoOf(db, p, 'renovar', 0, renewDemand(db, p));
  if (n.closed !== undefined && n.closed > u.day) return { ok: false, msg: `Ahora no quiere hablar. Prueba en ${n.closed - u.day} días.`, patience: 0 };
  const long = age <= 29 ? 1 - (years - 3) * 0.012 : 1 + Math.max(0, 2 - years) * 0.03;
  const h = haggle(n.wage * long, n.wageMin * long, wage, n);
  if (!h.ok) {
    n.wage = roundTo(h.ask / long);
    const tired = n.patience <= 0;
    if (tired) { n.closed = u.day + 14; n.patience = 2; db.exec('UPDATE player SET morale = MAX(5, morale - 6) WHERE id = ?', [pid]); }
    keepNego(db, pid, 'renovar', n);
    if (tired) return { ok: false, msg: `${p.short} se levanta de la mesa molesto. Vuelve a hablarle en un par de semanas.`, patience: 0 };
    return { ok: false, msg: h.tone === 'insulto' ? `A ${p.short} le parece una falta de respeto. Sigue en ${fmt2(roundTo(n.wage * long))} al año.` : `${h.tone === 'cerca' ? 'Casi' : 'Todavía lejos'}: baja a ${fmt2(roundTo(n.wage * long))} al año.`, counterWage: roundTo(n.wage * long), patience: n.patience };
  }
  const me = club(db, p.club_id!);
  if (wage > p.wage && wagesOf(db, me.id) - p.wage + wage > me.wage_budget * 1.08) return { ok: false, msg: `Te pasas del límite salarial (${fmtM(me.wage_budget)}). Vende o libera a alguien.` };
  db.exec('UPDATE player SET wage = ?, contract_end = ?, morale = MIN(100, morale + 8) WHERE id = ?', [wage, u.season + years, pid]);
  db.exec('DELETE FROM nego WHERE player_id = ?', [pid]);
  return { ok: true, msg: `${p.short} renueva hasta ${u.season + years + 1}.` };
}

export function setListed(db: Db, pid: number, listed: boolean) {
  db.exec('UPDATE player SET listed = ? WHERE id = ? AND loan_from IS NULL AND loan_ext IS NULL', [listed ? 1 : 0, pid]);
}

/* ---------------- cesiones ---------------- */
/** Clubes sin calendario: ahí no se cede a nadie. */
const poolIn = (db: Db) => (getWorld(db).third ? '(7, 16)' : '(4, 16)');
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
  const cand = db.rows<ClubLite & { comp: string }>(`SELECT c.id, c.name, c.short, c.level, c.budget, c.wage_budget, c.comp_id, k.short AS comp FROM club c JOIN competition k ON k.id = c.comp_id WHERE c.id != ? AND c.comp_id NOT IN ${poolIn(db)} AND c.level BETWEEN ? AND ? ORDER BY c.id`, [u.user_club_id, Math.min(p.ovr - 9, mine - 9), Math.min(p.ovr + 4, mine - 1)]);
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
    book(db, 'cesion', paid, p.short);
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
export function loanIn(db: Db, pid: number, option = false): OfferResult {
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
    db.exec('UPDATE player SET club_id = ?, loan_from = ?, loan_opt = ?, shirt = NULL, listed = 0, morale = 75 WHERE id = ?', [me.id, p.club_id, option ? optionFee(db, p) : null, pid]);
    book(db, 'cesion', -t.fee, p.short);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [t.fee, me.id]);
    db.exec('UPDATE club SET budget = budget + ?, tactic = NULL WHERE id = ?', [t.fee, p.club_id]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [u.season, u.day, pid, p.club_id, me.id, t.fee, 'cesion']);
    addNews(db, 'cesion', `${p.name} llega cedido`, `Del ${club(db, p.club_id!).name}, hasta final de temporada${option ? ', con opción de compra' : ''}.`);
  });
  return { ok: true, msg: `${p.name} llega cedido hasta final de temporada.` };
}

/** Precio de la opción de compra (se pacta al pedirlo cedido). */
export const optionFee = (db: Db, p: PlayerRow) => Math.round((askingFee(db, p) * 1.08) / 5e4) * 5e4;
/** Quedarse con un cedido que tiene opción de compra. */
export function useOption(db: Db, pid: number): OfferResult {
  const u = uni(db);
  const p = db.rows<PlayerRow & { loan_opt: number | null; loan_from: number | null }>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id !== u.user_club_id || !p.loan_from || !p.loan_opt) return { ok: false, msg: 'No tiene opción de compra.' };
  const me = club(db, u.user_club_id!);
  if (p.loan_opt > me.budget) return { ok: false, msg: `La opción cuesta ${fmtM(p.loan_opt)} y te quedan ${fmtM(me.budget)}.` };
  transaction(db, () => {
    db.exec('UPDATE player SET loan_from = NULL, loan_opt = NULL, wage = ?, contract_end = ?, morale = MIN(100, morale + 8) WHERE id = ?', [wageDemand(db, p, me.id), u.season + 4, pid]);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [p.loan_opt, me.id]);
    db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [p.loan_opt, p.loan_from]);
    db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [u.season, u.day, pid, p.loan_from, me.id, p.loan_opt, 'traspaso']);
    book(db, 'fichaje', -p.loan_opt!, p.short);
    addNews(db, 'fichaje', `${p.name} se queda`, `Opción de compra ejecutada: ${fmtM(p.loan_opt!)}.`);
  });
  return { ok: true, msg: `¡${p.short} ya es tuyo!` };
}
/** Recuperar a un cedido (solo con el mercado abierto). */
export function recallLoan(db: Db, pid: number): OfferResult {
  const u = uni(db);
  const p = db.rows<PlayerRow & { loan_from: number | null; loan_ext: string | null }>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.loan_from !== u.user_club_id || p.loan_ext) return { ok: false, msg: 'Ese jugador no está cedido por ti.' };
  if (!windowOpen(u.day)) return { ok: false, msg: 'Solo se puede recuperar a un cedido con el mercado abierto (enero).' };
  if (squadSize(db, u.user_club_id!) >= MAX_SQUAD) return { ok: false, msg: `Tienes ${MAX_SQUAD} jugadores, el máximo.` };
  db.exec('UPDATE club SET tactic = NULL WHERE id = ?', [p.club_id]);
  db.exec('UPDATE player SET club_id = ?, loan_from = NULL, shirt = NULL WHERE id = ?', [u.user_club_id, pid]);
  return { ok: true, msg: `${p.short} vuelve al equipo.` };
}

/* ---------------- fichar para la temporada que viene ---------------- */
export const PRE_DAY = 153;
/** ¿Se puede firmar ya con él para julio? (acaba contrato, desde el 1 de enero). */
export function preTerms(db: Db, p: PlayerRow): { ok: boolean; why: string; wage: number; bonus: number } {
  const u = uni(db);
  const no = (why: string) => ({ ok: false, why, wage: 0, bonus: 0 });
  if (!u.user_club_id || !p.club_id || p.club_id === u.user_club_id || p.contract_end > u.season || onLoan(p)) return no('');
  if (nextClub(p)) return no(nextClub(p) === u.user_club_id ? 'Ya ha firmado contigo: llega en julio.' : `Ya ha firmado con el ${club(db, nextClub(p)!).name} para julio.`);
  if (u.day < PRE_DAY) return no('Acaba contrato en junio: desde el 1 de enero podrás ficharlo gratis para la próxima temporada.');
  const it = interest(db, p, u.user_club_id);
  if (!it.ok) return no(it.why);
  return { ok: true, why: '', wage: Math.round((wageDemand(db, p, u.user_club_id) * 1.08) / 5e3) * 5e3, bonus: Math.round((p.value * 0.06) / 5e4) * 5e4 };
}
export function preSign(db: Db, pid: number, wage: number, years: number): OfferResult {
  const u = uni(db);
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p) return { ok: false, msg: 'Jugador no válido.' };
  const t = preTerms(db, p);
  if (!t.ok) return { ok: false, msg: t.why || 'No es posible.' };
  const me = club(db, u.user_club_id!);
  const n = negoOf(db, p, 'julio', 0, t.wage);
  if (n.closed !== undefined && n.closed > u.day) return { ok: false, msg: `Ha roto la negociación. Prueba en ${n.closed - u.day} días.`, patience: 0 };
  const h = haggle(n.wage, n.wageMin, wage, n);
  if (!h.ok) {
    n.wage = h.ask;
    if (n.patience <= 0) { n.closed = u.day + 10; n.patience = 2; }
    keepNego(db, pid, 'julio', n);
    return { ok: false, msg: n.closed !== undefined && n.closed > u.day ? `${p.short} se cansa y rompe la negociación.` : `${p.short} ${h.tone === 'insulto' ? 'ni se lo plantea' : 'baja a'} ${h.tone === 'insulto' ? `con esa cifra: quiere ${fmt2(n.wage)}` : fmt2(n.wage)} al año.`, counterWage: n.wage, patience: Math.max(0, n.patience) };
  }
  if (t.bonus > me.budget) return { ok: false, msg: `Pide ${fmtM(t.bonus)} de prima de fichaje y no te llega.` };
  // los sueldos de quien acaba contrato dejan hueco el año que viene
  const next = Number(db.rows<{ w: number | null }>('SELECT SUM(wage) AS w FROM player WHERE club_id = ? AND retired = 0 AND loan_from IS NULL AND contract_end > ?', [me.id, u.season])[0]!.w ?? 0) + Number(db.rows<{ w: number | null }>('SELECT SUM(next_wage) AS w FROM player WHERE next_club = ?', [me.id])[0]!.w ?? 0);
  if (next + wage > me.wage_budget * 1.08) return { ok: false, msg: `El año que viene te pasarías del límite salarial (${fmtM(me.wage_budget)}).` };
  transaction(db, () => {
    db.exec('UPDATE player SET next_club = ?, next_wage = ?, next_end = ? WHERE id = ?', [me.id, wage, u.season + years, pid]);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [t.bonus, me.id]);
    book(db, 'fichaje', -t.bonus, `${p.short} (prima)`);
    addNews(db, 'fichaje', `${p.name} firma para la próxima temporada`, `Llega gratis en julio · ${years} temporada${years > 1 ? 's' : ''} · ${fmtM(wage)}/año.`);
  });
  return { ok: true, msg: `¡${p.short} jugará contigo la próxima temporada!` };
}

/** Enero: los clubes renuevan a casi todos los que les interesan; el resto queda libre para negociar. */
export function winterRenewals(db: Db, rng: Rng, me: number | null) {
  const u = uni(db);
  const avg = new Map(db.rows<{ id: number; level: number }>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
  for (const p of db.rows<PlayerRow>('SELECT * FROM player WHERE retired = 0 AND club_id IS NOT NULL AND club_id != ? AND contract_end <= ? AND loan_from IS NULL AND loan_ext IS NULL AND next_club IS NULL ORDER BY id', [me ?? -1, u.season])) {
    const lv = avg.get(p.club_id!) ?? 65, age = u.season - p.birth_year;
    if (p.ovr >= lv - 5 && age <= 33 && rng.chance(0.62)) db.exec('UPDATE player SET contract_end = ?, surplus = 0, listed = 0 WHERE id = ?', [u.season + rng.int(2, 4), p.id]);
  }
}
/** De enero a junio, los clubes también firman a quienes acaban contrato (incluidos los tuyos si no renuevas). */
export function weekPreSign(db: Db, rng: Rng, me: number | null) {
  const u = uni(db);
  const list = db.rows<PlayerRow & { lv: number }>('SELECT p.*, c.level AS lv FROM player p JOIN club c ON c.id = p.club_id WHERE p.retired = 0 AND p.contract_end <= ? AND p.next_club IS NULL AND p.loan_from IS NULL AND p.loan_ext IS NULL AND p.ovr >= c.level - 6 AND ? - p.birth_year <= 33 ORDER BY p.id', [u.season, u.season]);
  if (!list.length) return;
  const clubs = db.rows<ClubLite>('SELECT id, name, short, level, budget, wage_budget, comp_id FROM club WHERE comp_id NOT IN (4, 6, 7, 16) ORDER BY id');
  for (const p of list) {
    const mine = p.club_id === me;
    if (!rng.chance(mine ? 0.055 : 0.03)) continue;
    const c = clubs.filter((x) => x.id !== p.club_id && x.id !== me && x.level >= p.ovr - 6 && x.level <= p.ovr + 5 && (!mine || x.level >= p.lv - 6));
    if (!c.length) continue;
    const to = rng.pick(c);
    db.exec('UPDATE player SET next_club = ?, next_wage = ?, next_end = ? WHERE id = ?', [to.id, marketWage(p.ovr, u.season - p.birth_year, to.level), u.season + rng.int(2, 4), p.id]);
    if (mine) addNews(db, 'contratos', `${p.short} ha firmado con el ${to.name}`, 'Se irá gratis en junio: no le habías renovado.');
  }
}

/** Cada mercado, los clubes señalan a quienes les sobran: se venden baratos o se ceden. */
export function markSurplus(db: Db, rng: Rng, me: number | null) {
  const u = uni(db);
  db.exec('UPDATE player SET surplus = 0, listed = 0 WHERE surplus = 1 OR (listed = 1 AND COALESCE(club_id, -1) != ?)', [me ?? -1]);
  const byClub = new Map<number, { id: number; ovr: number; pot: number; l: number; age: number; end: number }[]>();
  for (const p of db.rows<PlayerRow>('SELECT id, club_id, ovr, pot, positions, birth_year, contract_end FROM player WHERE club_id IS NOT NULL AND retired = 0 AND loan_from IS NULL AND loan_ext IS NULL AND next_club IS NULL ORDER BY club_id, ovr DESC, id')) {
    if (p.club_id === me) continue;
    (byClub.get(p.club_id!) ?? byClub.set(p.club_id!, []).get(p.club_id!)!).push({ id: p.id, ovr: p.ovr, pot: p.pot, l: POS_LINE[posOf(p)], age: u.season - p.birth_year, end: p.contract_end });
  }
  const pool = new Set(db.rows<{ id: number }>('SELECT id FROM club WHERE comp_id IN (4, 6, 7)').map((c) => c.id));
  const ids: number[] = [];
  for (const [cid, list] of byClub) {
    if (list.length < 20 || pool.has(cid)) continue;
    const keep = [2, 8, 7, 5], seen = [0, 0, 0, 0];
    const extra = list.filter((p) => { const k = seen[p.l]!++; return k >= keep[p.l]! || (k >= keep[p.l]! - 2 && p.age >= 30 && p.l > 0); }).filter((p) => p.age >= 21 || p.pot - p.ovr < 6);
    let n = 0;
    for (const p of extra) if (n < 4 && rng.chance(0.55)) { ids.push(p.id); n++; }
  }
  for (let i = 0; i < ids.length; i += 400) db.exec(`UPDATE player SET surplus = 1, listed = 1 WHERE id IN (${ids.slice(i, i + 400).join(',')})`);
}

/* ---------------- seguimiento ---------------- */
const snap = (p: PlayerRow) => ({ c: p.club_id, l: (p as Record<string, unknown>).listed ? 1 : 0, o: p.ovr, n: nextClub(p) ? 1 : 0, e: p.contract_end });
export function toggleWatch(db: Db, pid: number): boolean {
  const u = uni(db);
  if (db.rows('SELECT 1 FROM watch WHERE player_id = ?', [pid]).length) { db.exec('DELETE FROM watch WHERE player_id = ?', [pid]); return false; }
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p) return false;
  db.exec('INSERT INTO watch (player_id, season, day, seen) VALUES (?,?,?,?)', [pid, u.season, u.day, JSON.stringify(snap(p))]);
  return true;
}
/** Avisos de lo que cambia en los jugadores que sigues. */
export function checkWatch(db: Db) {
  const u = uni(db);
  for (const p of db.rows<PlayerRow & { seen: string }>('SELECT p.*, w.seen FROM watch w JOIN player p ON p.id = w.player_id')) {
    const a = JSON.parse(p.seen) as ReturnType<typeof snap>, b = snap(p);
    if (p.club_id === u.user_club_id || (p as Record<string, unknown>).retired) { db.exec('DELETE FROM watch WHERE player_id = ?', [p.id]); continue; }
    const say = (t: string, x: string) => addNews(db, 'seguimiento', t, x);
    if (a.c !== b.c) say(`${p.short} cambia de equipo`, b.c ? `Ahora juega en el ${club(db, b.c).name}.` : 'Ha quedado libre: puedes ficharlo sin pagar traspaso.');
    else if (!a.l && b.l) say(`${p.short} está en venta`, `Su club no cuenta con él. Piden ${fmtM(askingFee(db, p))}.`);
    if (!a.n && b.n && nextClub(p) !== u.user_club_id) say(`${p.short} ha firmado con el ${club(db, nextClub(p)!).name}`, 'Se marchará gratis en julio.');
    if (b.o > a.o) say(`${p.short} sube a ${b.o} de media`, 'Lo tienes en seguimiento.');
    if (u.day >= PRE_DAY && u.day < PRE_DAY + 7 && p.contract_end <= u.season && !b.n) say(`${p.short} acaba contrato en junio`, 'Ya puedes ficharlo gratis para la próxima temporada.');
    if (JSON.stringify(a) !== JSON.stringify(b)) db.exec('UPDATE watch SET seen = ? WHERE player_id = ?', [JSON.stringify(b), p.id]);
  }
}
/** Último día de la ventana abierta (null si está cerrada o es la de después de la temporada). */
export const closingDay = (day: number): number | null => (day <= 31 ? 31 : day >= PRE_DAY && day <= 184 ? 184 : null);

/* ---------------- la IA ---------------- */
interface Lite { id: number; positions: string; ovr: number; pot: number; club_id: number | null; birth_year: number; wage: number; contract_end: number; clevel: number | null; ccomp: number | null }

/** Un día de mercado de la IA: fichajes entre clubes y ofertas por tus jugadores. */
export function aiMarketDay(db: Db, season: number, day: number, rng: Rng) {
  if (!windowOpen(day)) {
    db.exec("UPDATE offer SET status = 'caducada' WHERE status = 'pendiente'");
    return;
  }
  const u = uni(db);
  const all = db.rows<ClubLite>('SELECT id, name, short, level, budget, wage_budget, comp_id FROM club WHERE comp_id NOT IN (4, 6, 7, 16) ORDER BY id');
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
     WHERE p.ovr BETWEEN ? AND ? AND p.retired = 0 AND p.loan_from IS NULL AND p.loan_ext IS NULL AND p.next_club IS NULL AND (p.club_id IS NULL OR (p.club_id != ? AND p.club_id != ? AND cl.level <= ?)) AND ? - p.birth_year <= 31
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
    if (p.club_id && need.l === 0 && Number(db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL AND positions LIKE 'GK%'", [p.club_id])[0]!.n) <= 2) continue;
    transaction(db, () => {
      db.exec('UPDATE player SET club_id = ?, wage = ?, contract_end = ?, shirt = NULL, listed = 0, surplus = 0 WHERE id = ?', [c.id, wage, season + rng.int(2, 4), p.id]);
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
  const mine = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? AND retired = 0 AND loan_from IS NULL AND loan_ext IS NULL AND next_club IS NULL AND nosell = 0 ORDER BY id', [me]);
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
    addNews(db, 'oferta', p.listed ? `Oferta por ${p.short}, que tienes en venta` : `El ${b.name} pregunta por ${p.short} (no está en venta)`, `${p.listed ? `El ${b.name} ofrece` : 'Ofrecen'} ${fmtM(fee)} (vale ${fmtM(p.value)}). Respóndela en Mercado › Ofertas.`);
  }
}
export { fmtM };
