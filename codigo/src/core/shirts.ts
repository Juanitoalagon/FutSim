/** Dorsales: reparto por puesto, a mano y ajuste automático cuando quedan números libres. */
import { addNews } from './news';
import { type Db, getSetting, setSetting } from './schema';

const PREF: Record<string, number[]> = { GK: [1, 13, 25], CB: [4, 5, 3, 15, 24, 22], LB: [3, 12, 18], RB: [2, 12, 22], LWB: [3, 12], RWB: [2, 22], CDM: [6, 5, 16, 18], CM: [8, 6, 14, 16, 20], LM: [11, 17], RM: [7, 17], CAM: [10, 8, 14, 20], LW: [11, 7, 17, 19], RW: [7, 11, 17, 19], ST: [9, 19, 21, 23], CF: [9, 10, 19] };
interface R { id: number; short: string; positions: string; ovr: number; shirt: number | null; shirt_lock: number }
const team = (db: Db, clubId: number) => db.rows<R>('SELECT id, short, positions, ovr, shirt, shirt_lock FROM player WHERE club_id = ? AND retired = 0 ORDER BY loan_ext IS NOT NULL, shirt_lock = club_id DESC, ovr DESC, id', [clubId]);

/** Da número a quien no tenga o repita el de otro (se lo queda el que lo tiene puesto a mano o, si no, el mejor). */
export function assignShirts(db: Db, clubId: number) {
  const ps = team(db, clubId), used = new Set<number>(), keep = new Set<number>();
  for (const p of ps) if (p.shirt && !used.has(p.shirt)) { used.add(p.shirt); keep.add(p.id); }
  for (const p of ps) {
    if (keep.has(p.id)) continue;
    let n = (PREF[p.positions.split(',')[0]!] ?? []).find((x) => !used.has(x));
    if (!n) for (let k = 2; k < 100; k++) if (!used.has(k)) { n = k; break; }
    used.add(n!);
    db.exec('UPDATE player SET shirt = ? WHERE id = ?', [n!, p.id]);
  }
}
/** Dorsal para quien haya llegado sin él (fichajes, cedidos) o repita el de un compañero. */
export function fillShirts(db: Db, clubId: number) {
  const r = db.rows<{ n: number; d: number }>('SELECT COUNT(*) AS n, COUNT(DISTINCT shirt) AS d FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [clubId])[0]!;
  if (r.n !== r.d) assignShirts(db, clubId);
}

const mine = (db: Db) => Number(db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m ?? 0);
export const shirtsAuto = (db: Db) => getSetting(db, 'shirts_auto') !== '0';
export const setShirtsAuto = (db: Db, v: boolean) => setSetting(db, 'shirts_auto', v ? '1' : '0');

/** Quién lleva cada número en tu equipo. */
export function shirtBoard(db: Db) {
  return { taken: team(db, mine(db)).filter((p) => p.shirt).map((p) => ({ n: p.shirt!, id: p.id, short: p.short })), auto: shirtsAuto(db) };
}
/** Pone un número a mano; si lo lleva un compañero, se los cambian. */
export function setShirt(db: Db, pid: number, n: number): { ok: boolean; msg: string } {
  const me = mine(db), p = db.rows<R & { club_id: number }>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p || p.club_id !== me) return { ok: false, msg: 'No es de tu equipo.' };
  if (!Number.isInteger(n) || n < 1 || n > 99) return { ok: false, msg: 'El dorsal va del 1 al 99.' };
  const other = team(db, me).find((x) => x.shirt === n && x.id !== pid);
  if (other) {
    if (p.shirt) db.exec('UPDATE player SET shirt = ? WHERE id = ?', [p.shirt, other.id]);
    else db.exec('UPDATE player SET shirt = NULL, shirt_lock = 0 WHERE id = ?', [other.id]);
  }
  db.exec('UPDATE player SET shirt = ?, shirt_lock = ? WHERE id = ?', [n, me, pid]);
  fillShirts(db, me);
  return { ok: true, msg: other ? `${p.short} llevará el ${n}. ${other.short} pasa a llevar el ${db.rows<{ s: number }>('SELECT shirt AS s FROM player WHERE id = ?', [other.id])[0]!.s}.` : `${p.short} llevará el ${n}.` };
}
/** Aprovecha los números que han quedado libres: los mejores cogen los de su puesto. Los puestos a mano no se tocan. */
export function tidyShirts(db: Db, news = false): string[] {
  const me = mine(db);
  if (!me) return [];
  fillShirts(db, me);
  const ps = team(db, me), used = new Set(ps.map((p) => p.shirt!)), out: string[] = [];
  [...ps].sort((a, b) => b.ovr - a.ovr || a.id - b.id).forEach((p, rank) => {
    if (p.shirt_lock === me || !p.shirt) return;
    const pref = PREF[p.positions.split(',')[0]!] ?? [], at = pref.indexOf(p.shirt);
    // un titular, a por uno de los suyos hasta el 11; el resto, solo si lleva un número alto
    const n = pref.find((x, i) => !used.has(x) && (at < 0 || i < at) && (rank < 13 ? x <= 11 || p.shirt! > 25 : p.shirt! > 25)) ?? (p.shirt > 25 ? Array.from({ length: 24 }, (_, i) => i + 2).find((x) => !used.has(x)) : undefined);
    if (!n || (p.shirt <= 11 && at >= 0)) return;
    used.delete(p.shirt);
    used.add(n);
    db.exec('UPDATE player SET shirt = ? WHERE id = ?', [n, p.id]);
    out.push(`${p.short}, del ${p.shirt} al ${n}`);
  });
  if (news && out.length) addNews(db, 'club', 'Cambian de dorsal', `${out.join('; ')}. Puedes ponerlos a mano en la ficha de cada jugador.`);
  return out;
}
