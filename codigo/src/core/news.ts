/** Bandeja de entrada: resultados, lesiones, fichajes y mensajes del entrenador. */
import type { Db } from './schema';

export function addNews(db: Db, kind: string, title: string, body: string, ref?: number) {
  const u = db.rows<{ season: number; day: number }>('SELECT season, day FROM universe LIMIT 1')[0];
  if (!u) return;
  db.exec('INSERT INTO news (season, day, kind, title, body) VALUES (?,?,?,?,?)', [u.season, u.day, kind, title, ref !== undefined ? `${body}§${ref}` : body]);
}
