/** Consultas para las pantallas. */
import { climaOn, weatherOf } from './weather';
import { ATTR_KEYS, type Attrs, POS_ES, POS_LINE, POS_ORDER, type Pos, cardStats } from './attributes';
import { compName, getWorld } from './worldcfg';
import { type CoachRow, coachFee, coachOf, coachOverall } from './coach';
import { askingFee, interest, negoView, loanSuitors, loanTerms, releaseCost, renewDemand, wageDemand, wagesOf } from './market';
import { EURO, euroFinalPlace, isEuro, legInfo } from './europe';
import { cupoOf } from './names';
import { isThird } from './lower';
import { clubHistory as clubHist } from './clubhist';
import { BREAKS } from './calendar';
import { CWC, cwcGroups } from './worldclubs';
import { CUP_PRIZE, PRIZE, SUPER } from './cups';
import { NATIONS, NCOMP, type NFix, callUps, nTable, nationLevel, nationName } from './nations';
import { type Db, getSetting } from './schema';
import { boardObjective } from './objective';
import { nationCode } from './importer';
import { ACADEMY_MAX, type F7Cup, f7Call, nextF7, scoutView, youthMarket } from './youth';
import { learning, parseBook } from './styles';
import { CHOICES, type Decision, type Prospect, effortOf, ensureAcademy, facility, loadWord, recentShare, seenPot, trainOf, trainPlan, weeksForPos } from './career';
import { closingDay, optionFee, preTerms } from './market';
import { FIT_KEYS, fitOf, profile } from './fit';
import { bestInstr, explain, scout } from './plan';
import { type FixtureRow, type PlayerRow, chooseKits, getClub, getUniverse, kitsOf, posList, readyTactic, seasonFinished, standings, stylesOf, toSquad } from './season';
import { DEFAULT_INSTR, ROLE, rateIn, rolesFor, type Tactic, knowsPos, placeValue, slotPos, styleText, zoneMap, aiTactic } from './tactics';
import { CUP_ROUND_NAME, attrsOf, dayLabel, windowOpen } from './world';

