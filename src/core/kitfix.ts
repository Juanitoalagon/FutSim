/** Camisetas de clubes conocidos (rayas, aros, mitades): el archivo de plantillas solo trae los colores. */
import type { Kit, Pattern } from './clubs';
import { norm } from './importer';
import type { Db } from './schema';

const W = '#f4f4f4', K = '#141414';
const RAW: [string, string, string, string, Pattern][] = [
  // nombre en los datos | camiseta | segundo color | pantalón | dibujo
  ['Newcastle United', W, K, K, 'stripes'], ['Brighton & Hove Albion', '#1a55b8', W, W, 'stripes'], ['Brentford', '#e0182c', W, K, 'stripes'],
  ['AFC Bournemouth', '#d4141f', K, K, 'stripes'], ['Crystal Palace', '#1b458f', '#c4122e', '#1b458f', 'stripes'], ['Sunderland', '#e01a22', W, K, 'stripes'],
  ['Hull City', '#f5a300', K, K, 'stripes'], ['Coventry City', '#6fb9ee', W, '#6fb9ee', 'solid'], ['Manchester United', '#d01721', K, W, 'solid'],
  ['Arsenal', '#d8101f', W, W, 'solid'], ['Aston Villa', '#6d0f35', '#95bfe5', W, 'solid'], ['Manchester City', '#7db8e8', W, W, 'solid'],
  ['Tottenham Hotspur', W, '#132257', '#132257', 'solid'], ['Chelsea', '#1a3fa0', W, '#1a3fa0', 'solid'], ['Everton', '#1a3f9c', W, W, 'solid'],
  ['Fulham', W, K, K, 'solid'], ['Leeds United', W, '#1d428a', W, 'solid'], ['Nottingham Forest', '#d01721', W, W, 'solid'], ['Ipswich Town', '#1e4fa3', W, W, 'solid'],
  ['Burnley', '#7a1238', '#95bfe5', W, 'solid'], ['West Ham United', '#7a1238', '#95bfe5', W, 'solid'], ['Wolverhampton Wanderers', '#f5b01a', K, K, 'solid'],
  ['Southampton', '#d71a28', W, K, 'stripes'], ['Stoke City', '#d71a28', W, W, 'stripes'], ['Sheffield United', '#d71a28', W, K, 'stripes'], ['Sheffield Wednesday', '#1a55b8', W, K, 'stripes'],
  ['West Bromwich Albion', '#14285c', W, W, 'stripes'], ['Queens Park Rangers', '#1d5ba4', W, W, 'hoops'], ['Reading', '#1a4fa0', W, '#1a4fa0', 'hoops'],
  ['Celtic', '#0f8f4a', W, W, 'hoops'], ['Sporting CP', '#0a7a48', W, K, 'hoops'], ['FC Porto', '#1450a0', W, '#1450a0', 'stripes'],
  ['Lombardia FC', '#0b2f9c', K, K, 'stripes'], ['Inter', '#0b2f9c', K, K, 'stripes'], ['Milano FC', '#c2121f', K, W, 'stripes'], ['Milan', '#c2121f', K, W, 'stripes'],
  ['AC Milan', '#c2121f', K, W, 'stripes'], ['Juventus', W, K, W, 'stripes'], ['Bergamo Calcio', '#1e5fb8', K, K, 'stripes'], ['Atalanta', '#1e5fb8', K, K, 'stripes'],
  ['Udinese', W, K, K, 'stripes'], ['Sassuolo', '#1f9a4c', K, K, 'stripes'], ['Bologna', '#a8192c', '#1a2f6b', W, 'stripes'], ['Cagliari', '#b8122a', '#14285c', '#14285c', 'halves'],
  ['Genoa', '#b8122a', '#14285c', '#14285c', 'halves'], ['Venezia', K, '#e87722', K, 'solid'], ['Latium', '#8cc7ee', W, W, 'solid'], ['Lazio', '#8cc7ee', W, W, 'solid'],
  ['Napoli', '#199fd6', W, W, 'solid'], ['Roma', '#8e1f2f', '#f0bc42', '#8e1f2f', 'solid'], ['Fiorentina', '#5b2a86', W, '#5b2a86', 'solid'], ['Torino', '#7d1d2e', W, W, 'solid'],
  ['Lecce', '#f5d000', '#c8102e', '#1a3f94', 'stripes'], ['Frosinone', '#f7dc1a', '#1a4fa0', '#1a4fa0', 'solid'], ['Parma', W, K, K, 'solid'], ['Monza', '#d71a28', W, '#d71a28', 'solid'], ['Como', '#1a3f94', W, '#1a3f94', 'solid'],
  ['AS Monaco', '#e02030', W, W, 'halves'], ['RC Lens', '#e0142c', '#f5c400', K, 'stripes'], ['OGC Nice', '#c8102e', K, K, 'stripes'], ['Stade Rennais', '#d8101f', K, K, 'solid'],
  ['Le Havre AC', '#6fb9ee', '#14285c', '#14285c', 'solid'], ['Toulouse FC', '#5b3f98', W, '#5b3f98', 'solid'], ['FC Lorient', '#f07818', K, K, 'solid'], ['Olympique de Marseille', W, '#2faee0', W, 'solid'],
  ['Olympique Lyonnais', W, '#1a3f94', W, 'solid'], ['Paris Saint-Germain', '#0b2a5c', '#d8102e', '#0b2a5c', 'solid'], ['LOSC Lille', '#d8172a', '#20325f', '#20325f', 'solid'],
  ['VfB Stuttgart', W, '#e02020', W, 'hoops'], ["Borussia M'gladbach", W, K, W, 'solid'], ['Eintracht Frankfurt', K, '#e0142c', K, 'solid'], ['Bayern München', '#dc052d', W, '#dc052d', 'solid'],
  ['RB Leipzig', W, '#dd0741', '#dd0741', 'solid'], ['Bayer 04 Leverkusen', '#e02020', K, '#e02020', 'solid'], ['Werder Bremen', '#1a8a4c', W, W, 'solid'], ['Hamburger SV', W, '#1a55a8', '#d8172a', 'solid'], ['1. FC Köln', W, '#e0142c', W, 'solid'],
  ['Hertha BSC', '#1a4fa0', W, '#1a4fa0', 'stripes'], ['MSV Duisburg', '#1a4fa0', W, W, 'hoops'],
  ['PSV', '#e01a22', W, W, 'stripes'], ['Feyenoord', '#e01a22', W, K, 'halves'], ['Ajax', W, '#d2122e', W, 'solid'], ['FC Utrecht', '#e01020', W, W, 'halves'],
  ['Galatasaray', '#a71f2c', '#fdb913', '#a71f2c', 'halves'], ['Galatasaray SK', '#a71f2c', '#fdb913', '#a71f2c', 'halves'], ['Fenerbahçe SK', '#1d3a78', '#ffed00', W, 'stripes'], ['Club Brugge KV', '#0a70b8', K, K, 'stripes'],
];
const MAP = new Map(RAW.map((r) => [norm(r[0]), r]));

