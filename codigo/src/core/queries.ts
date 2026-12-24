/** Consultas para las pantallas. */
import { ATTR_KEYS, POS_ES, POS_ORDER, type Pos, cardStats } from './attributes';
import { compName, getWorld } from './worldcfg';
import { type CoachRow, coachFee, coachOf, coachOverall } from './coach';
import { askingFee, interest, loanSuitors, loanTerms, releaseCost, renewDemand, wageDemand, wagesOf } from './market';
import { EURO, euroFinalPlace, isEuro, legInfo } from './europe';
import { cupoOf } from './names';
import { type Db, getSetting } from './schema';
import { boardObjective } from './objective';
import { type FixtureRow, type PlayerRow, getClub, getUniverse, kitsOf, posList, readyTactic, standings, toSquad } from './season';
import { type Tactic, knowsPos, placeValue, slotPos, styleText, zoneMap, aiTactic } from './tactics';
import { CUP_ROUND_NAME, attrsOf, dayLabel, windowOpen } from './world';

const compCache = new WeakMap<object, Map<number, string>>();
export function compLabel(db: Db, comp: number): string {
  let m = compCache.get(db);
  if (!m) compCache.set(db, (m = new Map()));
  if (!m.has(comp)) {
    const w = getWorld(db);
    m.set(comp, comp <= 4 ? compName(w, comp) : db.rows<{ short: string }>('SELECT short FROM competition WHERE id = ?', [comp])[0]?.short ?? '');
  }
  return m.get(comp)!;
}
/** Para la interfaz: nombres de las competiciones de la partida y reglas. */
export function worldInfo(db: Db) {
  const w = getWorld(db);
  compCache.delete(db);
  const foreign = db.rows<{ id: number; name: string; short: string; country: string | null; tier: number }>("SELECT id, name, short, country, tier FROM competition WHERE kind = 'foreign' ORDER BY country, tier");
  const hasL2 = db.rows('SELECT 1 FROM club WHERE comp_id = 2 LIMIT 1').length > 0;
  const euro = db.rows<{ id: number; name: string; short: string }>("SELECT id, name, short FROM competition WHERE kind = 'euro' ORDER BY id").map((c) => ({ ...c, leagueRounds: EURO.find((e) => e.id === c.id)!.rounds, final: euroFinalPlace(c.id) }));
  return { ...w, hasL2, foreign, euroComps: euro };
}

export function fixtureView(db: Db, f: FixtureRow) {
  const h = getClub(db, f.home_id), a = getClub(db, f.away_id);
  return {
    id: f.id, comp: f.comp_id, compName: compLabel(db, f.comp_id), round: f.round, label: f.label ?? (f.comp_id === 3 ? CUP_ROUND_NAME[f.round - 1] : `Jornada ${f.round}`),
    day: f.day, date: dayLabel(f.season, f.day, true), season: f.season,
    home: { id: h.id, name: h.name, short: h.short, kit: kitsOf(h).home }, away: { id: a.id, name: a.name, short: a.short, kit: kitsOf(a).home },
    hg: f.hg, ag: f.ag, hp: f.hp, ap: f.ap, played: !!f.played,
    /** Marcador de la ida (local-visitante de este partido), si es una vuelta. */
    agg: legInfo(db, f)?.agg ?? null,
  };
}
export type FixtureView = ReturnType<typeof fixtureView>;

