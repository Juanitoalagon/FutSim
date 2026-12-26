/**
 * La tercera categoría de España: Primera Federación, dos grupos de 20 con calendario propio, y por debajo la bolsa de
 * Segunda Federación (sin calendario). Los clubes, la ciudad y el estadio son los de verdad; sus jugadores, inventados.
 */
import type { Kit, Pattern } from './clubs';
import { ensureCoaches } from './coach';
import { genSquad, marketWage } from './generate';
import { norm } from './importer';
import { Rng, mixSeed } from './rng';
import type { Db } from './schema';
import { getWorld, setWorld } from './worldcfg';
import { assignShirts } from './shirts';
import { insertPlayer, wageBudgetFor } from './world';

/** Grupo 1, grupo 2 y la bolsa de la que suben. */
export const G1 = 4, G2 = 6, BELOW = 7;
export const isThird = (comp: number) => comp === G1 || comp === G2;
export const isLeague = (comp: number) => comp === 1 || comp === 2 || isThird(comp) || (comp >= 100 && comp < 300);

// nombre | abreviatura | ciudad | estadio | aforo | nivel | camiseta | calzón | 2.º color (franjas)
const T1 = `Arenas|ARE|Getxo|Gobela|2000|59|#c8102e|#111111|#111111
Avilés|AVI|Avilés|Román Suárez Puerta|5400|63|#1f5aa8|#1f5aa8|#f4f4f4
Barakaldo|BKD|Barakaldo|Lasesarre|7960|62|#f2c12e|#111111|#111111
Bilbao Athletic|BIL|Bilbao|Lezama|3250|64|#ee2523|#111111|#f4f4f4
Cacereño|CAC|Cáceres|Príncipe Felipe|7000|61|#0b7a3b|#f4f4f4|
Coria|COR|Coria|La Isla|3000|58|#4aa3df|#f4f4f4|
Deportivo Fabril|FAB|Abegondo|Cidade Deportiva de Abegondo|1000|61|#1f5aa8|#1f5aa8|#f4f4f4
Extremadura|EXT|Almendralejo|Francisco de la Hera|11580|60|#a50044|#0a3a8a|#0a3a8a
UD Logroñés|LOG|Logroño|Las Gaunas|16000|64|#f4f4f4|#c8102e|
Lugo|LUG|Lugo|Anxo Carro|7070|65|#c8102e|#f4f4f4|#f4f4f4
Mérida|MER|Mérida|Estadio Romano|14600|62|#f4f4f4|#111111|
UD Ourense|OUR|Ourense|O Couto|5659|59|#c8102e|#0a3a8a|
Pontevedra|PTV|Pontevedra|Pasarón|12000|64|#7a1631|#0a3a8a|
Real Unión|RUN|Irun|Gal|5000|60|#f4f4f4|#111111|
Unionistas|UNI|Salamanca|Reina Sofía|5000|62|#f4f4f4|#111111|
Zamora|ZAM|Zamora|Ruta de la Plata|7813|61|#c8102e|#0a3a8a|#f4f4f4`;
const T2 = `Águilas|AGU|Águilas|El Rubial|4000|59|#1f5aa8|#f4f4f4|#f4f4f4
Algeciras|ALG|Algeciras|Nuevo Mirador|7200|63|#c8102e|#0a3a8a|#f4f4f4
Antequera|ANT|Antequera|El Maulí|6000|63|#0b7a3b|#f4f4f4|#f4f4f4
Atlético Madrileño|ATB|Alcalá de Henares|Alcalá de Henares|2685|65|#cb3524|#262f61|#f4f4f4
Cartagena|CAR|Cartagena|Cartagonova|15105|65|#111111|#111111|#f4f4f4
Europa|EUR|Barcelona|Can Dragó|3000|61|#f4f4f4|#1f5aa8|
Real Jaén|JAE|Jaén|La Victoria|12569|62|#f4f4f4|#f4f4f4|
Juventud Torremolinos|TOR|Torremolinos|El Pozuelo|3000|60|#0b7a3b|#f4f4f4|#f4f4f4
Rayo Majadahonda|MAJ|Majadahonda|Cerro del Espino|3865|61|#f4f4f4|#0a3a8a|
Real Madrid Castilla|RMC|Madrid|Alfredo di Stéfano|6000|67|#f4f4f4|#f4f4f4|
Sant Andreu|SAN|Barcelona|Narcís Sala|6653|62|#f2c12e|#0a3a8a|#c8102e
Teruel|TER|Teruel|Pinilla|4500|60|#c8102e|#c8102e|
Villarreal B|VLB|Vila-real|Mini Estadi|4600|66|#ffe14d|#ffe14d|`;
const T3 = `Numancia|NUM|Soria|Los Pajaritos|8261|59|#c8102e|#0a3a8a|
Badajoz|BAD|Badajoz|Nuevo Vivero|14898|58|#111111|#111111|#f4f4f4
Marbella|MAR|Marbella|Municipal de Marbella|7300|58|#f4f4f4|#f4f4f4|
Salamanca|SAL|Salamanca|Helmántico|17341|58|#f4f4f4|#111111|
Linares|LIN|Linares|Linarejos|10000|58|#1f5aa8|#1f5aa8|#c8102e
Guadalajara|GUA|Guadalajara|Pedro Escartín|8000|58|#5a2d82|#f4f4f4|
Talavera|TAL|Talavera de la Reina|El Prado|5000|58|#1f5aa8|#f4f4f4|#f4f4f4
Barça Atlètic|BAT|Barcelona|Johan Cruyff|6000|62|#a50044|#0b4ea2|#003a80
Betis Deportivo|BTD|Sevilla|Luis del Sol|1300|60|#00954c|#f4f4f4|#f4f4f4
Sevilla Atlético|SEA|Sevilla|Jesús Navas|8000|60|#f4f4f4|#f4f4f4|
Reus FCR|REU|Reus|Municipal de Reus|4300|57|#c8102e|#111111|#111111
Terrassa|TRR|Terrassa|Olímpic|11500|57|#c8102e|#0a3a8a|
Alcoyano|ALY|Alcoy|El Collao|4850|57|#1f5aa8|#f4f4f4|#f4f4f4
UCAM Murcia|UCA|Murcia|La Condomina|6000|58|#1f3a6e|#c9a227|
Orihuela|ORI|Orihuela|Los Arcos|7000|57|#f2c12e|#0a3a8a|
SD Logroñés|SDL|Logroño|Las Gaunas|16000|57|#c8102e|#0a3a8a|#f4f4f4
Sestao River|SES|Sestao|Las Llanas|8905|58|#0b7a3b|#111111|#111111
Compostela|COM|Santiago de Compostela|Vero Boquete|16666|57|#1f5aa8|#f4f4f4|#f4f4f4
Xerez|XER|Jerez de la Frontera|Chapín|20523|58|#1f5aa8|#1f5aa8|`;
/** Los que ya existían en el juego: a qué grupo van. */
const KNOWN: Record<string, number> = { mirandes: G1, 'cultural leonesa': G1, 'racing ferrol': G1, ponferradina: G1, alcorcon: G2, gimnastic: G2, hercules: G2, huesca: G2, ibiza: G2, 'real murcia': G2, 'real zaragoza': G2, recreativo: BELOW };
/** Otros nombres con los que puede estar un club en los datos. */
const ALIAS: Record<string, string[]> = { 'barca atletic': ['fc barcelona b', 'barcelona atletic', 'barcelona b'], 'real madrid castilla': ['real madrid b', 'rm castilla'], 'bilbao athletic': ['athletic club b', 'athletic b'], 'atletico madrileno': ['atletico madrid b', 'atletico de madrid b'], cartagena: ['fc cartagena'], lugo: ['cd lugo'], numancia: ['cd numancia'] };