/** La liga que se enseña de un club (en países sin tercera categoría, los de abajo se miran con la segunda). */
const leagueOf = (db: Db, comp: number) => (comp === 4 && !getWorld(db).third ? 2 : comp);
const compCache = new WeakMap<object, Map<number, string>>();
export function compLabel(db: Db, comp: number): string {
  let m = compCache.get(db);
  if (!m) compCache.set(db, (m = new Map()));
  if (!m.has(comp)) {
    const w = getWorld(db);
    m.set(comp, comp <= 7 && comp !== 5 ? compName(w, comp) : db.rows<{ short: string }>('SELECT short FROM competition WHERE id = ?', [comp])[0]?.short ?? '');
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
    home: { id: h.id, name: h.name, short: h.short, kit: kitsOf(h).home }, away: { id: a.id, name: a.name, short: a.short, kit: chooseKits(h, a)[1] },
    hg: f.hg, ag: f.ag, hp: f.hp, ap: f.ap, played: !!f.played,
    /** Qué tiempo hará (solo de los que faltan). */
    clima: f.played ? null : weatherOf(db, f),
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
  const table = standings(db, u.season, leagueOf(db, c.comp_id));
  const pos = table.findIndex((r) => r.club_id === c.id);
  const news = db.rows<{ id: number; kind: string; title: string; body: string; unread: number; day: number; season: number }>("SELECT * FROM news WHERE kind != 'resultado' ORDER BY id DESC LIMIT 6");
  const offers = Number(db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM offer WHERE status = 'pendiente'")[0]!.n);
  const injured = db.rows<{ short: string; injury_days: number }>('SELECT short, injury_days FROM player WHERE club_id = ? AND injury_days > 0 ORDER BY injury_days DESC', [c.id]);
  const banned = db.rows<{ short: string; ban: number }>('SELECT short, ban FROM player WHERE club_id = ? AND ban > 0', [c.id]);
  let preview: ReturnType<typeof rivalReport> | null = null;
  if (next) preview = rivalReport(db, next);
  const seasonEnded = seasonFinished(db, u);
  const objective = boardObjective(db, c.id);
  const unread = Number(db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM news WHERE unread = 1 AND kind != 'resultado'")[0]!.n);
  // contratos que acaban: aviso desde enero y repaso antes de cerrar la temporada
  const expiring = u.day >= 153 ? db.rows<{ id: number; short: string; ovr: number; pot: number; age: number }>('SELECT id, short, ovr, pot, ? - birth_year AS age FROM player WHERE club_id = ? AND retired = 0 AND loan_from IS NULL AND loan_ext IS NULL AND contract_end <= ? AND next_club IS NULL ORDER BY ovr DESC', [u.season, c.id, u.season]) : [];
  // decisiones pendientes con el vestuario
  const talks = db.rows<Decision>("SELECT * FROM decision WHERE status = 'pendiente' AND kind IN ('minutos', 'racha') ORDER BY id").map((d) => {
    const p = d.player_id ? db.rows<PlayerRow>('SELECT * FROM player WHERE id = ?', [d.player_id])[0] : undefined;
    const x = d.data ? (JSON.parse(d.data) as { mins?: number; n?: number }) : {};
    return { id: d.id, kind: d.kind, pid: d.player_id, title: d.kind === 'racha' ? 'El vestuario está tocado' : `${p?.short ?? 'Un jugador'} quiere más minutos`, text: d.kind === 'racha' ? 'Cuatro partidos sin ganar. ¿Qué les dices?' : `«Llevo ${Math.round(x.mins ?? 0)} minutos en los últimos ${x.n ?? 7} partidos y creo que puedo ayudar más.»`, choices: CHOICES[d.kind]! };
  });
  // cansancio: a quién le vendría bien descansar
  const xiIds = c.tactic ? (JSON.parse(c.tactic) as Tactic).slots.map((s) => s.pid).filter((x): x is number => x !== null) : [];
  const tired = xiIds.length ? db.rows<{ id: number; short: string; load: number; condition: number }>(`SELECT id, short, load, condition FROM player WHERE id IN (${xiIds.join(',')}) AND load >= 48 AND injury_days = 0 ORDER BY load DESC`) : [];
  const close = closingDay(u.day);
  // en qué competición europea estás
  const euro = db.rows<{ comp_id: number; left: number }>('SELECT comp_id, SUM(played = 0) AS left FROM fixture WHERE season = ? AND comp_id BETWEEN 10 AND 12 AND (home_id = ? OR away_id = ?) GROUP BY comp_id', [u.season, c.id, c.id])[0];
  compCache.delete(db);
  return {
    universe: { ...u, date: dayLabel(u.season, u.day, true), window: windowOpen(u.day) },
    hasRecap: db.rows('SELECT 1 FROM history WHERE season = ? LIMIT 1', [u.season - 1]).length > 0,
    club: { id: c.id, name: c.name, short: c.short, comp: c.comp_id, budget: c.budget, wageBudget: c.wage_budget, wages: wagesOf(db, c.id), kit: kitsOf(c).home, stadium: c.stadium, level: c.level },
    next: next ? fixtureView(db, next) : null,
    last: last.map((f) => fixtureView(db, f)),
    table: table.map((r, i) => ({ ...r, pos: i + 1 })).filter((_, i) => i < 3 || Math.abs(i - Math.min(Math.max(pos, 3), table.length - 4)) <= 3),
    tableSize: table.length,
    pos: pos + 1,
    news,
    offers,
    injured,
    banned,
    preview,
    seasonEnded,
    unread,
    expiring,
    talks,
    tired: tired.map((p) => ({ ...p, load: Math.round(p.load), word: loadWord(p.load) })),
    closes: close !== null ? close - u.day : null,
    euro: euro ? { comp: euro.comp_id, name: compLabel(db, euro.comp_id), alive: Number(euro.left) > 0 } : null,
    objective,
    pause: breakInfo(db, u.day, u.season, next?.day ?? null, c.id),
    delegate: getSetting(db, 'delegate') ?? 'none', clima: climaOn(db),
    assistant: c.assistant ? JSON.parse(c.assistant) : null,
    coach: coachView(coachOf(db, c.id), u.season),
    compName: compLabel(db, leagueOf(db, c.comp_id)),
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
  const t = readyTactic(db, rivalId, getClub(db, u.user_club_id!).level, false, f.comp_id);
  const rows = t.squad;
  const key = t.tactic.slots.map((s) => rows.find((r) => r.id === s.pid)).filter((x): x is PlayerRow => !!x).sort((a, b) => b.ovr - a.ovr).slice(0, 3);
  const table = standings(db, u.season, leagueOf(db, rc.comp_id));
  const rpos = table.findIndex((r) => r.club_id === rivalId);
  const rr = rpos >= 0 ? table[rpos]! : null;
  const I = t.tactic.instr;
  // lo que más conviene contra ellos, según lo que ve tu entrenador
  const mine = readyTactic(db, u.user_club_id!, rc.level, true, f.comp_id), co = coachOf(db, u.user_club_id!);
  const pm = profile(mine.tactic, mine.squad.map(toSquad)), pr = profile(t.tactic, rows.map(toSquad));
  const { seen } = scout(pm, pr, co?.tactics ?? 60, f.seed + 77 + (co?.id ?? 0));
  const ideal = bestInstr({ ...DEFAULT_INSTR }, seen, 0.05), parts = fitOf(ideal, seen).parts;
  const tips = FIT_KEYS.filter((k) => parts[k] > 0.3).sort((x, y) => parts[y] - parts[x]).slice(0, 3).map((k) => explain(k, ideal, seen, pr)?.why).filter((x): x is string => !!x);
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
      ovr: p.ovr, pot: p.pot, value: p.value, wage: p.wage, contract: p.contract_end, condition: Math.round(p.condition), load: Math.round(Number((p as Record<string, unknown>).load ?? 0)), sdev: Number((p as Record<string, unknown>).sdev ?? 0), next: !!(p as Record<string, unknown>).next_club, morale: Math.round(p.morale), form: p.form,
      injury: p.injury_days, ban: p.ban, gp: p.gp, goals: p.g, assists: p.a, rating: p.r, mins: p.mins, xi: xi.has(p.id), listed: !!p.listed, ...made(p),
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
  const zones = zoneMap(a, positions, p.foot as 'D' | 'I', p.weak_foot, p.ovr);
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
    club: club ? { id: club.id, name: club.name, short: club.short, kit: kitsOf(club).home } : null, condition: Math.round(p.condition), load: Math.round(Number(pr.load ?? 0)), loadWord: loadWord(Number(pr.load ?? 0)), morale: Math.round(p.morale), form: p.form,
    injury: p.injury_days, injuryName: p.injury, ban: p.ban, listed: !!p.listed, source: p.source, ...made(p),
    attrs: a, card: cardStats(a), zones, heat, seasons, trend: [...trend, { season: u.season, ovr: p.ovr }],
    styles: ((parse(pr.styles) as string[] | null) ?? []).filter((x) => x !== 'None'), eaRoles: (parse(pr.roles) as [string, string, number][] | null) ?? [], workRate: (pr.work_rate as string | null) ?? null,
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
    watched: db.rows('SELECT 1 FROM watch WHERE player_id = ?', [pid]).length > 0,
    surplus: !!pr.surplus,
    nextClub: pr.next_club ? getClub(db, Number(pr.next_club)).name : null, nextMine: pr.next_club === u.user_club_id,
    pre: !mine && p.club_id && !loanFrom ? preTerms(db, p) : null,
    option: mine && loanFrom && pr.loan_opt ? Number(pr.loan_opt) : null, optionFee: !mine && p.club_id && !loanFrom ? optionFee(db, p) : 0,
    mineAway: Number(pr.loan_from ?? 0) === u.user_club_id && !pr.loan_ext && p.club_id !== u.user_club_id,
    train: mine ? trainOf(p) : null, noSell: !!pr.nosell, yellows: p.yellows,
    effort: mine ? { own: (pr.intensity as number | null) ?? null, ...effortOf(p, trainPlan(db), recentShare(db, u).get(p.id) ?? 0, true) } : null,
    learning: mine ? learning(parseBook(pr.sprog), stylesOf(p), a, positions[0]!, p.ovr) : [],
    talk: u.user_club_id && !loanFrom ? (mine ? negoView(db, p, 'renovar', 0, renewDemand(db, p)) : negoView(db, p, 'compra', p.club_id ? askingFee(db, p) : 0, wageDemand(db, p, u.user_club_id))) : null,
    posWeeks: mine && !loanFrom ? (Object.keys(POS_ES) as Pos[]).filter((q) => q !== 'GK' && q !== 'CF' && positions[0] !== 'GK' && !positions.includes(q)).map((q) => ({ pos: q, weeks: weeksForPos(p, q) })).sort((x, y) => x.weeks - y.weeks).slice(0, 5) : [],
    nation: NATIONS.has(p.nationality) ? nationName(p.nationality) : null,
    intl: db.rows<{ season: number; comp: string; gp: number; goals: number; assists: number; cs: number }>('SELECT season, comp, gp, goals, assists, cs FROM nstat WHERE player_id = ? ORDER BY season DESC, gp DESC', [pid]).map((r) => ({ ...r, name: NCOMP[r.comp]?.name ?? r.comp })),
    calledUp: callUps(db, u.season, [p.nationality]).get(p.nationality)?.some((x) => x.id === p.id) ?? false,
    progress: db.rows<{ day: number; ovr: number; delta: number; why: string }>('SELECT day, ovr, delta, why FROM devlog WHERE player_id = ? AND season = ? ORDER BY id DESC LIMIT 6', [pid, u.season]).map((d) => ({ ...d, date: dayLabel(u.season, d.day) })),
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
  // con la ropa que llevaron ese día
  v.away.kit = chooseKits(getClub(db, f.home_id), getClub(db, f.away_id))[1];
  return { ...v, me: getUniverse(db)?.user_club_id ?? null, stats, players: ps, names: Object.fromEntries(names) };
}

export function searchPlayers(db: Db, q: { text?: string; pos?: string[]; minOvr?: number; maxAge?: number; maxValue?: number; where?: 'all' | 'free' | 'l1' | 'l2' | 'listed' | 'world' | 'foreign' | string; sort?: string; limit?: number; role?: string }) {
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
  if (q.where === 'ending') { conds.push('p.club_id IS NOT NULL AND p.contract_end <= ? AND p.next_club IS NULL'); bind.push(u.season); }
  if (q.where === 'foreign') conds.push('(c.comp_id >= 100 OR c.comp_id IN (5, 15, 16))');
  if (q.where && /^c\d+$/.test(q.where)) {
    conds.push('c.comp_id = ?');
    bind.push(Number(q.where.slice(1)));
  }
  // por nombre se busca en todo el mundo; sin nombre, en tu país
  if (!q.text && (!q.where || q.where === 'all')) conds.push('(c.comp_id IN (1,2,4,6,7) OR p.club_id IS NULL)');
  conds.push('p.loan_ext IS NULL AND p.loan_from IS NULL');
  const rows = db.rows<PlayerRow & { club: string | null; listed: number }>(
    `SELECT p.*, c.short AS club FROM player p LEFT JOIN club c ON c.id = p.club_id WHERE ${conds.join(' AND ')} ORDER BY p.ovr DESC LIMIT ?`,
    [...bind, q.role && q.pos?.length === 1 ? 600 : q.limit ?? 150],
  );
  // con un puesto y un estilo elegidos, lo que rendirían justo en eso
  const at = q.pos?.length === 1 ? (q.pos[0] as Pos) : null, role = at && q.role ? q.role : null;
  const inRole = (p: PlayerRow) => (role ? roleFit(p, at!, role) : null);
  const list = role ? rows.map((p) => ({ p, f: inRole(p)! })).filter((x) => x.f.suits).sort((a, b) => b.f.v - a.f.v).map((x) => x.p) : rows;
  return list.map((p) => ({ id: p.id, short: p.short, name: p.name, inRole: inRole(p)?.v ?? null, pos: posList(p.positions)[0]!, height: p.height, positions: posList(p.positions), age: u.season - p.birth_year, ovr: p.ovr, pot: p.pot, value: p.value, wage: p.wage, club: p.club, nat: p.nationality, cupo: cupoOf(p.nationality), contract: p.contract_end, listed: !!p.listed, surplus: !!(p as Record<string, unknown>).surplus, ask: q.where === 'listed' || q.where === 'ending' ? askingFee(db, p) : 0, next: !!(p as Record<string, unknown>).next_club, card: cardStats(attrsOf(p)), ...made(p) }));
}

/** Lo que rinde en un puesto haciendo un papel concreto, y si de verdad es de los suyos (no solo que sea bueno). */
function roleFit(p: PlayerRow, at: Pos, role: string): { v: number; suits: boolean } {
  const s = toSquad(p), v = rateIn(s, at, role);
  return { v: Math.round(v), suits: v >= Math.max(...rolesFor(at).map((r) => rateIn(s, at, r.key))) - 1.2 };
}
/** Los inventados por el juego llevan cara (`made`: su semilla); los reales, no. */
const made = (p: { origin: string; face: number }) => ({ made: p.origin === 'real' ? null : p.face });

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
/** Fichajes que le vendrían bien al equipo: por lo que más falta hace o, si se pide (`at`), para ese puesto. */
export function recommended(db: Db, at: Pos | null = null, role: string | null = null) {
  const u = getUniverse(db)!;
  const me = u.user_club_id!;
  // solo se lee: con los clubes ya leídos no hace falta volver a preguntar por cada jugador
  const ro = readOnly(db);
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
  if (at) {
    // el que juega ahí (o, si el dibujo no usa ese puesto, el mejor que sepa hacerlo) marca el listón
    const own = sq.filter((x) => seat.get(x.r.id) === at || (!need.has(at) && knowsPos(x.s.positions, at))).sort((a, b) => (need.has(at) ? 1 : -1) * (val(a.s, at) - val(b.s, at)))[0];
    if (role && !rolesFor(at).some((r) => r.key === role)) role = null;
    const bar = own ? (role ? roleFit(own.r, at, role).v : val(own.s, at)) : Math.round(mean) - 8;
    const get = (extra: string, args: number[]) => db.rows<PlayerRow & { club: string | null }>(
      `SELECT p.*, c.short AS club FROM player p LEFT JOIN club c ON c.id = p.club_id WHERE p.retired = 0 AND COALESCE(p.club_id, -1) != ? AND p.next_club IS NULL AND p.loan_ext IS NULL AND p.loan_from IS NULL
        AND (',' || p.positions || ',') LIKE ? AND p.value <= ? ${extra} LIMIT 220`, [me, `%,${at},%`, cash.budget * 1.3 + 1, ...args]);
    const all = new Map([...get('AND p.ovr >= ? ORDER BY p.ovr DESC', [bar - 10]), ...get('AND ? - p.birth_year <= 22 AND p.pot >= ? ORDER BY p.pot DESC', [u.season, bar])].map((p) => [p.id, p]));
    const can = [...all.values()].filter((p) => interest(ro, p, me).ok && (!role || roleFit(p, at, role).suits)).map((p) => ({
      p, v: role ? roleFit(p, at, role).v : Math.round(placeValue(toSquad(p), at)), fee: askingFee(ro, p), wage: wageDemand(ro, p, me), age: u.season - p.birth_year,
    })).filter((x) => x.fee <= cash.budget && x.wage <= cash.wageRoom);
    const used = new Set<number>();
    const take = (n: number, ok: (x: (typeof can)[number]) => boolean, score: (x: (typeof can)[number]) => number) => {
      const l = can.filter((x) => !used.has(x.p.id) && ok(x)).sort((a, b) => score(b) - score(a)).slice(0, n);
      for (const x of l) used.add(x.p.id);
      return l.map((x) => ({ id: x.p.id, short: x.p.short, club: x.p.club ?? 'Libre', age: x.age, ovr: x.p.ovr, pot: x.p.pot, v: x.v, fee: x.fee, wage: x.wage, cupo: cupoOf(x.p.nationality), positions: posList(x.p.positions), nat: x.p.nationality, ...made(x.p), plus: x.v - bar }));
    };
    const rel = (x: (typeof can)[number]) => x.fee / Math.max(1, cash.budget);
    const now = take(6, (x) => x.v > bar, (x) => (x.v - bar) * 1.1 - Math.max(0, x.age - 29) * 0.9 - rel(x) * 3);
    const future = take(5, (x) => x.age <= 22 && x.p.pot > Math.max(bar, x.p.ovr + 2), (x) => x.p.pot + x.v * 0.3 - rel(x) * 5);
    const cheap = take(5, (x) => x.v >= bar - 8 && rel(x) <= 0.2, (x) => x.v - Math.max(0, x.age - 29) * 0.7 - rel(x) * 20);
    const ref = own ? `Ahora ${need.has(at) ? 'juega ahí' : 'el mejor que tienes ahí es'} ${own.r.short} (${bar}${role ? ` como ${ROLE[role]!.name.toLowerCase()}` : ''}).` : 'No tienes a nadie en ese puesto.';
    return { at, role, groups: [
      { pos: at, title: 'Para jugar ya', why: ref, starter: true, list: now },
      { pos: at, title: 'Con futuro', why: 'Hasta 22 años y con potencial para acabar siendo titular.', starter: false, list: future },
      { pos: at, title: 'Baratos', why: 'Cuestan como mucho una quinta parte de lo que tienes.', starter: false, list: cheap },
    ], money: cash, mean: Math.round(mean), names: POS_ES };
  }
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
    }).filter((x) => x.v >= floor && !seen.has(x.p.id) && interest(ro, x.p, me).ok).map((x) => {
      const fee = askingFee(ro, x.p), wage = wageDemand(ro, x.p, me), age = u.season - x.p.birth_year;
      const grow = Math.max(0, x.p.pot - x.p.ovr);
      // mejora, futuro y precio en proporción a lo que tienes
      const sc = (x.v - floor) * 1.1 + Math.min(8, grow) * (age <= 23 ? 0.6 : 0.25) - Math.max(0, age - 29) * 1.1 - (fee / Math.max(1, cash.budget)) * 4;
      return { ...x, fee, wage, age, sc };
    }).filter((x) => x.fee <= cash.budget && x.wage <= cash.wageRoom).sort((a, b) => b.sc - a.sc).slice(0, 4);
    for (const x of list) seen.add(x.p.id);
    return {
      pos: g.q, why, starter: asStarter,
      list: list.map((x) => ({ id: x.p.id, short: x.p.short, club: x.p.club ?? 'Libre', age: x.age, ovr: x.p.ovr, pot: x.p.pot, v: x.v, fee: x.fee, wage: x.wage, cupo: cupoOf(x.p.nationality), positions: posList(x.p.positions), nat: x.p.nationality, ...made(x.p), plus: x.v - (asStarter ? g.v : g.subV) })),
    };
  });
  return { at, groups: groups as { pos: Pos; why: string; starter: boolean; title?: string; list: (typeof groups)[number]['list'] }[], money: cash, mean: Math.round(mean), names: POS_ES };
}