export function home(db: Db) {
  const u = getUniverse(db);
  if (!u) return null;
  if (!u.user_club_id) return { universe: u, club: null };
  const c = getClub(db, u.user_club_id);
  const next = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND played = 0 AND (home_id = ? OR away_id = ?) ORDER BY day LIMIT 1', [u.season, c.id, c.id])[0];
  const last = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND played = 1 AND (home_id = ? OR away_id = ?) ORDER BY day DESC LIMIT 5', [u.season, c.id, c.id]);
  const table = standings(db, u.season, c.comp_id === 4 ? 2 : c.comp_id);
  const pos = table.findIndex((r) => r.club_id === c.id);
  const news = db.rows<{ id: number; kind: string; title: string; body: string; unread: number; day: number; season: number }>('SELECT * FROM news ORDER BY id DESC LIMIT 6');
  const offers = Number(db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM offer WHERE status = 'pendiente'")[0]!.n);
  const injured = db.rows<{ short: string; injury_days: number }>('SELECT short, injury_days FROM player WHERE club_id = ? AND injury_days > 0 ORDER BY injury_days DESC', [c.id]);
  const banned = db.rows<{ short: string; ban: number }>('SELECT short, ban FROM player WHERE club_id = ? AND ban > 0', [c.id]);
  let preview: ReturnType<typeof rivalReport> | null = null;
  if (next) preview = rivalReport(db, next);
  const seasonEnded = !db.rows('SELECT 1 FROM fixture WHERE season = ? AND played = 0 LIMIT 1', [u.season]).length;
  const objective = boardObjective(db, c.id);
  const unread = Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM news WHERE unread = 1')[0]!.n);
  // contratos que acaban: aviso desde enero y repaso antes de cerrar la temporada
  const expiring = u.day >= 153 ? db.rows<{ id: number; short: string; ovr: number; pot: number; age: number }>('SELECT id, short, ovr, pot, ? - birth_year AS age FROM player WHERE club_id = ? AND retired = 0 AND loan_from IS NULL AND loan_ext IS NULL AND contract_end <= ? ORDER BY ovr DESC', [u.season, c.id, u.season]) : [];
  // en qué competición europea estás
  const euro = db.rows<{ comp_id: number; left: number }>('SELECT comp_id, SUM(played = 0) AS left FROM fixture WHERE season = ? AND comp_id BETWEEN 10 AND 12 AND (home_id = ? OR away_id = ?) GROUP BY comp_id', [u.season, c.id, c.id])[0];
  compCache.delete(db);
  return {
    universe: { ...u, date: dayLabel(u.season, u.day, true), window: windowOpen(u.day) },
    club: { id: c.id, name: c.name, short: c.short, comp: c.comp_id, budget: c.budget, wageBudget: c.wage_budget, wages: wagesOf(db, c.id), kit: kitsOf(c).home, stadium: c.stadium, level: c.level },
    next: next ? fixtureView(db, next) : null,
    last: last.map((f) => fixtureView(db, f)),
    table: table.map((r, i) => ({ ...r, pos: i + 1 })).filter((_, i) => Math.abs(i - pos) <= 2 || i < 1),
    pos: pos + 1,
    news,
    offers,
    injured,
    banned,
    preview,
    seasonEnded,
    unread,
    expiring,
    euro: euro ? { comp: euro.comp_id, name: compLabel(db, euro.comp_id), alive: Number(euro.left) > 0 } : null,
    objective,
    delegate: getSetting(db, 'delegate') ?? 'none',
    assistant: c.assistant ? JSON.parse(c.assistant) : null,
    coach: coachView(coachOf(db, c.id), u.season),
    compName: compLabel(db, c.comp_id === 4 ? 2 : c.comp_id),
  };
}

export function coachView(c: CoachRow | null, season: number) {
  if (!c) return null;
  return { id: c.id, name: c.name, nat: c.origin === 'real' ? null : c.nationality, age: c.origin === 'real' ? null : season - c.birth_year, tactics: c.tactics, motivation: c.motivation, development: c.development, overall: coachOverall(c), formation: c.formation, wage: c.wage, contract: c.contract_end, origin: c.origin };
}

/** Mercado de entrenadores: libres y con contrato (con lo que costaría sacarlos de su club). */
export function coachMarket(db: Db) {
  const u = getUniverse(db)!;
  const rows = db.rows<CoachRow & { club: string | null; comp: number | null }>('SELECT co.*, cl.name AS club, cl.comp_id AS comp FROM coach co LEFT JOIN club cl ON cl.id = co.club_id ORDER BY (co.tactics * 0.45 + co.motivation * 0.3 + co.development * 0.25) DESC LIMIT 250');
  const mine = coachOf(db, u.user_club_id ?? -1);
  return {
    mine: coachView(mine, u.season),
    list: rows.filter((c) => c.club_id !== u.user_club_id).map((c) => ({ ...coachView(c, u.season)!, club: c.club, comp: c.comp ? compLabel(db, c.comp) : null, fee: coachFee(c, u.season) })),
  };
}

/** Informe del rival para la previa (lo prepara el entrenador). */
export function rivalReport(db: Db, f: FixtureRow) {
  const u = getUniverse(db)!;
  const rivalId = f.home_id === u.user_club_id ? f.away_id : f.home_id;
  const rc = getClub(db, rivalId);
  const t = readyTactic(db, rivalId, getClub(db, u.user_club_id!).level, false);
  const rows = t.squad;
  const key = t.tactic.slots.map((s) => rows.find((r) => r.id === s.pid)).filter((x): x is PlayerRow => !!x).sort((a, b) => b.ovr - a.ovr).slice(0, 3);
  const table = standings(db, u.season, rc.comp_id === 4 ? 2 : rc.comp_id);
  const rpos = table.findIndex((r) => r.club_id === rivalId);
  const rr = rpos >= 0 ? table[rpos]! : null;
  const tips: string[] = [];
  const I = t.tactic.instr;
  if (I.line >= 60) tips.push('Defienden muy arriba: los balones a la espalda y los delanteros rápidos les hacen daño.');
  if (I.line <= 40) tips.push('Se encierran atrás: paciencia, centros y tiros de fuera.');
  if (I.press >= 65) tips.push('Presionan mucho: juego directo para saltar la presión o mucha calidad en la salida.');
  if (I.passing <= 35) tips.push('Quieren el balón: presionar alto les incomoda.');
  if (I.counter) tips.push('Salen a la contra: cuidado con dejar la línea muy adelantada.');
  const myLevel = getClub(db, u.user_club_id!).level;
  if (rc.level >= myLevel + 5) tips.push('Son claramente superiores: bloque medio y aprovechar las transiciones.');
  else if (rc.level <= myLevel - 5) tips.push('Somos favoritos: mentalidad ofensiva desde el inicio.');
  return {
    rival: { id: rc.id, name: rc.name, short: rc.short, level: rc.level, pos: rpos + 1, form: rr?.form ?? '', gf: rr?.gf ?? 0, gc: rr?.gc ?? 0, pj: rr?.pj ?? 0 },
    style: styleText(t.tactic.instr, t.tactic.formation),
    formation: t.tactic.formation,
    key: key.map((p) => ({ id: p.id, short: p.short, pos: posList(p.positions)[0], ovr: p.ovr })),
    tips,
    home: f.home_id === u.user_club_id,
    fixture: fixtureView(db, f),
  };
}

export function squad(db: Db, clubId: number) {
  const u = getUniverse(db)!;
  const rows = db.rows<PlayerRow & { gp: number; g: number; a: number; r: number; mins: number }>(
    `SELECT p.*, COUNT(m.fixture_id) AS gp, COALESCE(SUM(m.goals),0) AS g, COALESCE(SUM(m.assists),0) AS a, AVG(m.rating) AS r, COALESCE(SUM(m.minutes),0) AS mins
     FROM player p LEFT JOIN pmatch m ON m.player_id = p.id AND m.season = ? AND m.minutes > 0 WHERE p.club_id = ? AND p.retired = 0 AND p.loan_ext IS NULL GROUP BY p.id`,
    [u.season, clubId],
  );
  const c = getClub(db, clubId);
  const tac = c.tactic ? JSON.parse(c.tactic) : null;
  const xi = new Set<number>(tac ? tac.slots.map((s: { pid: number | null }) => s.pid) : []);
  return rows
    .map((p) => ({
      id: p.id, name: p.name, short: p.short, shirt: p.shirt, pos: posList(p.positions)[0]!, positions: posList(p.positions), age: u.season - p.birth_year, nat: p.nationality, cupo: cupoOf(p.nationality),
      ovr: p.ovr, pot: p.pot, value: p.value, wage: p.wage, contract: p.contract_end, condition: Math.round(p.condition), morale: Math.round(p.morale), form: p.form,
      injury: p.injury_days, ban: p.ban, gp: p.gp, goals: p.g, assists: p.a, rating: p.r, mins: p.mins, xi: xi.has(p.id), listed: !!p.listed, origin: p.origin, face: p.face,
      height: p.height, loanFrom: (p as Record<string, unknown>).loan_from as number | null,
      card: cardStats(attrsOf(p)),
    }))
    .sort((a, b) => POS_ORDER[a.pos] - POS_ORDER[b.pos] || b.ovr - a.ovr);
}

/** Jugadores del club cedidos a otros equipos. */
export function loanedOut(db: Db, clubId: number) {
  const u = getUniverse(db)!;
  return db.rows<PlayerRow & { at: string | null; loan_ext: string | null }>('SELECT p.*, c.short AS at FROM player p LEFT JOIN club c ON c.id = p.club_id WHERE p.retired = 0 AND ((p.loan_from = ? AND p.club_id != ?) OR (p.club_id = ? AND p.loan_ext IS NOT NULL))', [clubId, clubId, clubId])
    .map((p) => ({ id: p.id, short: p.short, pos: posList(p.positions)[0]!, ovr: p.ovr, pot: p.pot, age: u.season - p.birth_year, at: p.loan_ext ?? p.at ?? '—' }));
}

export function playerDetail(db: Db, pid: number) {
  const u = getUniverse(db)!;
  const p = db.rows<PlayerRow & { listed: number; source: string | null; injury: string | null }>('SELECT * FROM player WHERE id = ?', [pid])[0];
  if (!p) return null;
  const a = attrsOf(p);
  const positions = posList(p.positions);
  const zones = zoneMap(a, positions, p.foot as 'D' | 'I', p.weak_foot);
  const seasons = db.rows<Record<string, number | string>>(
    `SELECT m.season, m.comp_id, c.short AS club, COUNT(*) AS gp, SUM(m.started) AS gs, SUM(m.minutes) AS mins, SUM(m.goals) AS goals, SUM(m.assists) AS assists,
      SUM(m.shots) AS shots, SUM(m.sot) AS sot, ROUND(SUM(m.xg),2) AS xg, SUM(m.passes) AS passes, SUM(m.passes_ok) AS passes_ok, SUM(m.key_passes) AS kp,
      SUM(m.dribbles_ok) AS drb, SUM(m.tackles_ok) AS tkl, SUM(m.interceptions) AS ints, SUM(m.clearances) AS clr, SUM(m.yellow) AS yc, SUM(m.red) AS rc,
      SUM(m.saves) AS saves, SUM(m.conceded) AS conceded, ROUND(AVG(m.rating),2) AS rating
     FROM pmatch m JOIN club c ON c.id = m.club_id WHERE m.player_id = ? AND m.minutes > 0 GROUP BY m.season, m.comp_id, m.club_id
     UNION ALL
     SELECT o.season, o.comp_id, c.short, o.gp, o.gs, o.mins, o.goals, o.assists, o.shots, o.sot, o.xg, o.passes, o.passes_ok, o.kp, o.drb, o.tkl, o.ints, o.clr, o.yc, o.rc, o.saves, o.conceded, o.rating
     FROM pseason o JOIN club c ON c.id = o.club_id WHERE o.player_id = ? ORDER BY 1 DESC, 2`,
    [pid, pid],
  ).map((r) => ({ ...r, comp: compLabel(db, Number(r.comp_id)) }) as Record<string, number | string>);
  const games = db.rows<Record<string, number | string>>(
    `SELECT m.*, f.home_id, f.away_id, f.hg, f.ag, f.day, f.comp_id AS comp FROM pmatch m JOIN fixture f ON f.id = m.fixture_id WHERE m.player_id = ? AND m.season = ? ORDER BY f.day DESC LIMIT 12`,
    [pid, u.season],
  );
  const clubs = new Map(db.rows<{ id: number; short: string }>('SELECT id, short FROM club').map((c) => [c.id, c.short]));
  // mapa de calor de la temporada (suma de los partidos)
  const heats = db.rows<{ heat: string }>('SELECT heat FROM pmatch WHERE player_id = ? AND season = ? AND heat IS NOT NULL', [pid, u.season]);
  const heat = new Array(96).fill(0);
  for (const h of heats) for (let i = 0; i < 96; i++) heat[i] += Number(h.heat[i] ?? 0);
  const trend = db.rows<{ season: number; ovr: number }>('SELECT season, ovr FROM ptrend WHERE player_id = ? ORDER BY season', [pid]);
  const club = p.club_id ? getClub(db, p.club_id) : null;
  const mine = p.club_id === u.user_club_id && !(p as Record<string, unknown>).loan_ext;
  const pr = p as Record<string, unknown>;
  const parse = (v: unknown) => { try { return v ? JSON.parse(String(v)) : null; } catch { return null; } };
  const loanFrom = pr.loan_from ? getClub(db, Number(pr.loan_from)) : null;
  return {
    id: p.id, name: p.name, short: p.short, shirt: p.shirt, nat: p.nationality, cupo: cupoOf(p.nationality), age: u.season - p.birth_year, height: p.height, weight: p.weight,
    foot: p.foot, weakFoot: p.weak_foot, skill: p.skill_moves, positions, ovr: p.ovr, pot: p.pot, value: p.value, wage: p.wage, contract: p.contract_end,
    club: club ? { id: club.id, name: club.name, short: club.short } : null, condition: Math.round(p.condition), morale: Math.round(p.morale), form: p.form,
    injury: p.injury_days, injuryName: p.injury, ban: p.ban, listed: !!p.listed, origin: p.origin, source: p.source, face: p.face,
    attrs: a, card: cardStats(a), zones, heat, seasons, trend: [...trend, { season: u.season, ovr: p.ovr }],
    styles: (parse(pr.styles) as string[] | null) ?? [], eaRoles: (parse(pr.roles) as [string, string, number][] | null) ?? [], workRate: (pr.work_rate as string | null) ?? null,
    loanFrom: loanFrom ? { id: loanFrom.id, name: loanFrom.name } : null, loanExt: (pr.loan_ext as string | null) ?? null,
    games: games.map((g) => ({ ...g, vs: clubs.get(Number(g.club_id) === Number(g.home_id) ? Number(g.away_id) : Number(g.home_id)), home: Number(g.club_id) === Number(g.home_id), date: dayLabel(u.season, Number(g.day)) })) as Record<string, string | number | boolean | undefined>[],
    mine,
    ask: !mine && p.club_id ? askingFee(db, p) : 0,
    demand: u.user_club_id && !mine ? wageDemand(db, p, u.user_club_id) : 0,
    interest: u.user_club_id && !mine ? interest(db, p, u.user_club_id) : null,
    renewDemand: mine && !loanFrom ? renewDemand(db, p) : 0,
    releaseCost: mine ? releaseCost(p, u.season) : 0,
    loanTerms: !mine && p.club_id && !loanFrom && windowOpen(u.day) ? loanTerms(db, p) : null,
    suitors: mine && windowOpen(u.day) ? loanSuitors(db, p.id) : [],
    window: windowOpen(u.day),
    season: u.season,
    money: u.user_club_id ? moneyOf(db) : null,
  };
}

export function table(db: Db, comp: number, season?: number) {
  const u = getUniverse(db)!;
  const s = season ?? u.season;
  return standings(db, s, comp).map((r, i) => ({ ...r, pos: i + 1, me: r.club_id === u.user_club_id }));
}

export function results(db: Db, comp: number, round: number | null) {
  const u = getUniverse(db)!;
  let r = round;
  if (r === null) {
    const next = db.rows<{ r: number | null }>('SELECT MIN(round) AS r FROM fixture WHERE season = ? AND comp_id = ? AND played = 0', [u.season, comp])[0]!.r;
    const lastPlayed = db.rows<{ r: number | null }>('SELECT MAX(round) AS r FROM fixture WHERE season = ? AND comp_id = ? AND played = 1', [u.season, comp])[0]!.r;
    r = lastPlayed ?? next ?? 1;
  }
  const rounds = db.rows<{ round: number; label: string | null }>('SELECT DISTINCT round, label FROM fixture WHERE season = ? AND comp_id = ? ORDER BY round', [u.season, comp]);
  const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND round = ? ORDER BY id', [u.season, comp, r]);
  return { round: r, rounds: rounds.map((x) => ({ round: x.round, label: x.label ?? (comp === 3 ? CUP_ROUND_NAME[x.round - 1]! : `J${x.round}`) })), fixtures: fx.map((f) => ({ ...fixtureView(db, f), me: f.home_id === u.user_club_id || f.away_id === u.user_club_id })) };
}

export function calendar(db: Db, clubId: number) {
  const u = getUniverse(db)!;
  const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND (home_id = ? OR away_id = ?) ORDER BY day', [u.season, clubId, clubId]);
  return fx.map((f) => fixtureView(db, f));
}

export function leaders(db: Db, comp: number, stat: string) {
  const u = getUniverse(db)!;
  const expr: Record<string, string> = {
    goals: 'SUM(m.goals)', assists: 'SUM(m.assists)', ga: 'SUM(m.goals) + SUM(m.assists)', rating: 'AVG(m.rating)', xg: 'SUM(m.xg)', shots: 'SUM(m.shots)',
    key_passes: 'SUM(m.key_passes)', tackles: 'SUM(m.tackles_ok)', interceptions: 'SUM(m.interceptions)', dribbles: 'SUM(m.dribbles_ok)', saves: 'SUM(m.saves)',
    clean: "SUM(CASE WHEN m.conceded = 0 AND m.minutes >= 60 AND p.positions LIKE 'GK%' THEN 1 ELSE 0 END)", yellow: 'SUM(m.yellow)', passes: 'SUM(m.passes_ok)',
  };
  const e = expr[stat] ?? expr.goals!;
  const minGames = stat === 'rating' ? 'HAVING COUNT(*) >= 5' : '';
  return db.rows<{ id: number; short: string; club: string; club_id: number; v: number; gp: number; pos: string }>(
    `SELECT p.id, p.short, c.short AS club, c.id AS club_id, ${e} AS v, COUNT(*) AS gp, substr(p.positions, 1, instr(p.positions || ',', ',') - 1) AS pos
     FROM pmatch m JOIN player p ON p.id = m.player_id JOIN club c ON c.id = m.club_id WHERE m.season = ? AND m.comp_id = ? AND m.minutes > 0 GROUP BY m.player_id ${minGames} ORDER BY v DESC LIMIT 25`,
    [u.season, comp],
  ).map((r) => ({ ...r, me: r.club_id === u.user_club_id }));
}

export function teamStats(db: Db, comp: number) {
  const u = getUniverse(db)!;
  const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND played = 1 AND stats IS NOT NULL', [u.season, comp]);
  type R = { gp: number; gf: number; ga: number; xg: number; xga: number; shots: number; sot: number; poss: number; pass: number; passOk: number; corners: number; fouls: number; yellow: number; red: number; clean: number };
  const m = new Map<number, R>();
  const get = (id: number) => {
    if (!m.has(id)) m.set(id, { gp: 0, gf: 0, ga: 0, xg: 0, xga: 0, shots: 0, sot: 0, poss: 0, pass: 0, passOk: 0, corners: 0, fouls: 0, yellow: 0, red: 0, clean: 0 });
    return m.get(id)!;
  };
  for (const f of fx) {
    const st = JSON.parse(f.stats!).st;
    for (const side of [0, 1]) {
      const id = side === 0 ? f.home_id : f.away_id;
      const s = st[side], o = st[1 - side];
      const r = get(id);
      r.gp!++;
      r.gf! += side === 0 ? f.hg! : f.ag!;
      r.ga! += side === 0 ? f.ag! : f.hg!;
      r.xg! += s.xg;
      r.xga! += o.xg;
      r.shots! += s.shots;
      r.sot! += s.sot;
      r.poss! += s.poss;
      r.pass! += s.passes;
      r.passOk! += s.passes_ok;
      r.corners! += s.corners;
      r.fouls! += s.fouls;
      r.yellow! += s.yellow;
      r.red! += s.red;
      if ((side === 0 ? f.ag : f.hg) === 0) r.clean!++;
    }
  }
  const clubs = new Map(db.rows<{ id: number; name: string; short: string }>('SELECT id, name, short FROM club').map((c) => [c.id, c]));
  return [...m.entries()].map(([id, r]) => ({ ...r, id, name: clubs.get(id)!.name, short: clubs.get(id)!.short, me: id === u.user_club_id, poss: r.poss / Math.max(1, r.gp) }));
}

export function matchDetail(db: Db, fid: number) {
  const f = db.rows<FixtureRow>('SELECT * FROM fixture WHERE id = ?', [fid])[0];
  if (!f) return null;
  const v = fixtureView(db, f);
  const stats = f.stats ? JSON.parse(f.stats) : null;
  const ps = db.rows<Record<string, number | string>>('SELECT m.*, p.short, p.shirt, p.positions FROM pmatch m JOIN player p ON p.id = m.player_id WHERE m.fixture_id = ? ORDER BY m.started DESC, m.minutes DESC', [fid]);
  const names = new Map(ps.map((p) => [Number(p.player_id), String(p.short)]));
  return { ...v, stats, players: ps, names: Object.fromEntries(names) };
}

export function searchPlayers(db: Db, q: { text?: string; pos?: string[]; minOvr?: number; maxAge?: number; maxValue?: number; where?: 'all' | 'free' | 'l1' | 'l2' | 'listed' | 'world' | 'foreign' | string; sort?: string; limit?: number }) {
  const u = getUniverse(db)!;
  const conds = ['p.retired = 0', 'COALESCE(p.club_id, -1) != ?'];
  const bind: unknown[] = [u.user_club_id ?? -1];
  if (q.text) {
    conds.push('(p.name LIKE ? OR p.short LIKE ?)');
    bind.push(`%${q.text}%`, `%${q.text}%`);
  }
  if (q.pos?.length) {
    conds.push(`(${q.pos.map(() => "(',' || p.positions || ',') LIKE ?").join(' OR ')})`);
    for (const p of q.pos) bind.push(`%,${p},%`);
  }
  if (q.minOvr) {
    conds.push('p.ovr >= ?');
    bind.push(q.minOvr);
  }
  if (q.maxAge) {
    conds.push('? - p.birth_year <= ?');
    bind.push(u.season, q.maxAge);
  }
  if (q.maxValue) {
    conds.push('p.value <= ?');
    bind.push(q.maxValue);
  }
  if (q.where === 'free') conds.push('p.club_id IS NULL');
  if (q.where === 'l1') conds.push('c.comp_id = 1');
  if (q.where === 'l2') conds.push('c.comp_id = 2');
  if (q.where === 'listed') conds.push('p.listed = 1');
  if (q.where === 'foreign') conds.push('(c.comp_id >= 100 OR c.comp_id = 5)');
  if (q.where && /^c\d+$/.test(q.where)) {
    conds.push('c.comp_id = ?');
    bind.push(Number(q.where.slice(1)));
  }
  if (!q.where || q.where === 'all') conds.push('(c.comp_id IN (1,2,4) OR p.club_id IS NULL)');
  conds.push('p.loan_ext IS NULL AND p.loan_from IS NULL');
  const rows = db.rows<PlayerRow & { club: string | null; listed: number }>(
    `SELECT p.*, c.short AS club FROM player p LEFT JOIN club c ON c.id = p.club_id WHERE ${conds.join(' AND ')} ORDER BY p.ovr DESC LIMIT ?`,
    [...bind, q.limit ?? 150],
  );
  return rows.map((p) => ({ id: p.id, short: p.short, name: p.name, pos: posList(p.positions)[0]!, height: p.height, positions: posList(p.positions), age: u.season - p.birth_year, ovr: p.ovr, pot: p.pot, value: p.value, wage: p.wage, club: p.club, nat: p.nationality, cupo: cupoOf(p.nationality), contract: p.contract_end, listed: !!p.listed, card: cardStats(attrsOf(p)) }));
}

/** Lo que tienes para fichar: traspasos y sueldos. */
export function moneyOf(db: Db) {
  const u = getUniverse(db)!;
  const c = getClub(db, u.user_club_id!);
  const wages = wagesOf(db, c.id);
  return { budget: c.budget, wages, wageBudget: c.wage_budget, wageRoom: Math.max(0, Math.round(c.wage_budget * 1.08 - wages)), window: windowOpen(u.day) };
}

/**
 * A quién ficharías: mira qué puestos de tu dibujo van más flojos (o sin recambio, o con gente mayor o que acaba
 * contrato) y busca a quien los mejora, puedes pagar y querría venir.
 */
export function recommended(db: Db) {
  const u = getUniverse(db)!;
  const me = u.user_club_id!;
  const cash = moneyOf(db);
  const rows = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [me]);
  const sq = rows.map((r) => ({ r, s: { ...toSquad(r), condition: 100, available: true } }));
  const tac = JSON.parse((getClub(db, me) as unknown as { tactic: string | null }).tactic ?? 'null') as Tactic | null;
  const slots = (tac ?? aiTactic(sq.map((x) => x.s))).slots;
  // por puesto: cuántos hacen falta, quién lo cubre y cómo
  const need = new Map<Pos, number>();
  for (const s of slots) { const q = slotPos(s); need.set(q, (need.get(q) ?? 0) + 1); }
  const seat = new Map<number, Pos>();
  for (const s of slots) if (s.pid !== null) seat.set(s.pid, slotPos(s));
  const val = (s: (typeof sq)[number]['s'], q: Pos) => Math.round(placeValue(s, q));
  const xi = slots.map((s) => sq.find((x) => x.r.id === s.pid)).filter((x) => !!x);
  const mean = xi.length ? xi.reduce((t, x) => t + val(x!.s, seat.get(x!.r.id)!), 0) / xi.length : 70;
  const spots = [...need].map(([q, n]) => {
    const own = sq.filter((x) => seat.get(x.r.id) === q).sort((a, b) => val(a.s, q) - val(b.s, q));
    const worst = own[0];
    const v = worst ? val(worst.s, q) : 40;
    // el recambio: alguien que sepa jugar ahí y no sea titular en otro sitio
    const back = sq.filter((x) => !seat.has(x.r.id) && knowsPos(x.s.positions, q)).sort((a, b) => val(b.s, q) - val(a.s, q));
    const sub = back[n - 1] ?? null;
    const subV = sub ? val(sub.s, q) : 0;
    const age = worst ? u.season - worst.r.birth_year : 0;
    const starter = Math.max(0, mean - v) + (age >= 32 ? 3 : 0) + (worst && worst.r.contract_end <= u.season ? 2.5 : 0);
    const depth = sub ? Math.max(0, mean - 9 - subV) * 0.7 : 5;
    return { q, worst, v, sub, subV, starter, depth, score: Math.max(starter * 1.2, depth), age };
  }).sort((a, b) => b.score - a.score).slice(0, 5);
  const seen = new Set<number>();
  const groups = spots.map((g) => {
    const asStarter = g.starter * 1.2 >= g.depth;
    const floor = asStarter ? g.v + 1 : Math.max(g.subV + 2, Math.round(mean) - 12);
    const why = !g.worst ? 'No tienes a nadie en ese puesto.' : !asStarter ? (g.sub ? `El recambio, ${g.sub.r.short}, se queda en ${g.subV}.` : `No hay recambio para ${g.worst.r.short}.`)
      : g.age >= 32 ? `${g.worst.r.short} (${g.v}) tiene ${g.age} años.` : g.worst.r.contract_end <= u.season ? `${g.worst.r.short} (${g.v}) acaba contrato.` : `${g.worst.r.short} rinde ahí ${g.v}, por debajo del resto del once.`;
    const pool = db.rows<PlayerRow & { club: string | null }>(
      `SELECT p.*, c.short AS club FROM player p LEFT JOIN club c ON c.id = p.club_id WHERE p.retired = 0 AND COALESCE(p.club_id, -1) != ? AND p.loan_ext IS NULL AND p.loan_from IS NULL
        AND (',' || p.positions || ',') LIKE ? AND p.ovr >= ? AND p.value <= ? ORDER BY p.ovr DESC LIMIT 160`,
      [me, `%,${g.q},%`, floor - 3, cash.budget * 1.3 + 1],
    );
    const list = pool.map((p) => {
      const v = Math.round(placeValue(toSquad(p), g.q));
      return { p, v };
    }).filter((x) => x.v >= floor && !seen.has(x.p.id) && interest(db, x.p, me).ok).map((x) => {
      const fee = askingFee(db, x.p), wage = wageDemand(db, x.p, me), age = u.season - x.p.birth_year;
      const grow = Math.max(0, x.p.pot - x.p.ovr);
      // mejora, futuro y precio en proporción a lo que tienes
      const sc = (x.v - floor) * 1.1 + Math.min(8, grow) * (age <= 23 ? 0.6 : 0.25) - Math.max(0, age - 29) * 1.1 - (fee / Math.max(1, cash.budget)) * 4;
      return { ...x, fee, wage, age, sc };
    }).filter((x) => x.fee <= cash.budget && x.wage <= cash.wageRoom).sort((a, b) => b.sc - a.sc).slice(0, 4);
    for (const x of list) seen.add(x.p.id);
    return {
      pos: g.q, why, starter: asStarter,
      list: list.map((x) => ({ id: x.p.id, short: x.p.short, club: x.p.club ?? 'Libre', age: x.age, ovr: x.p.ovr, pot: x.p.pot, v: x.v, fee: x.fee, wage: x.wage, cupo: cupoOf(x.p.nationality), positions: posList(x.p.positions), plus: x.v - (asStarter ? g.v : g.subV) })),
    };
  });
  return { groups, money: cash, mean: Math.round(mean), names: POS_ES };
}

