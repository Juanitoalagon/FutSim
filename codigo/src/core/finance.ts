/**
 * La economía de tu club: taquilla de cada partido en casa, televisión y patrocinio cada mes, sueldos y
 * mantenimiento, y en qué se puede invertir (estadio, ciudad deportiva, cantera y ojeadores).
 * Lo que queda es el dinero para fichar.
 */
import { type Facility, SPORT, TRADE, facility } from './career';
import { addNews } from './news';
import { type Db, getSetting, setSetting } from './schema';
import type { FixtureRow, Universe } from './season';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const uni = (db: Db) => db.rows<Universe>('SELECT * FROM universe LIMIT 1')[0]!;
interface C { id: number; name: string; level: number; capacity: number; budget: number; wage_budget: number; comp_id: number }
const club = (db: Db, id: number) => db.rows<C>('SELECT id, name, level, capacity, budget, wage_budget, comp_id FROM club WHERE id = ?', [id])[0]!;
const paid = (db: Db, id: number) => Number(db.rows<{ w: number | null }>('SELECT SUM(wage) AS w FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [id])[0]!.w ?? 0);

/** Apunta un movimiento en las cuentas (no toca el presupuesto). */
export function book(db: Db, kind: string, amount: number, note: string | null = null) {
  if (!Math.round(amount)) return;
  const u = uni(db);
  db.exec('INSERT INTO ledger (season, day, kind, amount, note) VALUES (?,?,?,?,?)', [u.season, u.day, kind, Math.round(amount), note]);
}
/** Entra o sale dinero de la caja. */
function move(db: Db, kind: string, amount: number, note: string | null = null) {
  const me = uni(db).user_club_id;
  if (!me) return;
  db.exec('UPDATE club SET budget = MAX(0, budget + ?) WHERE id = ?', [Math.round(amount), me]);
  book(db, kind, amount, note);
}

/** Referencia de la temporada: con qué tamaño de club se calculan los ingresos y desde qué día. */
interface Base { wb: number; since: number }
function base(db: Db): Base {
  const u = uni(db), k = `fin_${u.season}`;
  const v = getSetting(db, k);
  if (v) return JSON.parse(v) as Base;
  const c = club(db, u.user_club_id!);
  // lo que ingresa un club va con lo que de verdad es (sus sueldos), no solo con el tope que le deja la directiva
  const b = { wb: Math.round(Math.min(c.wage_budget, c.wage_budget * 0.5 + paid(db, c.id) * 0.62)), since: u.day < 20 ? 0 : u.day };
  setSetting(db, k, JSON.stringify(b));
  return b;
}
/** Afición: aforo y nivel del club cuando lo cogiste (la demanda crece si el club crece). */
function fans(db: Db): { cap: number; level: number } {
  const v = getSetting(db, 'fans');
  if (v) return JSON.parse(v) as { cap: number; level: number };
  const c = club(db, uni(db).user_club_id!);
  const f = { cap: c.capacity, level: c.level };
  setSetting(db, 'fans', JSON.stringify(f));
  return f;
}
const TICKETS = 0.33, HOME = 19;
export const ticketMul = (db: Db) => Number(getSetting(db, 'ticket') ?? '1') || 1;
export const setTicket = (db: Db, v: number) => setSetting(db, 'ticket', String(clamp(Math.round(v * 20) / 20, 0.5, 1.8)));
const price0 = (db: Db) => clamp((TICKETS * base(db).wb) / (HOME * fans(db).cap * 0.86), 6, 65);
export const ticketAuto = (db: Db) => getSetting(db, 'ticket_auto') !== '0';
export const setTicketAuto = (db: Db, v: boolean) => setSetting(db, 'ticket_auto', v ? '1' : '0');
/** Gente que querría ir a un partido normal, con ese precio (1 = el normal). */
export function demand(db: Db, t = ticketAuto(db) ? 1 : ticketMul(db)): number {
  const c = club(db, uni(db).user_club_id!), f = fans(db);
  return f.cap * 0.92 * Math.exp((c.level - f.level) * 0.06) * clamp(1.5 - t * 0.5, 0.3, 1.3) * (1 + facility(db, 'access') * 0.035);
}
/** Lo que atrae un partido: cómo vas, quién viene y qué se juega. */
function pullOf(db: Db, f: Pick<FixtureRow, 'id' | 'away_id' | 'comp_id'>): number {
  const u = uni(db), me = u.user_club_id!, c = club(db, me), riv = club(db, f.away_id);
  const last = db.rows<{ home_id: number; hg: number; ag: number }>('SELECT home_id, hg, ag FROM fixture WHERE season = ? AND played = 1 AND id != ? AND (home_id = ? OR away_id = ?) ORDER BY day DESC LIMIT 5', [u.season, f.id, me, me]);
  const pts = last.reduce((s, x) => { const d = x.home_id === me ? x.hg - x.ag : x.ag - x.hg; return s + (d > 0 ? 3 : d === 0 ? 1 : 0); }, 0) / Math.max(1, last.length);
  return 1 + (last.length ? (pts - 1.5) * 0.06 : 0) + clamp((riv.level - c.level) * 0.015, -0.1, 0.14) + (f.comp_id === 3 ? -0.18 : f.comp_id >= 10 ? 0.06 : 0);
}
/** Precio que más deja en caja en ese partido sin vaciar el campo. */
function bestTicket(db: Db, pull: number): number {
  const cap = club(db, uni(db).user_club_id!).capacity;
  let best = 1, bv = -1;
  for (let t = 0.5; t <= 1.801; t += 0.05) {
    const crowd = Math.min(cap, demand(db, t) * pull), full = crowd / Math.min(cap, demand(db, 0.6) * pull);
    const v = crowd * t * (0.62 + 0.38 * full);
    if (v > bv) { bv = v; best = Math.round(t * 20) / 20; }
  }
  return best;
}
/** Lo que se espera de un partido en casa: precio, gente y caja. */
export function gateOf(db: Db, f: Pick<FixtureRow, 'id' | 'away_id' | 'comp_id'>) {
  const c = club(db, uni(db).user_club_id!), pull = pullOf(db, f), t = ticketAuto(db) ? bestTicket(db, pull) : ticketMul(db), want = demand(db, t) * pull;
  const crowd = Math.round(clamp(want, c.capacity * 0.12, c.capacity));
  return { t, price: price0(db) * t, crowd, eur: crowd * price0(db) * t, full: want > c.capacity, cap: c.capacity };
}

/** Taquilla de un partido en casa. */
export function matchIncome(db: Db, f: FixtureRow) {
  const g = gateOf(db, f), bar = FOOD[facility(db, 'food')]!;
  if (bar) move(db, 'bares', g.crowd * price0(db) * bar);
  move(db, 'taquilla', g.eur, `${g.crowd.toLocaleString('es-ES')} espectadores`);
  setSetting(db, 'crowd_last', JSON.stringify({ crowd: g.crowd, cap: g.cap, full: g.full }));
}

/** Lo que deja cada aficionado en los bares (en entradas normales) y lo que vende la tienda al año (en sueldos del club). */
const FOOD = [0, 0.05, 0.095, 0.14, 0.185, 0.23], SHOP = [0, 0.012, 0.022, 0.034, 0.048, 0.064];
/** Lo que ingresaría al año una instalación en cada nivel, para enseñarlo antes de pagar. */
export function yearly(db: Db, k: Facility, n: number): number | null {
  const wb = base(db).wb, c = club(db, uni(db).user_club_id!), crowd = Math.min(c.capacity, demand(db));
  if (k === 'shop') return SHOP[n]! * wb;
  if (k === 'food') return FOOD[n]! * price0(db) * crowd * HOME;
  if (k === 'access') return c.capacity > demand(db) ? demand(db) / (1 + facility(db, 'access') * 0.035) * n * 0.035 * price0(db) * HOME : 0;
  return null;
}
/** Se venden más camisetas cuando se gana. */
function mood(db: Db): number {
  const u = uni(db), me = u.user_club_id!, l = db.rows<{ home_id: number; hg: number; ag: number }>('SELECT home_id, hg, ag FROM fixture WHERE season = ? AND played = 1 AND (home_id = ? OR away_id = ?) ORDER BY day DESC LIMIT 6', [u.season, me, me]);
  return l.length ? 0.75 + (l.filter((x) => (x.home_id === me ? x.hg > x.ag : x.ag > x.hg)).length / l.length) * 0.55 : 1;
}

/** El día 30 de cada mes: televisión, patrocinio, sueldos y mantenimiento. */
const MONTHS = 11;
export function monthly(db: Db, u: Universe, fromDay: number, toDay: number) {
  if (!u.user_club_id) return;
  for (let k = Math.floor(fromDay / 30) + 1; k * 30 <= toDay && k <= MONTHS; k++) {
    const b = base(db), w = paid(db, u.user_club_id);
    if (k * 30 <= b.since) continue;
    move(db, 'tv', (b.wb * 0.5) / MONTHS);
    move(db, 'patrocinio', (b.wb * 0.28) / MONTHS);
    const shop = SHOP[facility(db, 'shop')]!;
    if (shop) move(db, 'tienda', (b.wb * shop * mood(db)) / MONTHS);
    move(db, 'sueldos', -w / MONTHS);
    move(db, 'mantenimiento', (-b.wb * (0.018 + upkeep(db))) / MONTHS);
    const works = getSetting(db, 'works');
    if (works) {
      const o = JSON.parse(works) as { cap: number; at: number };
      if (u.season * 400 + k * 30 >= o.at) finishWorks(db, o.cap);
    }
  }
}
function finishWorks(db: Db, cap: number) {
  db.exec('UPDATE club SET capacity = capacity + ? WHERE id = ?', [cap, uni(db).user_club_id]);
  db.exec("DELETE FROM settings WHERE key = 'works'");
  addNews(db, 'club', 'Terminan las obras del estadio', `Ya caben ${cap.toLocaleString('es-ES')} espectadores más.`);
}

/* ---------------- inversiones ---------------- */
/** Mantener instalaciones buenas también cuesta más cada nivel. */
export const upkeep = (db: Db) => SPORT.reduce((s, k) => s + UPKEEP[facility(db, k)]!, 0);
const UPKEEP = [0, 0.002, 0.005, 0.009, 0.015, 0.023];
export function facilityCost(db: Db, k: Facility): number | null {
  const n = facility(db, k);
  if (n >= 5) return null;
  // cada nivel cuesta bastante más que el anterior
  const k0 = TRADE.includes(k) ? [0.022, 0.034, 0.052, 0.076, 0.11] : [0.026, 0.05, 0.088, 0.145, 0.23];
  return Math.round(Math.max((TRADE.includes(k) ? 2e5 : 3e5) * (1 + n), base(db).wb * k0[n]!) / 1e5) * 1e5;
}
export function upgradeFacility(db: Db, k: Facility): { ok: boolean; msg: string } {
  const cost = facilityCost(db, k), u = uni(db), c = club(db, u.user_club_id!);
  if (cost === null) return { ok: false, msg: 'Ya está al máximo.' };
  if (cost > c.budget) return { ok: false, msg: 'No te llega el dinero.' };
  move(db, 'obras', -cost, k);
  setSetting(db, `fac_${k}`, String(facility(db, k) + 1));
  return { ok: true, msg: 'Mejora hecha: ya se nota.' };
}
export function stadiumPlan(db: Db): { seats: number; cost: number } {
  const c = club(db, uni(db).user_club_id!);
  const seats = Math.max(1000, Math.round((c.capacity * 0.12) / 500) * 500);
  return { seats, cost: Math.round((seats * HOME * price0(db) * 3.2) / 1e5) * 1e5 };
}
export function expandStadium(db: Db): { ok: boolean; msg: string } {
  const p = stadiumPlan(db), u = uni(db), c = club(db, u.user_club_id!);
  if (getSetting(db, 'works')) return { ok: false, msg: 'Ya hay obras en marcha.' };
  if (p.cost > c.budget) return { ok: false, msg: 'No te llega el dinero.' };
  move(db, 'obras', -p.cost, 'estadio');
  setSetting(db, 'works', JSON.stringify({ cap: p.seats, at: u.season * 400 + u.day + 120 }));
  return { ok: true, msg: 'Empiezan las obras. Estarán listas en unos cuatro meses.' };
}

/** Presupuesto de tu club para la temporada nueva: lo que hay en caja, premios y lo que ponga la directiva. */
export function seasonMoney(db: Db, S: number, prize: number, bonus: number, newWage: number): number {
  const u = uni(db), c = club(db, u.user_club_id!);
  const b = base(db);
  // buena parte de la televisión ya ha ido entrando cada mes
  prize *= 0.55;
  // en partidas que venían de antes de la economía, la parte de la temporada sin cuentas se paga de golpe
  const lump = newWage * 0.32 * Math.min(1, b.since / 330);
  const keep = c.budget * 0.85;
  book(db, 'premio', prize, 'Clasificación en liga');
  if (bonus) book(db, 'directiva', bonus, 'Objetivo de la temporada');
  const works = getSetting(db, 'works');
  if (works) finishWorks(db, (JSON.parse(works) as { cap: number }).cap);
  void S;
  return Math.max(0, Math.round(keep + prize + bonus + lump));
}

export const KINDS: Record<string, string> = { taquilla: 'Taquilla', tienda: 'Tienda', bares: 'Bares', tv: 'Televisión', patrocinio: 'Patrocinio', premio: 'Premios', cantera: 'Fichajes de cantera', directiva: 'Directiva', venta: 'Ventas', cesion: 'Cesiones', sueldos: 'Sueldos', mantenimiento: 'Mantenimiento', fichaje: 'Fichajes', obras: 'Obras', indemnizacion: 'Indemnizaciones' };
export function financeView(db: Db) {
  const u = uni(db), c = club(db, u.user_club_id!);
  const rows = db.rows<{ kind: string; total: number; n: number }>('SELECT kind, SUM(amount) AS total, COUNT(*) AS n FROM ledger WHERE season = ? GROUP BY kind', [u.season]);
  const crowd = JSON.parse(getSetting(db, 'crowd_last') ?? 'null') as { crowd: number; cap: number; full: boolean } | null;
  const works = JSON.parse(getSetting(db, 'works') ?? 'null') as { cap: number; at: number } | null;
  const cr = db.rows<{ note: string }>("SELECT note FROM ledger WHERE season = ? AND kind = 'taquilla'", [u.season]).map((r) => Number((r.note ?? '').replace(/\D/g, ''))).filter((x) => x > 0);
  return {
    budget: c.budget, wages: paid(db, c.id), wageBudget: c.wage_budget, capacity: c.capacity,
    lines: rows.map((r) => ({ ...r, name: KINDS[r.kind] ?? r.kind })).sort((a, b) => b.total - a.total),
    auto: ticketAuto(db), next: (() => { const n = db.rows<FixtureRow & { riv: string }>('SELECT f.*, c.name AS riv FROM fixture f JOIN club c ON c.id = f.away_id WHERE f.season = ? AND f.played = 0 AND f.home_id = ? ORDER BY f.day LIMIT 1', [u.season, c.id])[0]; return n ? { riv: n.riv, ...gateOf(db, n) } : null; })(),
    ticket: ticketMul(db), price: price0(db) * ticketMul(db), demand: Math.round(demand(db)), crowd, avg: cr.length ? Math.round(cr.reduce((a, b) => a + b, 0) / cr.length) : null,
    stadium: stadiumPlan(db), works: works ? { cap: works.cap, days: Math.max(0, works.at - (u.season * 400 + u.day)) } : null,
    facilities: [...TRADE, ...SPORT].map((k) => { const n = facility(db, k), now = yearly(db, k, n), next = n < 5 ? yearly(db, k, n + 1) : null; return { k, level: n, cost: facilityCost(db, k), gives: now, more: now !== null && next !== null ? next - now : null }; }),
  };
}
