/** Histórico de un club: títulos, tablas de siempre, récords y temporada a temporada. */
import { CUP_ROUND_NAME } from './world';
import type { Db } from './schema';
import { getUniverse, standings } from './season';
import { getWorld } from './worldcfg';

export interface HistPlayer { id: number; short: string; here: boolean; pos: string; from: number; to: number; gp: number; gs: number; mins: number; g: number; a: number; cs: number; yc: number; rc: number; r: number; saves: number }
export interface HistSeason { season: number; comp: string; pos: number | null; pts: number | null; w: number; d: number; l: number; gf: number; gc: number; cup: string; euro: string; top: string; now: boolean }
type Fx = { season: number; comp_id: number; round: number; label: string | null; home_id: number; away_id: number; hg: number; ag: number; hp: number | null; ap: number | null; day: number; id: number };

export function clubHistory(db: Db, clubId: number, label: (c: number) => string) {
  const u = getUniverse(db)!, w = getWorld(db);
  const names = new Map(db.rows<{ id: number; name: string; short: string }>('SELECT id, name, short FROM club').map((c) => [c.id, c]));
  // lo de cada jugador con esta camiseta, por temporada
  const per = db.rows<{ player_id: number; season: number; comp_id: number; gp: number; gs: number; mins: number; g: number; a: number; cs: number; yc: number; rc: number; r: number; saves: number }>(
    `SELECT player_id, season, comp_id, gp, gs, mins, goals AS g, assists AS a, cs, yc, rc, rating * gp AS r, saves FROM pseason WHERE club_id = ?
     UNION ALL SELECT player_id, season, comp_id, COUNT(*), SUM(started), SUM(minutes), SUM(goals), SUM(assists), SUM(CASE WHEN pos = 'GK' AND conceded = 0 AND minutes >= 60 THEN 1 ELSE 0 END), SUM(yellow), SUM(red), SUM(rating), SUM(saves)
     FROM pmatch WHERE club_id = ? AND minutes > 0 GROUP BY player_id, season, comp_id`, [clubId, clubId]);
  const info = new Map(db.rows<{ id: number; short: string; club_id: number | null; positions: string }>(`SELECT id, short, club_id, positions FROM player WHERE id IN (SELECT player_id FROM pseason WHERE club_id = ? UNION SELECT player_id FROM pmatch WHERE club_id = ?)`, [clubId, clubId]).map((p) => [p.id, p]));
  const all = new Map<number, HistPlayer>(), year = new Map<string, HistPlayer & { season: number }>();
  const add = (o: HistPlayer, x: (typeof per)[number]) => { for (const k of ['gp', 'gs', 'mins', 'g', 'a', 'cs', 'yc', 'rc', 'r', 'saves'] as const) o[k] += Number(x[k] ?? 0); o.from = Math.min(o.from, x.season); o.to = Math.max(o.to, x.season); };
  for (const x of per) {
    const p = info.get(x.player_id);
    if (!p) continue;
    const nu = (): HistPlayer => ({ id: p.id, short: p.short, here: p.club_id === clubId, pos: p.positions.split(',')[0]!, from: x.season, to: x.season, gp: 0, gs: 0, mins: 0, g: 0, a: 0, cs: 0, yc: 0, rc: 0, r: 0, saves: 0 });
    add(all.get(p.id) ?? all.set(p.id, nu()).get(p.id)!, x);
    const k = `${p.id}|${x.season}`;
    add(year.get(k) ?? year.set(k, { ...nu(), season: x.season }).get(k)!, x);
  }
  const players = [...all.values()].map((p) => ({ ...p, r: p.gp ? p.r / p.gp : 0 }));
  const years = [...year.values()].map((p) => ({ ...p, r: p.gp ? p.r / p.gp : 0 }));

  // partidos
  const fx = db.rows<Fx>('SELECT id, season, comp_id, round, label, home_id, away_id, hg, ag, hp, ap, day FROM fixture WHERE played = 1 AND (home_id = ? OR away_id = ?) ORDER BY season, day', [clubId, clubId]);
  const view = (f: Fx) => { const home = f.home_id === clubId; return { f, gf: home ? f.hg : f.ag, gc: home ? f.ag : f.hg, vs: names.get(home ? f.away_id : f.home_id)?.name ?? '?', home, p: f.hp !== null ? (home ? f.hp - f.ap! : f.ap! - f.hp) : 0 }; };
  const ms = fx.map(view);
  const hist = db.rows<{ season: number; comp_id: number; pos: number; pts: number }>('SELECT season, comp_id, pos, pts FROM history WHERE club_id = ? ORDER BY season', [clubId]);
  const champs = db.rows<{ key: string }>("SELECT key FROM settings WHERE CAST(value AS INTEGER) = ? AND (key LIKE 'cup_champ_%' OR key LIKE 'euro_champ_%' OR key LIKE 'champ_%')", [clubId]).map((r) => r.key);
  const titles = new Map<string, number[]>();
  const won = (name: string, s: number) => { (titles.get(name) ?? titles.set(name, []).get(name)!).push(s); };
  for (const h of hist) if (h.pos === 1) won(label(h.comp_id), h.season);
  for (const k of champs) { const t = k.split('_'), y = Number(t[t.length - 1]); won(k.startsWith('cup_') ? w.cup : label(Number(t[t.length - 2])), y); }

  const played = [...new Set([...ms.map((m) => m.f.season), ...hist.map((h) => h.season)])].sort((a, b) => b - a);
  const seasons: HistSeason[] = played.map((s) => {
    const l = ms.filter((m) => m.f.season === s), h = hist.find((x) => x.season === s), now = s === u.season;
    const lg = h?.comp_id ?? l.find((m) => !m.f.label && (m.f.comp_id < 8 || m.f.comp_id >= 100) && m.f.comp_id !== 3)?.f.comp_id ?? 0;
    const li = l.filter((m) => m.f.comp_id === lg && !m.f.label);
    const t = now && lg ? standings(db, s, lg) : [], at = t.findIndex((r) => r.club_id === clubId);
    const reach = (list: typeof l, win: string) => { const x = list[list.length - 1]; if (!x) return ''; if (champs.includes(win)) return 'Campeón'; const n = x.f.label?.replace(/ · (ida|vuelta)$/, '') ?? (x.f.comp_id === 3 ? CUP_ROUND_NAME[x.f.round - 1]! : 'Fase de liga'); return n === 'Final' && !now ? 'Subcampeón' : n; };
    const eu = l.filter((m) => m.f.comp_id >= 10 && m.f.comp_id <= 12), ec = eu[0]?.f.comp_id;
    const best = years.filter((p) => p.season === s && p.g > 0).sort((a, b) => b.g - a.g)[0];
    return { season: s, comp: lg ? label(lg) : '', pos: h?.pos ?? (at >= 0 && t[at]!.pj ? at + 1 : null), pts: h?.pts ?? (at >= 0 ? t[at]!.pts : null), w: li.filter((m) => m.gf > m.gc).length, d: li.filter((m) => m.gf === m.gc).length, l: li.filter((m) => m.gf < m.gc).length,
      gf: li.reduce((x, m) => x + m.gf, 0), gc: li.reduce((x, m) => x + m.gc, 0), cup: reach(l.filter((m) => m.f.comp_id === 3), `cup_champ_${s}`), euro: ec ? `${label(ec)}: ${reach(eu, `euro_champ_${ec}_${s}`).toLowerCase()}` : '', top: best ? `${best.short} (${best.g})` : '', now };
  });

  // récords
  const rec: { k: string; v: string; who: string; when: string; pid?: number }[] = [];
  const yr = (s: number) => `${s}-${String((s + 1) % 100).padStart(2, '0')}`;
  const big = (k: string, list: typeof ms, sc: (m: (typeof ms)[number]) => number) => { const m = [...list].sort((a, b) => sc(b) - sc(a))[0]; if (m) rec.push({ k, v: `${m.gf}-${m.gc}`, who: `${m.home ? 'en casa contra el' : 'en el campo del'} ${m.vs}`, when: `${label(m.f.comp_id)}, ${yr(m.f.season)}` }); };
  big('Mayor victoria', ms.filter((m) => m.gf > m.gc), (m) => (m.gf - m.gc) * 10 + m.gf);
  big('Mayor derrota', ms.filter((m) => m.gf < m.gc), (m) => (m.gc - m.gf) * 10 + m.gc);
  big('Partido con más goles', ms, (m) => m.gf + m.gc);
  const run = (ok: (m: (typeof ms)[number]) => boolean) => { let n = 0, best = 0, end = 0; for (const m of ms) { n = ok(m) ? n + 1 : 0; if (n > best) { best = n; end = m.f.season; } } return { best, end }; };
  for (const [k, ok] of [['Victorias seguidas', (m: (typeof ms)[number]) => m.gf > m.gc], ['Partidos seguidos sin perder', (m: (typeof ms)[number]) => m.gf >= m.gc], ['Partidos seguidos marcando', (m: (typeof ms)[number]) => m.gf > 0], ['Porterías a cero seguidas', (m: (typeof ms)[number]) => m.gc === 0]] as const) { const x = run(ok); if (x.best > 1) rec.push({ k, v: String(x.best), who: 'el equipo', when: yr(x.end) }); }
  const done = seasons.filter((s) => !s.now && s.pos);
  const most = (k: string, sc: (s: HistSeason) => number, show: (s: HistSeason) => string) => { const s = [...done].sort((a, b) => sc(b) - sc(a))[0]; if (s) rec.push({ k, v: show(s), who: s.comp, when: yr(s.season) }); };
  most('Mejor clasificación', (s) => -(s.pos! + (hist.find((h) => h.season === s.season)!.comp_id === 1 ? 0 : hist.find((h) => h.season === s.season)!.comp_id === 2 ? 100 : 200)), (s) => `${s.pos}º`);
  most('Más puntos', (s) => s.pts ?? 0, (s) => String(s.pts));
  most('Más goles a favor', (s) => s.gf, (s) => String(s.gf));
  most('Menos goles en contra', (s) => -s.gc, (s) => String(s.gc));
  const py = (k: string, f: 'g' | 'a' | 'cs' | 'gp' | 'r', show: (n: number) => string = String, ok: (p: (typeof years)[number]) => boolean = () => true) => { const p = years.filter((x) => x[f] > 0 && ok(x)).sort((a, b) => b[f] - a[f])[0]; if (p) rec.push({ k, v: show(p[f]), who: p.short, when: yr(p.season), pid: p.id }); };
  py('Más goles en una temporada', 'g');
  py('Más asistencias en una temporada', 'a');
  py('Más porterías a cero en una temporada', 'cs');
  py('Mejor nota media en una temporada', 'r', (n) => n.toFixed(2).replace('.', ','), (p) => p.mins >= 1500);
  const deal = (k: string, col: string) => { const t = db.rows<{ short: string; fee: number; season: number; o: number | null; pid: number }>(`SELECT p.short, t.fee, t.season, ${col === 'to_club' ? 't.from_club' : 't.to_club'} AS o, p.id AS pid FROM transfer t JOIN player p ON p.id = t.player_id WHERE t.${col} = ? AND t.fee > 0 ORDER BY t.fee DESC LIMIT 1`, [clubId])[0]; if (t) rec.push({ k, v: `${(t.fee / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 1 })} M€`, who: `${t.short}${t.o ? ` (${names.get(t.o)?.name ?? ''})` : ''}`, when: yr(t.season), pid: t.pid }); };
  deal('Fichaje más caro', 'to_club');
  deal('Venta más cara', 'from_club');

  const tot = { gp: ms.length, w: ms.filter((m) => m.gf > m.gc).length, d: ms.filter((m) => m.gf === m.gc).length, l: ms.filter((m) => m.gf < m.gc).length, gf: ms.reduce((x, m) => x + m.gf, 0), gc: ms.reduce((x, m) => x + m.gc, 0), cs: ms.filter((m) => m.gc === 0).length };
  const awards = db.rows<{ season: number; comp_id: number; kind: string; short: string; player_id: number; value: number }>('SELECT a.season, a.comp_id, a.kind, a.player_id, a.value, p.short FROM award a JOIN player p ON p.id = a.player_id WHERE a.club_id = ? ORDER BY a.season DESC', [clubId]).map((a) => ({ ...a, comp: label(a.comp_id) }));
  return { titles: [...titles].map(([name, s]) => ({ name, seasons: s.sort((a, b) => a - b) })).sort((a, b) => b.seasons.length - a.seasons.length), players, seasons, records: rec, tot, awards, since: played[played.length - 1] ?? u.season };
}