export function offers(db: Db) {
  return db.rows<{ id: number; player_id: number; short: string; club: string; fee: number; day: number; value: number }>(
    "SELECT o.id, o.player_id, p.short, c.name AS club, o.fee, o.day, p.value FROM offer o JOIN player p ON p.id = o.player_id JOIN club c ON c.id = o.from_club WHERE o.status = 'pendiente' ORDER BY o.id DESC",
  );
}

export function transfers(db: Db, limit = 60) {
  const u = getUniverse(db)!;
  return db.rows<{ id: number; player_id: number; short: string; from_c: string | null; to_c: string | null; fee: number; kind: string; day: number; ovr: number }>(
    'SELECT t.id, t.player_id, p.short, p.ovr, cf.short AS from_c, ct.short AS to_c, t.fee, t.kind, t.day FROM transfer t JOIN player p ON p.id = t.player_id LEFT JOIN club cf ON cf.id = t.from_club LEFT JOIN club ct ON ct.id = t.to_club WHERE t.season = ? AND t.day > 0 ORDER BY t.id DESC LIMIT ?',
    [u.season, limit],
  ).map((t) => ({ ...t, date: dayLabel(u.season, t.day) }));
}

export function clubList(db: Db) {
  return db.rows<{ id: number; name: string; short: string; comp_id: number; level: number; budget: number; kits: string; stadium: string; city: string; coach: string | null }>('SELECT c.id, c.name, c.short, c.comp_id, c.level, c.budget, c.kits, c.stadium, c.city, co.name AS coach FROM club c LEFT JOIN coach co ON co.club_id = c.id WHERE c.comp_id IN (1,2) ORDER BY c.comp_id, c.level DESC').map((c) => ({ ...c, kit: JSON.parse(c.kits).home, kits: undefined }));
}