/** Con los clubes ya leídos no hace falta volver a preguntar por cada jugador (solo para leer). */
function readOnly(db: Db): Db {
  const memo = new Map<string, unknown[]>(), ro = Object.create(db) as Db;
  ro.rows = (<T,>(sql: string, args?: unknown[]) => { const k = sql + JSON.stringify(args ?? []); let r = memo.get(k); if (!r) memo.set(k, r = db.rows(sql, args as never)); return r as T[]; }) as Db['rows'];
  return ro;
}
/**
 * Quién quiere venir: gente que por su situación (libre, sin minutos, acaba contrato, en venta, daría un salto o quiere
 * volver a casa) ha hecho saber que le gustaría jugar aquí. Cambia cada dos semanas.
 */
export function interested(db: Db) {
  const u = getUniverse(db)!, me = u.user_club_id!, mc = getClub(db, me), ro = readOnly(db), cash = moneyOf(db), turn = Math.floor((u.season * 400 + u.day) / 14);
  const mine = db.rows<{ ovr: number }>('SELECT ovr FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL ORDER BY ovr DESC LIMIT 16', [me]), mean = mine.reduce((s, p) => s + p.ovr, 0) / Math.max(1, mine.length) || 60;
  const home = (mc as unknown as { country?: string | null }).country ? nationCode((mc as unknown as { country: string }).country) : 'ES';
  const rows = db.rows<PlayerRow & { club: string | null; clevel: number | null; ccountry: string | null }>(
    `SELECT p.*, c.short AS club, c.level AS clevel, c.country AS ccountry FROM player p LEFT JOIN club c ON c.id = p.club_id WHERE p.retired = 0 AND COALESCE(p.club_id, -1) != ? AND p.next_club IS NULL AND p.loan_ext IS NULL AND p.loan_from IS NULL
      AND ((p.ovr BETWEEN ? AND ?) OR (? - p.birth_year <= 21 AND p.pot >= ? AND p.ovr >= ?)) AND p.value <= ?`, [me, mean - 5, mean + 5, u.season, mean + 3, mean - 14, cash.budget * 1.6 + 1]);
  const mins = new Map(db.rows<{ id: number; m: number }>('SELECT player_id AS id, SUM(minutes) AS m FROM pmatch WHERE season = ? GROUP BY player_id', [u.season]).map((r) => [r.id, r.m]));
  const games = new Map(db.rows<{ c: number; n: number }>('SELECT club_id AS c, COUNT(DISTINCT fixture_id) AS n FROM pmatch WHERE season = ? GROUP BY club_id', [u.season]).map((r) => [r.c, r.n]));
  const out: { p: (typeof rows)[number]; why: string; s: number }[] = [];
  for (const p of rows) {
    const age = u.season - p.birth_year, g = p.club_id ? games.get(p.club_id) ?? 0 : 0, share = g >= 6 ? (mins.get(p.id) ?? 0) / (g * 90) : null, ways: [number, string][] = [];
    if (!p.club_id) ways.push([0.5, 'Está libre y busca equipo.']);
    if (p.listed) ways.push([0.3, `El ${p.club} lo ha puesto en venta.`]);
    if (p.club_id && p.contract_end <= u.season) ways.push([0.2, `Acaba contrato con el ${p.club} y no ha renovado.`]);
    if (share !== null && share < 0.22 && p.ovr >= mean - 3) ways.push([0.3, `Apenas juega en el ${p.club} (${Math.round(share * 100)} % de los minutos).`]);
    if (p.clevel !== null && mc.level >= p.clevel + 4 && age <= 25) ways.push([0.12, `Venir aquí sería un salto para él.`]);
    if (p.nationality === home && p.ccountry && nationCode(p.ccountry) !== home && age >= 27) ways.push([0.22, 'Quiere volver a jugar en casa.']);
    if (!ways.length) continue;
    // cada dos semanas se mueve el mercado: no siempre son los mismos
    const h = ((Math.imul(p.id ^ (turn * 7919), 2654435761) >>> 0) % 1000) / 1000, best = ways.sort((a, b) => b[0] - a[0])[0]!;
    // los que están por encima del equipo llaman mucho menos
    if (h > ways.reduce((s, w) => s + w[0], 0) * 0.55 * Math.max(0.12, Math.min(1, 1 - (p.ovr - mean - 1) * 0.24))) continue;
    if (!interest(ro, p, me).ok) continue;
    out.push({ p, why: best[1], s: p.ovr + Math.max(0, p.pot - p.ovr) * (age <= 23 ? 0.45 : 0.1) - Math.max(0, age - 30) * 0.8 + h * 4 });
  }
  const list = out.sort((a, b) => b.s - a.s).slice(0, 60).map(({ p, why, s }) => ({ p, why, s, fee: askingFee(ro, p), wage: wageDemand(ro, p, me) })).filter((x) => x.fee <= cash.budget * 1.25 && x.wage <= Math.max(cash.wageRoom, 1) * 1.15).slice(0, 16);
  return { window: cash.window, budget: cash.budget, wageRoom: cash.wageRoom, days: 14 - ((u.season * 400 + u.day) % 14), list: list.map((x) => ({
    id: x.p.id, short: x.p.short, pos: posList(x.p.positions)[0]!, positions: posList(x.p.positions), age: u.season - x.p.birth_year, ovr: x.p.ovr, pot: x.p.pot, club: x.p.club ?? 'Libre', nat: x.p.nationality, cupo: cupoOf(x.p.nationality), ...made(x.p), why: x.why, fee: x.fee, wage: x.wage, can: x.fee <= cash.budget && x.wage <= cash.wageRoom,
  })) };
}

