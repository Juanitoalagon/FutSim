/** Objetivo de la directiva: según el nivel de tu club frente al resto de su liga. */
import type { Db } from './schema';
import { getWorld } from './worldcfg';

export function boardObjective(db: Db, clubId: number): { text: string; target: number } {
  const c = db.rows<{ comp_id: number }>('SELECT comp_id FROM club WHERE id = ?', [clubId])[0]!;
  const rivals = db.rows<{ id: number; level: number }>('SELECT id, level FROM club WHERE comp_id = ? ORDER BY level DESC', [c.comp_id]);
  const rank = rivals.findIndex((r) => r.id === clubId) + 1;
  const w = getWorld(db);
  const n = rivals.length;
  if (c.comp_id === 1) {
    const [cl, el, co] = w.euro;
    const eu = cl + el + co;
    if (rank <= 2) return { text: `Ganar ${w.l1Short}`, target: 1 };
    if (cl && rank <= cl) return { text: `Entrar en Champions (top ${cl})`, target: cl };
    if (eu && rank <= eu + 1) return { text: `Puestos europeos (top ${eu})`, target: eu };
    if (rank <= Math.round(n * 0.6)) return { text: `Mitad de tabla (top ${Math.round(n * 0.6)})`, target: Math.round(n * 0.6) };
    return w.rel1 ? { text: `Salvar la categoría (top ${n - w.rel1})`, target: n - w.rel1 } : { text: `Acabar entre los ${n - 1} primeros`, target: n - 1 };
  }
  if (c.comp_id === 4 || c.comp_id === 6) {
    // Primera Federación: sube el primero, del 2.º al 5.º juegan el play-off y bajan cinco
    if (rank <= 2) return { text: 'Subir como primero de grupo', target: 1 };
    if (rank <= 7) return { text: 'Play-off de ascenso (top 5)', target: 5 };
    return rank <= 13 ? { text: 'Mitad de tabla (top 11)', target: 11 } : { text: 'Evitar el descenso (top 15)', target: 15 };
  }
  const up = w.up2Direct;
  if (rank <= up + 1) return { text: `Ascenso directo (top ${up})`, target: up };
  if (w.playoff && rank <= 8) return { text: 'Play-off de ascenso (top 6)', target: up + 4 };
  if (rank <= Math.round(n * 0.7)) return { text: `Mitad de tabla (top ${Math.round(n * 0.55)})`, target: Math.round(n * 0.55) };
  return { text: `Evitar el descenso (top ${n - Math.max(1, w.rel2)})`, target: n - Math.max(1, w.rel2) };
}
