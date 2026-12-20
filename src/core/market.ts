/** Mercado: fichajes, ventas, renovaciones y movimientos de la IA. */
import { type Pos, POS_LINE } from './attributes';
import { marketValue, marketWage } from './generate';
import { addNews } from './news';
import { Rng } from './rng';
import { type Db, transaction } from './schema';
import { windowOpen } from './world';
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
  return Number(db.rows<{ w: number | null }>('SELECT SUM(wage) AS w FROM player WHERE club_id = ? AND retired = 0', [clubId])[0]!.w ?? 0);
}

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
  if (from && from.comp_id < c.comp_id) score -= 0.3;
  if (from && from.level > c.level + 4) score -= 0.2;
  if (score >= 0.45) return { ok: true, why: '' };
  return { ok: false, why: from && from.comp_id < c.comp_id ? 'No quiere bajar de categoría.' : 'Tu club no le parece un paso adelante.' };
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
  const me = club(db, u.user_club_id);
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
    if (from) db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [fee, from]);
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
  if (p.club_id !== u.user_club_id) return 'El jugador ya no es tuyo.';
  transaction(db, () => {
    const buyer = club(db, o.from_club);
    db.exec('UPDATE player SET club_id = ?, shirt = NULL, listed = 0, wage = ?, contract_end = ? WHERE id = ?', [buyer.id, Math.max(p.wage, marketWage(p.ovr, u.season - p.birth_year, buyer.level)), u.season + 3, p.id]);
    db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [o.fee, u.user_club_id]);
    db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [o.fee, buyer.id]);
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

export function releasePlayer(db: Db, pid: number): string {
  const u = uni(db);
  const p = db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id !== u.user_club_id) return 'Jugador no válido.';
  const years = Math.max(1, p.contract_end - u.season);
  const cost = Math.round((p.wage * years * 0.5) / 1e4) * 1e4;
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
  const age = u.season - p.birth_year;
  if (age >= 33 && years > 2) return { ok: false, msg: 'Con su edad, como mucho dos temporadas.' };
  const d = renewDemand(db, p);
  if (wage < d) return { ok: false, msg: `Pide ${fmtM(d)} al año.`, counterWage: d };
  db.exec('UPDATE player SET wage = ?, contract_end = ?, morale = MIN(100, morale + 8) WHERE id = ?', [wage, u.season + years, pid]);
  return { ok: true, msg: `${p.short} renueva hasta ${u.season + years + 1}.` };
}

export function setListed(db: Db, pid: number, listed: boolean) {
  db.exec('UPDATE player SET listed = ? WHERE id = ?', [listed ? 1 : 0, pid]);
}

/** Un día de mercado de la IA: fichajes entre clubes, ofertas por tus jugadores. */
export function aiMarketDay(db: Db, season: number, day: number, rng: Rng) {
  if (!windowOpen(day)) return;
  const u = uni(db);
  const clubs = db.rows<ClubLite>('SELECT id, name, short, level, budget, wage_budget, comp_id FROM club WHERE comp_id IN (1,2)');
  for (const c of clubs) {
    if (c.id === u.user_club_id || !rng.chance(0.035)) continue;
    // puesto más flojo del once probable
    const rows = db.rows<{ id: number; positions: string; ovr: number }>('SELECT id, positions, ovr FROM player WHERE club_id = ? AND retired = 0 ORDER BY ovr DESC', [c.id]);
    const lines: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [] };
    for (const r of rows) lines[POS_LINE[posOf(r)]]!.push(r.ovr);
    const need = ([0, 1, 2, 3] as const).map((l) => ({ l, v: (lines[l]![0] ?? 40) * 0.3 + (lines[l]![Math.min(lines[l]!.length - 1, l === 0 ? 0 : 3)] ?? 40) * 0.7 })).sort((a, b) => a.v - b.v)[0]!;
    if (need.v >= c.level + 2) continue;
    const posIn = Object.entries(POS_LINE).filter(([, l]) => l === need.l).map(([p]) => p);
    const cand = db.rows<PlayerRow & { clevel: number | null }>(
      `SELECT p.*, cl.level AS clevel FROM player p LEFT JOIN club cl ON cl.id = p.club_id WHERE p.retired = 0 AND (p.club_id IS NULL OR (p.club_id != ? AND p.club_id != ? AND cl.level <= ?)) AND p.ovr BETWEEN ? AND ? AND ? - p.birth_year <= 31 AND substr(p.positions, 1, instr(p.positions || ',', ',') - 1) IN (${posIn.map(() => '?').join(',')}) ORDER BY RANDOM() LIMIT 12`,
      [c.id, u.user_club_id ?? -1, c.level + 3, Math.round(need.v) + 2, c.level + 6, season, ...posIn],
    );
    for (const p of cand) {
      const fee = p.club_id ? askingFee(db, p) : 0;
      if (fee > c.budget) continue;
      const wage = marketWage(p.ovr, season - p.birth_year, c.level);
      if (wagesOf(db, c.id) + wage > c.wage_budget * 1.1) continue;
      transaction(db, () => {
        db.exec('UPDATE player SET club_id = ?, wage = ?, contract_end = ?, shirt = NULL, listed = 0 WHERE id = ?', [c.id, wage, season + rng.int(2, 4), p.id]);
        db.exec('UPDATE club SET budget = budget - ? WHERE id = ?', [fee, c.id]);
        if (p.club_id) db.exec('UPDATE club SET budget = budget + ? WHERE id = ?', [fee, p.club_id]);
        db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [season, day, p.id, p.club_id, c.id, fee, p.club_id ? 'traspaso' : 'libre']);
        db.exec('UPDATE club SET tactic = NULL WHERE id IN (?, ?)', [c.id, p.club_id ?? -1]);
        // el club vendedor repone si se queda corto
        const left = rows.length - 1;
        void left;
      });
      break;
    }
  }
  // ofertas por tus jugadores (más si están en la lista de transferibles)
  if (u.user_club_id) {
    const mine = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? AND retired = 0', [u.user_club_id]);
    for (const p of mine) {
      const pOffer = p.listed ? 0.08 : p.ovr >= 78 ? 0.006 : 0.002;
      if (!rng.chance(pOffer)) continue;
      const buyers = clubs.filter((c) => c.id !== u.user_club_id && c.level >= p.ovr - 6 && c.budget > p.value * 0.8);
      if (!buyers.length) continue;
      const b = rng.pick(buyers);
      const fee = Math.round((p.value * (0.85 + rng.next() * 0.45) * (p.listed ? 0.95 : 1.2)) / 5e4) * 5e4;
      if (fee > b.budget) continue;
      if (db.rows("SELECT 1 FROM offer WHERE player_id = ? AND from_club = ? AND status = 'pendiente'", [p.id, b.id]).length) continue;
      db.exec('INSERT INTO offer (season, day, player_id, from_club, fee) VALUES (?,?,?,?,?)', [season, day, p.id, b.id, fee]);
      addNews(db, 'oferta', `Oferta del ${b.name} por ${p.short}`, `Ofrecen ${fmtM(fee)}. Respóndela en Mercado > Ofertas.`);
    }
    db.exec("UPDATE offer SET status = 'caducada' WHERE status = 'pendiente' AND (season < ? OR day < ?)", [season, day - 10]);
  }
}
export { fmtM };