export function clubInfo(db: Db, clubId: number) {
  const u = getUniverse(db)!;
  const c = getClub(db, clubId);
  const hist = db.rows<{ season: number; comp_id: number; pos: number; pts: number }>('SELECT * FROM history WHERE club_id = ? ORDER BY season DESC', [clubId]);
  const cups = db.rows<{ key: string; value: string }>("SELECT key, value FROM settings WHERE key LIKE 'cup_champ_%'").filter((r) => Number(r.value) === clubId).map((r) => Number(r.key.slice(10)));
  const euroCups = db.rows<{ key: string; value: string }>("SELECT key, value FROM settings WHERE key LIKE 'euro_champ_%'").filter((r) => Number(r.value) === clubId).map((r) => { const [, , id, y] = r.key.split('_'); return { name: compLabel(db, Number(id)), season: Number(y) }; });
  const sq = squad(db, clubId);
  return {
    id: c.id, name: c.name, full: c.full, short: c.short, city: c.city, stadium: c.stadium, capacity: c.capacity, comp: c.comp_id, level: c.level, budget: c.budget,
    wageBudget: c.wage_budget, wages: wagesOf(db, clubId), kit: kitsOf(c), hist: hist.map((h) => ({ ...h, compName: compLabel(db, h.comp_id) })), cups, euroCups, squad: sq, me: clubId === u.user_club_id,
    coach: coachView(coachOf(db, clubId), u.season), country: (c as unknown as { country: string | null }).country, rival: (c as unknown as { rival: string | null }).rival,
    compName: compLabel(db, c.comp_id), loaned: loanedOut(db, clubId),
    style: styleText(aiTactic(db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [clubId]).map(toSquad)).instr, c.tactic ? JSON.parse(c.tactic).formation : '—'),
  };
}