export function knownKit(name: string): Kit | null {
  const r = MAP.get(norm(name));
  return r ? { shirt: r[1], shirt2: r[2], shorts: r[3], socks: r[1], pattern: r[4] } : null;
}
/** Letras rumanas que llegaron rotas en los datos («?» en medio del nombre): ț ante «iu» y ș en lo demás. */
export function mendName(s: string): string {
  return s.replace(/(\p{L})\?(?=\p{L})/gu, (_, a: string, i: number, all: string) => a + (/^iu/i.test(all.slice(i + 2)) ? 'ț' : 'ș'));
}
export function mendNames(db: Db) {
  for (const p of db.rows<{ id: number; name: string; short: string }>("SELECT id, name, short FROM player WHERE name LIKE '%?%' OR short LIKE '%?%'")) {
    const n = mendName(p.name), sh = mendName(p.short);
    if (n !== p.name || sh !== p.short) db.exec('UPDATE player SET name = ?, short = ? WHERE id = ?', [n, sh, p.id]);
  }
}
/** Partidas creadas antes de la 1.3: pone al día las camisetas de los clubes extranjeros. */
export function refreshKits(db: Db) {
  for (const c of db.rows<{ id: number; name: string; kits: string }>("SELECT id, name, kits FROM club WHERE country IS NOT NULL AND country != 'Spain'")) {
    const home = knownKit(c.name);
    if (!home) continue;
    const k = JSON.parse(c.kits);
    if (k.home?.pattern !== 'solid') continue;
    db.exec('UPDATE club SET kits = ? WHERE id = ?', [JSON.stringify({ ...k, home }), c.id]);
  }
}