const kitOf = (shirt: string, shorts: string, s2: string): Kit => ({ shirt, shirt2: s2 || shirt, shorts, socks: shorts, pattern: (s2 ? 'stripes' : 'solid') as Pattern });

/** Monta la tercera categoría (partidas nuevas y las que venían de antes de la 2.3). Devuelve si la hay. */
export function setupLower(db: Db, season: number, seed: number): boolean {
  const w = getWorld(db);
  if (w.country !== 'Spain' || !w.l2) return false;
  if (w.third) return true;
  const rng = new Rng(mixSeed(seed, 4004));
  const put = (id: number, code: string, name: string, short: string, kind: string, tier: number) => {
    if (db.rows('SELECT 1 FROM competition WHERE id = ?', [id]).length) db.exec('UPDATE competition SET code = ?, name = ?, short = ?, kind = ?, tier = ? WHERE id = ?', [code, name, short, kind, tier, id]);
    else db.exec('INSERT INTO competition (id, code, name, short, kind, tier, country) VALUES (?,?,?,?,?,?,?)', [id, code, name, short, kind, tier, 'Spain']);
  };
  put(G1, 'L3A', 'Primera Federación · Grupo 1', '1ª Fed. G1', 'league', 3);
  put(G2, 'L3B', 'Primera Federación · Grupo 2', '1ª Fed. G2', 'league', 3);
  put(BELOW, 'L4', 'Segunda Federación', '2ª Fed.', 'pool', 4);
  const clean = (s: string) => norm(s).replace(/\b(cd|ud|sd|cf|fc|ad|rc|club)\b/g, '').trim();
  const have = new Set(db.rows<{ name: string; full: string }>('SELECT name, full FROM club').flatMap((c) => [norm(c.name), norm(c.full), clean(c.name)]));
  const used = new Set(db.rows<{ name: string }>('SELECT name FROM player').map((r) => r.name));
  const shorts = new Set(db.rows<{ short: string }>('SELECT short FROM club WHERE comp_id IN (1, 2, 4)').map((r) => r.short));
  // los que ya estaban en categorías inferiores (de siempre o porque bajaron)
  for (const c of db.rows<{ id: number; name: string }>('SELECT id, name FROM club WHERE comp_id = 4 ORDER BY level DESC, id')) {
    const g = KNOWN[norm(c.name)] ?? (Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM club WHERE comp_id = ?', [G2])[0]!.n) < 8 ? G2 : G1);
    if (g !== G1) db.exec('UPDATE club SET comp_id = ? WHERE id = ?', [g, c.id]);
  }
  const add = (rows: string, comp: number) => {
    for (const line of rows.split('\n')) {
      const [name, code, city, stadium, cap, lv, shirt, short, s2] = line.split('|') as [string, string, string, string, string, string, string, string, string];
      if ([name, ...(ALIAS[norm(name)] ?? [])].some((x) => have.has(norm(x)) || have.has(clean(x)))) continue;
      const level = Number(lv);
      let ab = code;
      for (let i = 2; shorts.has(ab); i++) ab = `${code.slice(0, 2)}${i}`;
      shorts.add(ab);
      const light = parseInt(shirt.slice(1, 3), 16) > 200 && parseInt(shirt.slice(3, 5), 16) > 180;
      db.exec("INSERT INTO club (name, full, short, city, stadium, capacity, comp_id, level, budget, wage_budget, kits, aliases, country) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'Spain')", [
        name, name, ab, city, stadium, Number(cap), comp, level, Math.round(3e5 * Math.exp((level - 57) * 0.16) / 1e4) * 1e4, Math.round(wageBudgetFor(level, 2)),
        JSON.stringify({ home: kitOf(shirt, short, s2), away: kitOf(light ? '#1f2a44' : '#f4f4f4', light ? '#1f2a44' : '#f4f4f4', ''), style: null }), JSON.stringify([name]),
      ]);
      const id = Number(db.rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0]!.id);
      for (const g of genSquad(rng, level, season, used, 1.5)) insertPlayer(db, { ...g, wage: marketWage(g.ovr, season - g.birth_year, level) }, id, season, level, null, rng.int(1, 3));
      assignShirts(db, id);
    }
  };
  add(T1, G1);
  add(T2, G2);
  add(T3, BELOW);
  balance(db);
  ensureCoaches(db, rng.int(1, 1e9), season);
  setWorld(db, { ...w, third: true, pool: 'Primera Federación' });
  return true;
}
/** Deja 20 en cada grupo: si sobra alguno, baja el más flojo; si falta, sube el mejor de abajo (nunca se toca tu club). */
export function balance(db: Db) {
  const me = db.rows<{ m: number | null }>('SELECT user_club_id AS m FROM universe LIMIT 1')[0]?.m ?? -1;
  const n = (g: number) => Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM club WHERE comp_id = ?', [g])[0]!.n);
  for (const [a, b] of [[G1, G2], [G2, G1]] as const) while (n(a) > 20 && n(b) < 20) db.exec('UPDATE club SET comp_id = ? WHERE id = (SELECT id FROM club WHERE comp_id = ? AND id != ? ORDER BY level, id LIMIT 1)', [b, a, me]);
  for (const g of [G1, G2]) {
    while (n(g) > 20) db.exec('UPDATE club SET comp_id = ? WHERE id = (SELECT id FROM club WHERE comp_id = ? AND id != ? ORDER BY level, id LIMIT 1)', [BELOW, g, me]);
    while (n(g) < 20 && n(BELOW) > 0) db.exec('UPDATE club SET comp_id = ? WHERE id = (SELECT id FROM club WHERE comp_id = ? ORDER BY level DESC, id LIMIT 1)', [g, BELOW]);
  }
}