/** Ofertas pendientes, con todo lo que hace falta para decidir sin conocer al jugador. */
export function offers(db: Db) {
  const u = getUniverse(db)!, me = u.user_club_id;
  const rank = db.rows<{ id: number }>('SELECT id FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL ORDER BY ovr DESC', [me]).map((r) => r.id);
  const xi = new Set(((JSON.parse((getClub(db, me!) as unknown as { tactic: string | null }).tactic ?? 'null') as Tactic | null)?.slots ?? []).map((s) => s.pid));
  const mins = new Map(db.rows<{ id: number; m: number; g: number; r: number }>('SELECT player_id AS id, SUM(minutes) AS m, SUM(goals) AS g, AVG(rating) AS r FROM pmatch WHERE season = ? AND club_id = ? GROUP BY player_id', [u.season, me]).map((r) => [r.id, r]));
  return db.rows<PlayerRow & { oid: number; club: string; fee: number; oday: number; tries: number }>(
    "SELECT p.*, o.id AS oid, c.name AS club, o.fee, o.day AS oday, o.tries FROM offer o JOIN player p ON p.id = o.player_id JOIN club c ON c.id = o.from_club WHERE o.status = 'pendiente' ORDER BY o.id DESC",
  ).map((p) => {
    const line = POS_LINE[posList(p.positions)[0]!], cover = db.rows<{ positions: string }>('SELECT positions FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL AND id != ?', [me, p.id]).filter((q) => POS_LINE[posList(q.positions)[0]!] === line).length;
    const st = mins.get(p.id), at = rank.indexOf(p.id);
    return { id: p.oid, player_id: p.id, short: p.short, pos: posList(p.positions)[0]!, age: u.season - p.birth_year, ovr: p.ovr, pot: p.pot, nat: p.nationality, ...made(p), contract: p.contract_end, wage: p.wage, value: p.value, club: p.club, fee: p.fee, left: Math.max(0, 10 - (u.day - p.oday)), tries: p.tries,
      listed: !!p.listed, role: xi.has(p.id) ? 'Titular' : at < 16 ? 'Rotación' : 'Suplente', cover, mins: st?.m ?? 0, goals: st?.g ?? 0, rating: st?.r ?? null };
  });
}