export function news(db: Db) {
  const rows = db.rows<{ id: number; kind: string; title: string; body: string; unread: number; day: number; season: number }>('SELECT * FROM news ORDER BY id DESC LIMIT 120');
  db.exec('UPDATE news SET unread = 0 WHERE unread = 1');
  return rows.map((n) => {
    const [body, ref] = n.body.split('§');
    return { ...n, body: body ?? '', ref: ref ? Number(ref) : null, date: dayLabel(n.season, n.day) };
  });
}

export function cupView(db: Db, comp = 3) {
  const u = getUniverse(db)!;
  const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND (comp_id = 3 OR label IS NOT NULL) ORDER BY round, id', [u.season, comp]);
  const rounds: { name: string; games: FixtureView[] }[] = [];
  for (const f of fx) {
    const name = f.label ?? CUP_ROUND_NAME[f.round - 1]!;
    let r = rounds.find((x) => x.name === name);
    if (!r) rounds.push((r = { name, games: [] }));
    r.games.push(fixtureView(db, f));
  }
  return rounds;
}


/** Eliminatorias europeas, agrupadas por cruce (ida y vuelta juntas). */
export function euroBracket(db: Db, comp: number) {
  if (!isEuro(comp)) return [];
  const u = getUniverse(db)!;
  const rounds = cupView(db, comp);
  const out: { name: string; ties: { a: FixtureView['home']; b: FixtureView['home']; legs: { id: number; date: string; hg: number | null; ag: number | null }[]; total: [number, number] | null; pens: [number, number] | null; winner: number | null; me: boolean }[] }[] = [];
  for (const r of rounds) {
    if (r.name.endsWith('vuelta')) continue;
    const back = rounds.find((x) => x.name === r.name.replace('ida', 'vuelta') && x !== r)?.games ?? [];
    out.push({
      name: r.name.replace(' · ida', ''),
      ties: r.games.map((g) => {
        // «a» juega la vuelta en casa (o es el local de la final)
        const v = back.find((x) => x.home.id === g.away.id && x.away.id === g.home.id);
        const a = v ? v.home : g.home, b = v ? v.away : g.away;
        const last = v ?? g;
        const total: [number, number] | null = v ? (g.played ? [g.ag! + (v.hg ?? 0), g.hg! + (v.ag ?? 0)] : null) : g.played ? [g.hg!, g.ag!] : null;
        const pens: [number, number] | null = last.hp !== null ? [last.hp, last.ap!] : null;
        const winner = !last.played || !total ? null : total[0] !== total[1] ? (total[0] > total[1] ? a.id : b.id) : pens && pens[0] < pens[1] ? b.id : a.id;
        return { a, b, legs: [g, ...(v ? [v] : [])].map((x) => ({ id: x.id, date: x.date, hg: x.hg, ag: x.ag })), total, pens, winner, me: a.id === u.user_club_id || b.id === u.user_club_id };
      }),
    });
  }
  return out;
}

/** El once de la jornada (o de la temporada, si no se dice jornada): los mejores por puesto. */
export function bestXI(db: Db, comp: number, round: number | null) {
  const u = getUniverse(db)!;
  const rows = db.rows<{ id: number; short: string; club: string; club_id: number; pos: string; r: number; g: number; a: number; gp: number }>(
    `SELECT p.id, p.short, c.short AS club, c.id AS club_id, COALESCE(m.pos, substr(p.positions, 1, instr(p.positions || ',', ',') - 1)) AS pos, AVG(m.rating) AS r, SUM(m.goals) AS g, SUM(m.assists) AS a, COUNT(*) AS gp
     FROM pmatch m JOIN player p ON p.id = m.player_id JOIN club c ON c.id = m.club_id JOIN fixture f ON f.id = m.fixture_id
     WHERE m.season = ? AND m.comp_id = ? AND m.minutes >= 45 ${round ? 'AND f.round = ?' : ''} GROUP BY m.player_id ${round ? '' : 'HAVING COUNT(*) >= (SELECT MAX(round) * 0.5 FROM fixture WHERE season = m.season AND comp_id = m.comp_id AND played = 1)'} ORDER BY r DESC`,
    round ? [u.season, comp, round] : [u.season, comp],
  );
  const slots: [string, string[]][] = [['GK', ['GK']], ['LB', ['LB', 'LWB']], ['CB', ['CB']], ['CB', ['CB']], ['RB', ['RB', 'RWB']], ['CDM', ['CDM', 'CM']], ['CM', ['CM', 'CAM', 'CDM']], ['CAM', ['CAM', 'CM', 'LM', 'RM', 'CF']], ['LW', ['LW', 'LM']], ['ST', ['ST', 'CF']], ['RW', ['RW', 'RM']]];
  const used = new Set<number>();
  return slots.flatMap(([slot, ok]) => {
    const x = rows.find((p) => !used.has(p.id) && ok.includes(p.pos));
    if (!x) return [];
    used.add(x.id);
    return [{ ...x, slot, me: x.club_id === u.user_club_id }];
  });
}
export { ATTR_KEYS, type Pos };