export function transfers(db: Db, limit = 60) {
  const u = getUniverse(db)!;
  return db.rows<{ id: number; player_id: number; short: string; from_c: string | null; to_c: string | null; fee: number; kind: string; day: number; ovr: number }>(
    'SELECT t.id, t.player_id, p.short, p.ovr, cf.short AS from_c, ct.short AS to_c, t.fee, t.kind, t.day FROM transfer t JOIN player p ON p.id = t.player_id LEFT JOIN club cf ON cf.id = t.from_club LEFT JOIN club ct ON ct.id = t.to_club WHERE t.season = ? AND t.day > 0 ORDER BY t.id DESC LIMIT ?',
    [u.season, limit],
  ).map((t) => ({ ...t, date: dayLabel(u.season, t.day) }));
}

export function clubList(db: Db) {
  return db.rows<{ id: number; name: string; short: string; comp_id: number; level: number; budget: number; kits: string; stadium: string; city: string; coach: string | null }>(`SELECT c.id, c.name, c.short, c.comp_id, c.level, c.budget, c.kits, c.stadium, c.city, co.name AS coach FROM club c LEFT JOIN coach co ON co.club_id = c.id WHERE c.comp_id IN (1,2${getWorld(db).third ? ',4,6' : ''}) ORDER BY c.comp_id, c.level DESC`).map((c) => ({ ...c, kit: JSON.parse(c.kits).home, kits: undefined }));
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
  const rows = db.rows<{ id: number; kind: string; title: string; body: string; unread: number; day: number; season: number }>("SELECT * FROM news WHERE kind != 'resultado' ORDER BY id DESC LIMIT 120");
  db.exec('UPDATE news SET unread = 0 WHERE unread = 1');
  // si la noticia va de un jugador (del club o que acaba de moverse), al tocarla se abre su ficha
  const me = getUniverse(db)!.user_club_id;
  const people = db.rows<{ id: number; short: string; name: string }>('SELECT id, short, name FROM player WHERE retired = 0 AND (club_id = ? OR loan_from = ? OR id IN (SELECT player_id FROM transfer ORDER BY id DESC LIMIT 60))', [me, me]).filter((p) => p.short.length > 2).sort((a, b) => b.name.length - a.name.length);
  const about = (t: string) => people.find((p) => t.includes(p.name) || new RegExp(`(^|[^\\p{L}])${p.short.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'u').test(t))?.id ?? null;
  return rows.map((n) => {
    const [body, ref] = n.body.split('§');
    return { ...n, body: body ?? '', ref: ref ? Number(ref) : null, pid: ref ? null : about(n.title), date: dayLabel(n.season, n.day) };
  });
}

export function cupView(db: Db, comp = 3) {
  const u = getUniverse(db)!;
  const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND (comp_id = 3 OR label IS NOT NULL) ORDER BY round, id', [u.season, comp]);
  const rounds: { name: string; games: FixtureView[] }[] = [];
  for (const f of fx) {
    const name = comp === 13 && f.round <= 3 ? `Jornada ${f.round}` : f.label ?? CUP_ROUND_NAME[f.round - 1]!;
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

/* ---------------- versión 2: cantera, entrenamiento, cesiones y seguimiento ---------------- */
export function academy(db: Db) {
  const u = getUniverse(db)!;
  ensureAcademy(db);
  const call = f7Call(db), next = nextF7(u.day);
  return {
    level: facility(db, 'academy'), scouting: facility(db, 'scouting'), max: ACADEMY_MAX,
    kit: kitsOf(getClub(db, u.user_club_id!)).home,
    list: db.rows<Prospect>('SELECT * FROM prospect ORDER BY ovr DESC').map((p) => {
      const d = JSON.parse(p.data) as { height: number; nationality: string; face: number; ovr: number; attrs: Attrs; foot: string; weak_foot: number };
      const [lo, hi] = seenPot(db, p, u.season), age = u.season - p.birth_year, up = Math.round(p.ovr) - d.ovr, pos = posList(p.positions)[0]!;
      const attrs = { ...d.attrs };
      for (const k of ATTR_KEYS) if (!k.startsWith('gk_') || pos === 'GK') attrs[k] = Math.max(10, Math.min(95, attrs[k] + up));
      const f7 = p.f7 ? (JSON.parse(p.f7) as { mp: number; g: number; a: number; r: number }) : null;
      return { id: p.id, name: p.name, short: p.short, age, pos, positions: posList(p.positions), ovr: Math.round(p.ovr), prog: Math.round((p.ovr - Math.floor(p.ovr)) * 100), up, lo, hi, last: age >= 18, since: p.season, height: Math.round(d.height), foot: d.foot, nat: d.nationality, face: d.face, card: cardStats(attrs), attrs, f7, called: call.ids.includes(p.id) };
    }),
    next: next === null ? null : { date: dayLabel(u.season, next), days: next - u.day }, auto: call.auto,
    cups: db.rows<{ id: number; season: number; day: number; data: string }>('SELECT * FROM f7 ORDER BY id DESC LIMIT 8').map((c) => ({ id: c.id, date: dayLabel(c.season, c.day), season: c.season, ...(JSON.parse(c.data) as F7Cup) })),
    won: Number(getSetting(db, 'f7won') ?? '0'),
  };
}
export const scouts = (db: Db) => ({ ...scoutView(db), budget: getClub(db, getUniverse(db)!.user_club_id!).budget });
export const youthTargets = (db: Db) => ({ pos: getSetting(db, 'youthpos') ?? '', list: youthMarket(db), budget: getClub(db, getUniverse(db)!.user_club_id!).budget });

export function training(db: Db) {
  const u = getUniverse(db)!;
  const rows = db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [u.user_club_id]);
  const plan = trainPlan(db), share = recentShare(db, u);
  return {
    plan, level: facility(db, 'training'), coach: coachView(coachOf(db, u.user_club_id!), u.season),
    players: rows.map((p) => { const t = trainOf(p); return { id: p.id, short: p.short, pos: posList(p.positions)[0]!, age: u.season - p.birth_year, ovr: p.ovr, pot: p.pot, load: Math.round(Number((p as Record<string, unknown>).load ?? 0)), word: loadWord(Number((p as Record<string, unknown>).load ?? 0)), condition: Math.round(p.condition), injury: p.injury_days, share: Math.min(100, Math.round((share.get(p.id) ?? 0) * 100)), effort: effortOf(p, plan, share.get(p.id) ?? 0, share.size > 0), train: t?.k ? t.k : null, prog: t?.k ? Math.min(0.99, t.p) : 0, sdev: Number((p as Record<string, unknown>).sdev ?? 0) }; })
      .sort((a, b) => b.load - a.load || POS_ORDER[a.pos] - POS_ORDER[b.pos]),
  };
}

/** Tus cedidos (con lo que están jugando), los que tienes prestados y a quién le vendría bien salir. */
export function loans(db: Db) {
  const u = getUniverse(db)!, me = u.user_club_id!;
  const stat = (id: number) => db.rows<{ gp: number; mins: number | null; g: number | null; r: number | null }>('SELECT COUNT(*) AS gp, SUM(minutes) AS mins, SUM(goals) AS g, AVG(rating) AS r FROM pmatch WHERE player_id = ? AND season = ? AND club_id != ?', [id, u.season, me])[0]!;
  const out = db.rows<PlayerRow & { at: string | null; lv: number | null; comp: number | null; loan_ext: string | null }>('SELECT p.*, c.name AS at, c.level AS lv, c.comp_id AS comp FROM player p LEFT JOIN club c ON c.id = p.club_id WHERE p.retired = 0 AND ((p.loan_from = ? AND p.club_id != ?) OR (p.club_id = ? AND p.loan_ext IS NOT NULL)) ORDER BY p.pot DESC', [me, me, me]);
  const view = (p: PlayerRow) => ({ id: p.id, short: p.short, pos: posList(p.positions)[0]!, ovr: p.ovr, pot: p.pot, age: u.season - p.birth_year, sdev: Number((p as Record<string, unknown>).sdev ?? 0) });
  const inn = db.rows<PlayerRow & { of: string; loan_opt: number | null }>('SELECT p.*, c.name AS of FROM player p JOIN club c ON c.id = p.loan_from WHERE p.club_id = ? AND p.loan_from != ? AND p.retired = 0', [me, me]);
  // jóvenes con margen que aquí no juegan
  const cand = db.rows<PlayerRow & { mins: number | null }>('SELECT p.*, (SELECT SUM(minutes) FROM pmatch m WHERE m.player_id = p.id AND m.season = ?) AS mins FROM player p WHERE p.club_id = ? AND p.retired = 0 AND p.loan_from IS NULL AND p.loan_ext IS NULL AND ? - p.birth_year <= 23 AND p.pot - p.ovr >= 3 AND p.contract_end > ? ORDER BY p.pot DESC', [u.season, me, u.season, u.season]);
  const played = Number(db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM fixture WHERE season = ? AND played = 1 AND (home_id = ? OR away_id = ?)', [u.season, me, me])[0]!.n);
  return {
    window: windowOpen(u.day),
    out: out.map((p) => { const s = stat(p.id); return { ...view(p), at: p.loan_ext ?? p.at ?? '—', ext: !!p.loan_ext, live: p.comp === 1 || p.comp === 2 || (isThird(p.comp ?? 0) && p.comp === getClub(db, me).comp_id), gp: s.gp, mins: s.mins ?? 0, goals: s.g ?? 0, rating: s.r }; }),
    inn: inn.map((p) => ({ ...view(p), of: p.of, opt: p.loan_opt })),
    cand: cand.filter((p) => (p.mins ?? 0) < Math.max(1, played) * 35).slice(0, 8).map((p) => ({ ...view(p), mins: p.mins ?? 0 })),
  };
}

export function watchList(db: Db) {
  const u = getUniverse(db)!;
  return db.rows<PlayerRow & { club: string | null; listed: number }>('SELECT p.*, c.short AS club FROM watch w JOIN player p ON p.id = w.player_id LEFT JOIN club c ON c.id = p.club_id WHERE p.retired = 0 ORDER BY w.season DESC, w.day DESC, p.ovr DESC').map((p) => {
    const x = p as Record<string, unknown>;
    const it = interest(db, p, u.user_club_id!);
    const tag = x.next_club ? (x.next_club === u.user_club_id ? 'Firmado para julio' : 'Se va a otro club') : !p.club_id ? 'Libre' : x.surplus ? 'Su club no cuenta con él' : p.listed ? 'En venta' : p.contract_end <= u.season ? 'Acaba contrato' : x.loan_from ? 'Cedido' : '';
    return { id: p.id, short: p.short, club: p.club ?? 'Libre', nat: p.nationality, ...made(p), pos: posList(p.positions)[0]!, age: u.season - p.birth_year, ovr: p.ovr, pot: p.pot, ask: p.club_id ? askingFee(db, p) : 0, wage: wageDemand(db, p, u.user_club_id!), tag, ok: it.ok, why: it.why };
  });
}

const ORDER = ['mvp', 'goles', 'asist', 'portero', 'joven'];
/** Resumen de la temporada que acaba de terminar: campeones, premios y lo mejor de los tuyos. */
export function recap(db: Db) {
  const u = getUniverse(db)!, me = u.user_club_id, w = getWorld(db);
  const S = Number(db.rows<{ s: number | null }>('SELECT MAX(season) AS s FROM history')[0]?.s ?? 0);
  if (!S || S >= u.season || !me) return null;
  const pos = db.rows<{ comp_id: number; pos: number; pts: number }>('SELECT comp_id, pos, pts FROM history WHERE season = ? AND club_id = ?', [S, me])[0] ?? null;
  const team = (id: number) => { const c = getClub(db, id); return { id, name: c.name, kit: kitsOf(c).home, me: id === me }; };
  const lead = (comp: number) => db.rows<{ club_id: number }>('SELECT club_id FROM history WHERE season = ? AND comp_id = ? AND pos = 1', [S, comp])[0]?.club_id;
  const champs = ([[w.l1, lead(1)], [w.l2, lead(2)], [w.cup, Number(getSetting(db, `cup_champ_${S}`) ?? 0)], ...EURO.map((e) => [e.name, Number(getSetting(db, `euro_champ_${e.id}_${S}`) ?? 0)])] as [string, number | undefined][])
    .flatMap(([comp, id]) => (id ? [{ comp, ...team(id) }] : []));
  const comp = pos?.comp_id === 2 ? 2 : 1;
  const awards = db.rows<{ kind: string; player_id: number; club_id: number; value: number; short: string; club: string }>('SELECT a.kind, a.player_id, a.club_id, a.value, p.short, c.short AS club FROM award a JOIN player p ON p.id = a.player_id JOIN club c ON c.id = a.club_id WHERE a.season = ? AND a.comp_id = ?', [S, comp])
    .map((a) => ({ ...a, me: a.club_id === me })).sort((x, y) => ORDER.indexOf(x.kind) - ORDER.indexOf(y.kind));
  const best = (sql: string, having = '') => db.rows<{ id: number; short: string; v: number }>(`SELECT m.player_id AS id, p.short, ${sql} AS v FROM pmatch m JOIN player p ON p.id = m.player_id WHERE m.season = ? AND m.club_id = ? GROUP BY m.player_id ${having} ORDER BY v DESC, SUM(m.minutes) LIMIT 1`, [S, me])[0] ?? null;
  // de la cuenta de todo el año: lo que subió jugando y lo que ha cambiado en verano
  const grow = db.rows<{ id: number; short: string; now: number; d: number }>(`SELECT p.id, p.short, p.ovr AS now, p.ovr - t.ovr + COALESCE((SELECT SUM(delta) FROM devlog l WHERE l.player_id = p.id AND l.season = ?), 0) AS d
    FROM player p JOIN ptrend t ON t.player_id = p.id AND t.season = ? WHERE p.club_id = ? AND t.club_id = ? ORDER BY d DESC, p.ovr DESC`, [S, S, me, me]);
  return {
    season: S, compName: compLabel(db, comp), pos, champs, awards,
    mine: { goals: best('SUM(m.goals)'), assists: best('SUM(m.assists)'), rating: best('AVG(m.rating)', 'HAVING SUM(m.minutes) > 900'), up: grow[0] && grow[0].d > 0 ? grow[0] : null, down: grow.length && grow[grow.length - 1]!.d < 0 ? grow[grow.length - 1]! : null },
    notes: db.rows<{ title: string }>("SELECT title FROM news WHERE kind = 'temporada' AND season = ? ORDER BY id LIMIT 40", [u.season]).map((n) => n.title).filter((t) => !/^(Campeones\.|Mejor |Máximo )|, campeón de /.test(t)),
  };
}

/* ---------------- versión 2.3: histórico, copas y selecciones ---------------- */
export const clubHistory = (db: Db, clubId?: number) => clubHist(db, clubId ?? getUniverse(db)!.user_club_id!, (c) => compLabel(db, c));

/** Copa, supercopas y copas de otros países de esta temporada. */
export function cupsView(db: Db) {
  const u = getUniverse(db)!, w = getWorld(db), me = u.user_club_id;
  const comps = db.rows<{ id: number }>('SELECT DISTINCT comp_id AS id FROM fixture WHERE season = ? AND (comp_id IN (3, 8, 9, 13, 14) OR comp_id >= 300) ORDER BY comp_id', [u.season]).map((r) => r.id);
  const mio = (c: number) => db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND (home_id = ? OR away_id = ?) ORDER BY round DESC, day DESC LIMIT 1', [u.season, c, me, me])[0];
  const champ = (c: number, s: number) => { const id = Number(getSetting(db, c === 3 ? `cup_champ_${s}` : `champ_${c}_${s}`) ?? 0); return id ? getClub(db, id).name : null; };
  const f = mio(3), bye = !f && (JSON.parse(getSetting(db, `cup_bye_${u.season}`) ?? '[]') as number[]).includes(me ?? -1);
  let cup = '';
  if (bye) cup = `Entras directamente en ${CUP_ROUND_NAME[Number(getSetting(db, `cup_first_${u.season}`) ?? 1)]!.toLowerCase()}.`;
  else if (f) {
    const win = f.played ? (f.hg! !== f.ag! ? (f.hg! > f.ag!) === (f.home_id === me) : (f.hp! > f.ap!) === (f.home_id === me)) : null, name = CUP_ROUND_NAME[f.round - 1]!;
    cup = win === null ? `Tu próxima ronda: ${name.toLowerCase()}, el ${dayLabel(u.season, f.day)}.` : win ? (f.round === 6 ? '¡Campeones!' : `Has pasado ${name.toLowerCase()}.`) : `Eliminados en ${name.toLowerCase()}.`;
  }
  return {
    comps: comps.map((c) => ({ id: c, name: compLabel(db, c), champ: champ(c, u.season), last: champ(c, u.season - 1) })), cup,
    prizes: CUP_PRIZE.map((v, i) => ({ name: i === 5 ? 'Ganar la final' : i === 4 ? 'Llegar a la final' : `Pasar ${CUP_ROUND_NAME[i]!.toLowerCase()}`, v: v * PRIZE })).slice(Math.max(0, Number(getSetting(db, `cup_first_${u.season}`) ?? 1) - 1)),
    groups: comps.includes(CWC) ? cwcGroups(db, u.season) : [], cwcNext: u.season + ((4 - (u.season % 4)) % 4) + 1,
    final: w.cupFinal, super: comps.includes(SUPER) ? null : 'La Supercopa empieza la próxima temporada.',
  };
}

const flat = (f: NFix, season: number) => ({ id: f.id, date: dayLabel(season, f.day), h: f.h, a: f.a, hn: nationName(f.h), an: nationName(f.a), hg: f.hg, ag: f.ag, hp: f.hp, ap: f.ap, goals: f.goals ? (JSON.parse(f.goals) as [string, number | null, string, number, string][]) : [] });
/** Selecciones: competiciones de esta temporada, grupos, cuadro, goleadores, los tuyos y campeones. */
export function nationsView(db: Db, comp: string | null, code: string | null) {
  const u = getUniverse(db)!, S = u.season, me = u.user_club_id;
  const comps = db.rows<{ comp: string; a: number; b: number; left: number }>('SELECT comp, MIN(day) AS a, MAX(day) AS b, SUM(played = 0) AS left FROM nfix WHERE season = ? GROUP BY comp ORDER BY comp = \'AM\', MIN(day), comp', [S]).map((c) => ({ id: c.comp, name: NCOMP[c.comp]!.name, short: NCOMP[c.comp]!.short, from: dayLabel(S, c.a), to: dayLabel(S, c.b), left: c.left }));
  // de entrada, la que se está jugando (o la próxima), empezando por las más importantes
  const RANK = ['WC', 'EU', 'CA', 'NL', 'EQ', 'WQ', 'AN', 'AC', 'GC', 'AQ', 'AM'], soon = new Map(db.rows<{ comp: string; d: number }>('SELECT comp, MIN(day) AS d FROM nfix WHERE season = ? AND played = 0 GROUP BY comp', [S]).map((r) => [r.comp, r.d]));
  const cur = comps.find((c) => c.id === comp) ?? [...comps].sort((a, b) => Math.round(((soon.get(a.id) ?? 900) - (soon.get(b.id) ?? 900)) / 12) || RANK.indexOf(a.id) - RANK.indexOf(b.id))[0] ?? null;
  const fx = cur ? db.rows<NFix>('SELECT * FROM nfix WHERE season = ? AND comp = ? ORDER BY day, id', [S, cur.id]) : [];
  const groups = [...new Set(fx.filter((f) => f.grp).map((f) => f.grp!))].sort((a, b) => a.localeCompare(b)).map((g) => ({ name: g, rows: nTable(db, S, cur!.id, g).map((r) => ({ ...r, name: nationName(r.code) })) }));
  const ko: { name: string; games: ReturnType<typeof flat>[] }[] = [];
  for (const f of fx) if (f.label) { let r = ko.find((x) => x.name === f.label); if (!r) ko.push((r = { name: f.label, games: [] })); r.games.push(flat(f, S)); }
  const days = [...new Set(fx.filter((f) => f.played).map((f) => f.day))], last = days[days.length - 1], next = fx.find((f) => !f.played)?.day;
  const scorers = cur ? db.rows<{ id: number; short: string; nat: string; club_id: number | null; club: string | null; gp: number; goals: number; assists: number }>('SELECT p.id, p.short, n.nat, p.club_id, c.short AS club, n.gp, n.goals, n.assists FROM nstat n JOIN player p ON p.id = n.player_id LEFT JOIN club c ON c.id = p.club_id WHERE n.season = ? AND n.comp = ? AND n.goals + n.assists > 0 ORDER BY n.goals DESC, n.assists DESC, n.gp LIMIT 15', [S, cur.id]).map((r) => ({ ...r, nat: nationName(r.nat), me: r.club_id === me })) : [];
  const call = callUps(db, S), called = new Set([...call.values()].flat().filter((p) => p.club_id === me).map((p) => p.id));
  const mine = db.rows<{ id: number; short: string; nationality: string; gp: number | null; goals: number | null; assists: number | null; cs: number | null; sgp: number | null; sg: number | null }>(
    `SELECT p.id, p.short, p.nationality, SUM(n.gp) AS gp, SUM(n.goals) AS goals, SUM(n.assists) AS assists, SUM(n.cs) AS cs, SUM(CASE WHEN n.season = ? THEN n.gp ELSE 0 END) AS sgp, SUM(CASE WHEN n.season = ? THEN n.goals ELSE 0 END) AS sg
     FROM player p LEFT JOIN nstat n ON n.player_id = p.id WHERE p.club_id = ? AND p.retired = 0 GROUP BY p.id ORDER BY gp DESC, p.ovr DESC`, [S, S, me]).filter((p) => p.gp || called.has(p.id)).map((p) => ({ ...p, nat: nationName(p.nationality), gp: p.gp ?? 0, goals: p.goals ?? 0, assists: p.assists ?? 0, cs: p.cs ?? 0, sgp: p.sgp ?? 0, sg: p.sg ?? 0, called: called.has(p.id) }));
  const champs = db.rows<{ key: string; value: string }>("SELECT key, value FROM settings WHERE key LIKE 'nchamp_%'").map((r) => { const [, c, y] = r.key.split('_'); return { comp: NCOMP[c!]!.name, season: Number(y), who: nationName(r.value) }; }).sort((a, b) => b.season - a.season || a.comp.localeCompare(b.comp));
  let nation = null;
  if (code && NATIONS.has(code)) {
    const sq = call.get(code) ?? [];
    const st = new Map(db.rows<{ id: number; gp: number; g: number }>('SELECT player_id AS id, SUM(gp) AS gp, SUM(goals) AS g FROM nstat WHERE nat = ? GROUP BY player_id', [code]).map((r) => [r.id, r]));
    const clubs = new Map(db.rows<{ id: number; short: string }>('SELECT id, short FROM club').map((c) => [c.id, c.short]));
    nation = {
      code, name: nationName(code), level: Math.round(nationLevel(code, sq)), rank: [...NATIONS.keys()].map((c) => ({ c, l: nationLevel(c, call.get(c)) })).sort((a, b) => b.l - a.l).findIndex((x) => x.c === code) + 1,
      squad: sq.map((p) => ({ id: p.id, short: p.short, pos: p.pos as Pos, ovr: p.ovr, age: p.age, club: p.club_id ? clubs.get(p.club_id) ?? '' : 'Libre', me: p.club_id === me, gp: st.get(p.id)?.gp ?? 0, g: st.get(p.id)?.g ?? 0 })).sort((a, b) => POS_ORDER[a.pos] - POS_ORDER[b.pos] || b.ovr - a.ovr),
      games: db.rows<NFix>('SELECT * FROM nfix WHERE season = ? AND (h = ? OR a = ?) ORDER BY day', [S, code, code]).map((f) => ({ ...flat(f, S), comp: NCOMP[f.comp]!.short })),
    };
  }
  return { comps, cur, groups, ko, last: last !== undefined && last !== null ? { date: dayLabel(S, last), games: fx.filter((f) => f.day === last && f.played).map((f) => flat(f, S)) } : null, next: next !== undefined ? { date: dayLabel(S, next), games: fx.filter((f) => f.day === next).map((f) => flat(f, S)) } : null, scorers, mine, champs, nation, codes: [...NATIONS.values()].map((n) => [n.code, n.name] as [string, string]).sort((a, b) => a[1].localeCompare(b[1])) };
}
/** Si hay parón ahora mismo o justo antes de tu próximo partido. */
function breakInfo(db: Db, day: number, season: number, next: number | null, me: number) {
  const b = BREAKS.find(([a, z]) => day <= z && (day >= a - 6) && (next === null || next > a));
  if (!b) return null;
  const nats = db.rows<{ h: string; a: string }>('SELECT h, a FROM nfix WHERE season = ? AND day BETWEEN ? AND ?', [season, b[0], b[1]]).flatMap((r) => [r.h, r.a]);
  if (!nats.length) return null;
  const who = [...callUps(db, season, [...new Set(nats)]).values()].flat().filter((p) => p.club_id === me).map((p) => ({ id: p.id, short: p.short, nat: nationName(p.nationality) }));
  return { from: dayLabel(season, b[0]), to: dayLabel(season, b[1]), on: day >= b[0], who };
}
