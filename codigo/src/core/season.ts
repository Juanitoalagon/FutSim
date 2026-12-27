/** Avance de la temporada: partidos de cada día, Copa, play-off, fin de temporada. */
import { ATTR_KEYS, type AttrKey, type Foot, type Pos, ratingAt } from './attributes';
import { type Kit } from './clubs';
import { type MPlayerIn, type MTeamIn, type MatchResult, setCalibration, simulateMatch } from './engine';
import { EURO_IDS, buildEurope, euroProgress, isEuro, legInfo, euroDef } from './europe';
import { weatherOf } from './weather';
import { buildCups, CUP_PRIZE, EURO_SUPER, SUPER, cupsProgress, isFCup, isSuper, pay } from './cups';
import { BELOW, G1, G2, balance, isThird } from './lower';
import { shirtsAuto, tidyShirts } from './shirts';
import { buildNations, compactNations, nationsDay, nextNations } from './nations';
import { type MatchJob, drive } from './simjob';
import { boardObjective } from './objective';
import { marketValue, marketWage, genPlayer } from './generate';
import { Rng, mixSeed } from './rng';
import { type Db, bumpRevision, getSetting, setSetting, transaction } from './schema';
import { tiltFor } from './realform';
import { aiLearns, parseBook, styleMatch } from './styles';
import { FORMATIONS, type Slot, type SquadPlayer, type Tactic, aiTactic, pickBench, pickLineup, pickTakers, sortBench, emptySlots, slotPos } from './tactics';
import type { BaseXI } from './realxi';
import { afterMatchPlayer, applyNextClubs, focusBonus, rest, seasonAcademy, seasonAwards, weekly, yearTrainReset } from './career';
import { matchIncome, monthly, seasonMoney } from './finance';
import { gamePlan } from './plan';
import { CUP_DAYS, PLAYOFF_DAYS, SEASON_END_DAY, assignShirts, fillShirts, attrsOf, buildFixtures, cupRoundName, dayLabel, insertPlayer, leagueDays, regularRounds, wageBudgetFor, type ClubRow, START_YEAR } from './world';
import { compName, getWorld } from './worldcfg';
import { coachOf, coachStyle } from './coach';
import { cupoOf } from './names';
import { PRE_DAY, aiMarketDay, checkWatch, markSurplus, weekPreSign, winterRenewals } from './market';
import { addNews } from './news';
import { nationCode } from './importer';

export interface Universe {
  id: string;
  name: string;
  seed: number;
  season: number;
  day: number;
  user_club_id: number | null;
  real_data: string | null;
}
export function getUniverse(db: Db): Universe | null {
  return db.rows<Universe>('SELECT * FROM universe LIMIT 1')[0] ?? null;
}

export interface PlayerRow extends Record<string, unknown> {
  id: number;
  name: string;
  short: string;
  birth_year: number;
  nationality: string;
  height: number;
  foot: string;
  weak_foot: number;
  skill_moves: number;
  positions: string;
  ovr: number;
  pot: number;
  value: number;
  wage: number;
  contract_end: number;
  club_id: number | null;
  shirt: number | null;
  condition: number;
  morale: number;
  form: number;
  injury_days: number;
  ban: number;
  yellows: number;
  face: number;
  origin: string;
}
export const posList = (s: string) => s.split(',').filter(Boolean) as Pos[];

export function stylesOf(r: PlayerRow): string[] {
  const raw = (r as unknown as { styles?: string | null }).styles;
  if (!raw) return [];
  try { return JSON.parse(raw) as string[]; } catch { return []; }
}
export function toSquad(r: PlayerRow): SquadPlayer {
  return { id: r.id, short: r.short, positions: posList(r.positions), attrs: attrsOf(r), foot: r.foot as Foot, weak_foot: r.weak_foot, ovr: r.ovr, condition: r.condition, available: r.injury_days <= 0 && r.ban <= 0, nationality: r.nationality, height: r.height, styles: stylesOf(r) };
}
export function toMatchPlayer(r: PlayerRow, bonus: Partial<Record<AttrKey, number>> | null = null): MPlayerIn {
  const attrs = attrsOf(r);
  if (bonus) for (const k in bonus) attrs[k as AttrKey] = Math.min(99, attrs[k as AttrKey] + bonus[k as AttrKey]!);
  return { id: r.id, name: r.name, short: r.short, shirt: r.shirt ?? 0, positions: posList(r.positions), attrs, load: Number((r as Record<string, unknown>).load ?? 0), foot: r.foot as Foot, weak_foot: r.weak_foot, skill: r.skill_moves, height: r.height, condition: r.condition, ovr: r.ovr, grow: Math.max(0, r.pot - r.ovr), face: r.face, styles: stylesOf(r), nat: r.nationality, morale: r.morale, form: r.form };
}
export function clubPlayers(db: Db, clubId: number): PlayerRow[] {
  return db.rows<PlayerRow>('SELECT * FROM player WHERE club_id = ? AND retired = 0 AND loan_ext IS NULL', [clubId]);
}
export function getClub(db: Db, id: number): ClubRow {
  return db.rows<ClubRow>('SELECT * FROM club WHERE id = ?', [id])[0]!;
}
export function kitsOf(c: ClubRow): { home: Kit; away: Kit; style: Record<string, number | string> | null } {
  return JSON.parse(c.kits);
}

/** Límite de extracomunitarios: solo existe en las competiciones de tu país y para sus clubes (en Europa, no). */
export function extRule(db: Db, club: { comp_id: number }, comp?: number): { max: number; isExt: (p: SquadPlayer) => boolean } {
  const w = getWorld(db);
  if (!w.extLimit || !(club.comp_id <= 7) || (comp !== undefined && comp > 8)) return { max: 99, isExt: () => false };
  return { max: w.extLimit, isExt: (p) => cupoOf(p.nationality) === 'EXT' };
}

/** El once habitual del club (el real, del archivo), si aún le quedan bastantes de esos jugadores. */
export function habitual(club: ClubRow, rows: PlayerRow[]): { formation: string; slots: Slot[] } | null {
  const raw = (club as unknown as { xi?: string | null }).xi;
  if (!raw) return null;
  const x = JSON.parse(raw) as BaseXI;
  const by = new Map(rows.map((r) => [String((r as Record<string, unknown>).ext_id ?? ''), r.id]));
  const slots = x.s.map((q) => ({ row: q.r, col: q.c, role: q.k, pid: by.get(q.e) ?? null }));
  return slots.filter((q) => q.pid !== null).length >= 6 ? { formation: x.f, slots } : null;
}
/** Preferencia por el titular habitual: en su sitio mucha; en otro puesto del once, algo. */
export function habitPrefer(h: { slots: Slot[] } | null, slots: Slot[]): ((pid: number, i: number) => number) | undefined {
  if (!h) return undefined;
  const at = new Map(h.slots.filter((q) => q.pid !== null).map((q) => [q.pid!, q]));
  return (pid, i) => { const q = at.get(pid); return !q ? 0 : q.row === slots[i]!.row && q.col === slots[i]!.col ? 5 : 1.5; };
}

/**
 * Nadie sale sin portero ni con menos de once: si las bajas dejan a un club así, suben chavales del filial.
 * Devuelve los nombres (para avisarte si es el tuyo).
 */
export function ensureEleven(db: Db, clubId: number): string[] {
  const rows = clubPlayers(db, clubId), ok = rows.filter((r) => r.injury_days <= 0 && r.ban <= 0);
  const gks = ok.filter((r) => r.positions.startsWith('GK')).length;
  const need: Pos[] = gks ? [] : ['GK'];
  const line = ['CB', 'CM', 'RB', 'ST', 'LB', 'CDM', 'RW', 'LW', 'CM', 'CB'] as Pos[];
  while (ok.length + need.length < 13) need.push(line[need.length % line.length]!);
  if (!need.length) return [];
  const c = getClub(db, clubId), u = getUniverse(db)!;
  const rng = new Rng(mixSeed(u.seed, u.season * 400 + u.day + clubId * 7));
  const nat = (c as unknown as { country?: string | null }).country;
  return need.map((pos) => {
    const g = genPlayer(rng, pos, Math.max(46, c.level - 15 + rng.next() * 4), rng.int(17, 19), u.season, new Set(), nat ? nationCode(nat) : 'ES');
    insertPlayer(db, g, clubId, u.season, c.level, null, 1);
    return g.name;
  });
}

/** Táctica de un club lista para jugar: la guardada, con las bajas cubiertas. */
export function readyTactic(db: Db, clubId: number, _opponentLevel?: number, isUser = false, comp?: number): { tactic: Tactic; squad: PlayerRow[]; changes: string[] } {
  const c = getClub(db, clubId);
  const rows = clubPlayers(db, clubId);
  const squad = rows.map(toSquad);
  const { max: MAXE, isExt } = extRule(db, c, comp);
  const changes: string[] = [];
  const usual = habitual(c, rows);
  let tac: Tactic | null = c.tactic ? (JSON.parse(c.tactic) as Tactic) : null;
  // estilo: el del entrenador del club (o el de la casa en partidas antiguas)
  const style = (coachStyle(coachOf(db, clubId)) ?? kitsOf(c).style) as Record<string, number> | null;
  if (!tac || !isUser) {
    const base = aiTactic(squad, usual ? { ...(style ?? {}), formation: usual.formation in FORMATIONS ? usual.formation : style?.formation as unknown as string } : style ?? undefined, 0.5, MAXE, isExt);
    const from = tac && !isUser ? tac.slots : usual?.slots ?? null;
    if (from) {
      base.formation = tac && !isUser ? tac.formation : usual!.formation;
      if (tac && !isUser) base.instr = tac.instr;
      const empty = from.map((s) => ({ ...s, pid: null }));
      base.slots = pickLineup(empty, squad, false, MAXE, isExt, habitPrefer(usual, empty));
      base.bench = pickBench(base.slots, squad);
      fixTakers(base, squad);
    }
    tac = base;
    return { tactic: tac, squad: rows, changes };
  }
  // usuario: respetar su once y cubrir bajas
  const byId = new Map(squad.map((p) => [p.id, p]));
  const slots = tac.slots.map((s) => {
    const p = s.pid !== null ? byId.get(s.pid) : undefined;
    if (s.pid !== null && (!p || !p.available)) {
      const r = rows.find((x) => x.id === s.pid);
      if (r) changes.push(`${r.short} no está disponible (${r.injury_days > 0 ? 'lesión' : r.ban > 0 ? 'sanción' : 'ya no está'})`);
      return { ...s, pid: null };
    }
    return s;
  });
  // máximo de extracomunitarios convocados: si hay más, salen los peores
  const extIn = slots.filter((s) => s.pid !== null && isExt(byId.get(s.pid)!));
  if (extIn.length > MAXE) {
    const worst = extIn.sort((a, b) => byId.get(a.pid!)!.ovr - byId.get(b.pid!)!.ovr).slice(0, extIn.length - MAXE);
    for (const w of worst) {
      changes.push(`${byId.get(w.pid!)!.short} no puede jugar: solo ${MAXE} extracomunitarios`);
      w.pid = null;
    }
  }
  const filled = pickLineup(slots, squad, true, MAXE, isExt, habitPrefer(usual, slots));
  filled.forEach((s, i) => {
    if (slots[i]!.pid === null && s.pid !== null && tac!.slots[i]!.pid !== null) changes.push(`entra ${byId.get(s.pid)?.short} en su lugar`);
  });
  const used = new Set(filled.map((s) => s.pid));
  let bench = tac.bench.filter((id) => byId.get(id)?.available && !used.has(id));
  if (bench.length < 7) {
    const extra = pickBench(filled, squad, 9).filter((id) => !bench.includes(id));
    bench = [...bench, ...extra].slice(0, 9);
  }
  bench = sortBench(bench, (id) => byId.get(id));
  const takers = pickTakers(filled.map((x) => byId.get(x.pid!)).filter((p): p is SquadPlayer => !!p && p.positions[0] !== 'GK'), tac.takers);
  return { tactic: { ...tac, slots: filled, bench, takers }, squad: rows, changes };
}

/** Lanzadores y capitán, siempre entre los que juegan. */
function fixTakers(t: Tactic, squad: SquadPlayer[]) {
  const on = t.slots.map((s) => squad.find((p) => p.id === s.pid)).filter((p): p is SquadPlayer => !!p && p.positions[0] !== 'GK');
  t.takers = pickTakers(on);
  if (!t.slots.some((s) => s.pid === t.captain)) t.captain = [...on].sort((a, b) => b.ovr - a.ovr)[0]?.id ?? null;
}

function kitDistance(a: string, b: string): number {
  const p = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const x = p(a), y = p(b);
  return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!);
}
function avgHex(a: string, b: string): string {
  return '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
}
export function chooseKits(home: ClubRow, away: ClubRow): [Kit, Kit] {
  const h = kitsOf(home).home;
  const ak = kitsOf(away);
  // lo parecidas que se ven de lejos dos camisetas (el color principal manda; las rayas mezclan los dos)
  const mix = (k: Kit): string => (k.pattern === 'solid' || k.pattern === 'sash' ? k.shirt : avgHex(k.shirt, k.shirt2));
  const cols = (k: Kit) => (k.pattern === 'solid' ? [k.shirt] : [k.shirt, k.shirt2]);
  // también choca si el color de una es una de las rayas de la otra (rayas blancas contra blanco)
  const d = (k: Kit) => Math.min(kitDistance(mix(h), mix(k)), kitDistance(h.shirt, k.shirt) + 40, ...cols(h).flatMap((x) => cols(k).map((y) => kitDistance(x, y) + 70)));
  if (d(ak.home) >= 130) return [h, ak.home];
  if (d(ak.away) >= 130) return [h, ak.away];
  const third: Kit[] = [
    { ...ak.home, shirt: '#f4f4f4', shirt2: ak.home.shirt, shorts: '#f4f4f4', socks: '#f4f4f4', pattern: 'solid' },
    { ...ak.home, shirt: '#1b1e27', shirt2: ak.home.shirt === '#1b1e27' ? '#f4f4f4' : ak.home.shirt, shorts: '#1b1e27', socks: '#1b1e27', pattern: 'solid' },
    { ...ak.home, shirt: '#f0d83a', shirt2: '#1b1e27', shorts: '#1b1e27', socks: '#f0d83a', pattern: 'solid' },
  ];
  return [h, [ak.home, ak.away, ...third].sort((a, b) => d(b) - d(a))[0]!];
}

export interface FixtureRow {
  id: number;
  season: number;
  comp_id: number;
  round: number;
  day: number;
  home_id: number;
  away_id: number;
  hg: number | null;
  ag: number | null;
  hp: number | null;
  ap: number | null;
  played: number;
  seed: number;
  stats: string | null;
  label: string | null;
}

export function isKnockout(f: FixtureRow) {
  if (isEuro(f.comp_id)) return !!f.label && !f.label.endsWith('ida');
  if (f.comp_id === 13) return !f.label?.startsWith('Grupo');
  return f.comp_id === 3 || isSuper(f.comp_id) || isFCup(f.comp_id) || ((f.comp_id === 2 || isThird(f.comp_id)) && !!f.label && f.label.startsWith('Play-off'));
}

/** Un partido listo para jugar. No toca la base de datos: se puede mandar a otro hilo. */
/** Las finales se juegan en campo neutral. */
export const isNeutral = (f: FixtureRow) => (f.comp_id === 3 && f.round === 6) || (isEuro(f.comp_id) && f.label === 'Final') || isSuper(f.comp_id);
export type { MatchJob } from './simjob';
export { drive, runJob } from './simjob';

export function teamsFor(db: Db, f: FixtureRow): { home: MTeamIn; away: MTeamIn; changes: string[] } {
  const u = getUniverse(db)!;
  for (const id of [f.home_id, f.away_id]) {
    const kids = ensureEleven(db, id);
    if (kids.length && id === u.user_club_id) addNews(db, 'cantera', `Emergencia: suben ${kids.length === 1 ? 'un juvenil' : `${kids.length} juveniles`}`, `Con tantas bajas no había equipo. Entran en la convocatoria ${kids.join(', ')}.`);
    fillShirts(db, id);
  }
  const hc = getClub(db, f.home_id), ac = getClub(db, f.away_id);
  const [hk, ak] = chooseKits(hc, ac);
  const mine = (id: number) => id === u.user_club_id && getSetting(db, 'delegate') !== 'all';
  const hr = readyTactic(db, hc.id, ac.level, mine(hc.id), f.comp_id);
  const ar = readyTactic(db, ac.id, hc.level, mine(ac.id), f.comp_id);
  // cada entrenador ajusta su plan a quien tiene enfrente (mejor cuanto más sabe)
  // en tus partidos los dos se piensan también el dibujo; en los demás, de vez en cuando (y así no se eterniza la jornada)
  const big = hc.id === u.user_club_id || ac.id === u.user_club_id;
  const clima = weatherOf(db, f);
  const plans = [hc.id, ac.id].map((id, k) => {
    if (mine(id)) return null;
    const c = k ? ac : hc, me = k ? ar : hr, it = k ? hr : ar, usual = habitual(c, me.squad), { max, isExt } = extRule(db, c, f.comp_id), own = id === u.user_club_id;
    const p = gamePlan(me.tactic, me.squad.map(toSquad), it.tactic, it.squad.map(toSquad), {
      coach: coachOf(db, id)?.tactics ?? 60, home: k === 0 && !isNeutral(f), levels: k ? [ac.level, hc.level] : [hc.level, ac.level], seed: f.seed + k, own: own ? 0.5 : 0.9,
      clima, keepLineup: !big && (f.seed >>> (k + 3)) % 3 !== 0, stay: own ? 0.15 : 0.75, maxExt: max, isExt, prefer: (slots) => habitPrefer(usual, slots as never),
    });
    if (own && p.tactic.formation !== me.tactic.formation) me.changes.push(`${coachOf(db, id)?.name ?? 'Tu entrenador'} pone un ${p.tactic.formation}: ${p.notes[0]!.why.replace(/^./, (x) => x.toLowerCase()).replace(/\.$/, '')}`);
    return p.tactic;
  });
  if (plans[0]) hr.tactic = plans[0];
  if (plans[1]) ar.tactic = plans[1];
  const sel = (r: ReturnType<typeof readyTactic>) => {
    const ids = new Set([...r.tactic.slots.map((s) => s.pid), ...r.tactic.bench]);
    return r.squad.filter((p) => ids.has(p.id)).map((p) => toMatchPlayer(p, p.club_id === u.user_club_id ? focusBonus(db) : null));
  };
  // la primera temporada, los equipos reales atacan y defienden como lo están haciendo de verdad (al tuyo, la mitad: mandas tú)
  const tilt = (c: ClubRow): [number, number] | undefined => { const t = u.real_data && !(c as unknown as { custom?: number }).custom ? tiltFor(c.name, u.season - START_YEAR) : undefined; return t && c.id === u.user_club_id ? [t[0] / 2, t[1] / 2] : t; };
  return {
    home: { clima, tilt: tilt(hc), clubId: hc.id, name: hc.name, short: hc.short, kit: hk, tactic: hr.tactic, squad: sel(hr), coach: coachOf(db, hc.id)?.tactics, ai: hc.id !== u.user_club_id || getSetting(db, 'delegate') === 'all' },
    away: { tilt: tilt(ac), clubId: ac.id, name: ac.name, short: ac.short, kit: ak, tactic: ar.tactic, squad: sel(ar), coach: coachOf(db, ac.id)?.tactics, ai: ac.id !== u.user_club_id || getSetting(db, 'delegate') === 'all' },
    changes: hc.id === u.user_club_id ? hr.changes : ac.id === u.user_club_id ? ar.changes : [],
  };
}

/* ---------------- guardar resultados ---------------- */
const STAT_COLS = ['started', 'minutes', 'pos', 'goals', 'assists', 'shots', 'sot', 'xg', 'passes', 'passes_ok', 'key_passes', 'crosses', 'dribbles', 'dribbles_ok', 'tackles', 'tackles_ok', 'interceptions', 'clearances', 'fouls', 'fouled', 'yellow', 'red', 'saves', 'conceded', 'offsides', 'rating'] as const;

export function saveResult(db: Db, f: FixtureRow, r: MatchResult, full: boolean) {
  const u = getUniverse(db)!;
  const goals = r.events.filter((e) => e.kind === 'goal' || (e.kind === 'penalty' && false)).map((e) => ({ m: e.min, t: e.team, p: e.pid, a: e.pid2 ?? null }));
  const pens = r.events.filter((e) => e.kind === 'pen_miss').map((e) => ({ m: e.min, t: e.team, p: e.pid }));
  const cards = r.events.filter((e) => e.kind === 'red' || e.kind === 'yellow').map((e) => ({ m: e.min, t: e.team, p: e.pid, k: e.kind }));
  const stats = { st: r.stats, goals, pens, cards, motm: r.motm, xg: r.xgFlow, ev: full ? r.events.filter((e) => e.kind !== 'foul' || true).map((e) => ({ t: Math.round(e.t), m: e.min, k: e.kind, tm: e.team, x: e.text, p: e.pid ?? null })) : null };
  db.exec('UPDATE fixture SET hg = ?, ag = ?, hp = ?, ap = ?, played = 1, stats = ? WHERE id = ?', [r.hg, r.ag, r.hp, r.ap, JSON.stringify(stats), f.id]);
  const ins = db.prepare(`INSERT OR REPLACE INTO pmatch (fixture_id, player_id, club_id, season, comp_id, ${STAT_COLS.join(',')}, heat) VALUES (?,?,?,?,?,${STAT_COLS.map(() => '?').join(',')},?)`);
  const rng = new Rng(mixSeed(f.seed, 77));
  for (const p of r.players) {
    const st = p.st;
    if (st.minutes <= 0 && !st.started) continue;
    const club = p.team === 0 ? f.home_id : f.away_id;
    const heatMax = Math.max(1, ...st.heat);
    const heat = full || club === u.user_club_id ? st.heat.map((v) => Math.min(9, Math.round((v / heatMax) * 9))).join('') : null;
    ins.run([f.id, p.id, club, f.season, f.comp_id, ...STAT_COLS.map((k) => (k === 'xg' ? Math.round(st.xg * 100) / 100 : (st as unknown as Record<string, number | string>)[k])), heat]);
    // estado del jugador tras el partido
    const row = db.rows<PlayerRow & { stamina: number }>('SELECT * FROM player WHERE id = ?', [p.id])[0];
    if (!row) continue;
    const drop = (st.minutes / 90) * (30 - row.stamina * 0.14);
    const tired = (st.minutes / 90) * (17 - row.stamina * 0.06);
    let ban = 0, cycle = false;
    // como en la vida real: las amarillas de liga se acumulan y a la quinta, un partido fuera (las de copa no cuentan)
    const league = f.comp_id === 1 || f.comp_id === 2 || isThird(f.comp_id) || (f.comp_id >= 100 && f.comp_id < 300);
    let yellows = row.yellows + (!league || (st.red && st.yellow >= 2) ? 0 : st.yellow);
    if (st.red) ban = st.yellow >= 2 ? 1 : rng.int(1, 3);
    else if (yellows >= 5) {
      ban = 1;
      yellows = 0;
      cycle = true;
    }
    const injury = st.injured ? rng.pick([3, 5, 7, 10, 14, 14, 21, 28, 35, 45, 60]) : 0;
    const form = row.form * 0.7 + (st.rating - 6.75) * 0.3;
    const morale = Math.max(0, Math.min(100, row.morale + (st.rating - 6.7) * 2 + (r.hg === r.ag ? 0 : (p.team === 0) === r.hg > r.ag ? 2 : -2)));
    db.exec('UPDATE player SET condition = MAX(30, condition - ?), load = MIN(100, load + ?), yellows = ?, ban = MAX(ban, ?), injury_days = MAX(injury_days, ?), injury = CASE WHEN ? > 0 THEN ? ELSE injury END, form = ?, morale = ? WHERE id = ?', [drop, tired, yellows, ban, injury, injury, injury > 0 ? injuryName(rng, injury) : null, form, morale, p.id]);
    // jugar (y cómo se juega) hace crecer, o no, al jugador
    afterMatchPlayer(db, u, row, club, st.minutes, st.rating, f.day);
    if (injury > 0 && club === u.user_club_id) {
      const name = db.rows<{ short: string }>('SELECT short FROM player WHERE id = ?', [p.id])[0]?.short;
      addNews(db, 'lesion', `${name} se ha lesionado`, `Estará de baja unos ${injury} días.`);
    }
    if (ban > 0 && club === u.user_club_id) {
      const name = db.rows<{ short: string }>('SELECT short FROM player WHERE id = ?', [p.id])[0]?.short;
      addNews(db, 'sancion', `${name}, sancionado`, `${cycle ? 'Quinta amarilla en liga. ' : ''}Se perderá ${ban === 1 ? 'el próximo partido' : `los próximos ${ban} partidos`}.`);
    } else if (yellows === 4 && row.yellows < 4 && club === u.user_club_id) addNews(db, 'sancion', `${row.short}, apercibido`, 'Lleva cuatro amarillas en liga: con otra se pierde un partido.');
    // los estilos se aprenden haciendo las cosas bien en el campo
    if (club === u.user_club_id && st.minutes >= 20) styleMatch(db, { id: row.id, short: row.short, ovr: row.ovr, styles: stylesOf(row), book: parseBook((row as Record<string, unknown>).sprog) }, attrsOf(row), posList(row.positions)[0]!, st, u.season);
  }
  ins.finalize();
  if (u.user_club_id === f.home_id && !isNeutral(f)) matchIncome(db, f);
  // los tuyos que esperaban jugar y no han jugado se resienten un poco
  if (u.user_club_id === f.home_id || u.user_club_id === f.away_id) {
    const played = new Set(r.players.map((p) => p.id));
    const top = db.rows<{ id: number }>('SELECT id FROM player WHERE club_id = ? AND retired = 0 AND injury_days = 0 AND ban = 0 AND loan_ext IS NULL ORDER BY ovr DESC LIMIT 16', [u.user_club_id]);
    for (const p of top) if (!played.has(p.id)) db.exec('UPDATE player SET morale = MAX(20, morale - 1.5) WHERE id = ?', [p.id]);
  }
}

function injuryName(rng: Rng, days: number): string {
  if (days <= 7) return rng.pick(['Golpe en el tobillo', 'Sobrecarga muscular', 'Contusión en la rodilla']);
  if (days <= 21) return rng.pick(['Esguince de tobillo', 'Rotura fibrilar en el isquiotibial', 'Distensión en el aductor']);
  return rng.pick(['Lesión en el gemelo', 'Esguince de rodilla', 'Rotura muscular en el cuádriceps']);
}

/* ---------------- avanzar ---------------- */
export function nextEventDay(db: Db, u: Universe): number | null {
  const r = db.rows<{ d: number | null }>('SELECT MIN(day) AS d FROM fixture WHERE season = ? AND played = 0 AND day >= ?', [u.season, u.day]);
  return r[0]?.d ?? null;
}

export function userFixtureOn(db: Db, u: Universe, day: number): FixtureRow | null {
  if (!u.user_club_id) return null;
  return db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND day = ? AND played = 0 AND (home_id = ? OR away_id = ?)', [u.season, day, u.user_club_id, u.user_club_id])[0] ?? null;
}

export interface DayReport {
  day: number;
  date: string;
  played: number;
  userResult?: { fixtureId: number; text: string };
  seasonEnded?: boolean;
}

/** Partidos que no se juegan con el motor: ligas extranjeras, los europeos en los que no estás y la tercera categoría si no juegas en ese grupo. */
const isQuick = (f: FixtureRow, user: number | null, myComp: number) => f.comp_id >= 100 || ((isEuro(f.comp_id) || f.comp_id === EURO_SUPER || f.comp_id === 13 || f.comp_id === 14) && f.home_id !== user && f.away_id !== user) || (isThird(f.comp_id) && f.comp_id !== myComp);

/** Juega todos los partidos pendientes de un día (salvo el del usuario si se le pide parar). */
export function* playDayG(db: Db, day: number, skipUser: boolean): Generator<MatchJob[], DayReport, MatchResult[]> {
  const u = getUniverse(db)!;
  const mode = getWorld(db).mode;
  const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND day = ? AND played = 0', [u.season, day]);
  let userResult: DayReport['userResult'];
  const myComp = u.user_club_id ? getClub(db, u.user_club_id).comp_id : 0;
  const quick = fx.filter((f) => isQuick(f, u.user_club_id, myComp));
  if (quick.length) {
    transaction(db, () => {
      const lv = new Map(db.rows<{ id: number; level: number }>('SELECT id, level FROM club').map((c) => [c.id, c.level]));
      for (const f of quick) {
        quickPlay(db, f, lv);
      }
    });
  }
  const list = fx.filter((f) => !isQuick(f, u.user_club_id, myComp) && !(skipUser && (f.home_id === u.user_club_id || f.away_id === u.user_club_id)));
  if (list.length) {
    const jobs = list.map((f) => {
      const { home, away } = teamsFor(db, f);
      // en los partidos simulados los cambios los hace el banquillo (también en el tuyo)
      return { home: { ...home, ai: true }, away: { ...away, ai: true }, seed: f.seed, knockout: isKnockout(f), agg: legInfo(db, f)?.agg, neutral: isNeutral(f), mode };
    });
    const res = yield jobs;
    transaction(db, () => {
      list.forEach((f, i) => {
        const r = res[i]!, { home, away } = jobs[i]!;
        const isUser = f.home_id === u.user_club_id || f.away_id === u.user_club_id;
        saveResult(db, f, r, isUser);
        if (isUser) {
          userResult = { fixtureId: f.id, text: `${home.short} ${r.hg}-${r.ag} ${away.short}` };
          resultNews(db, f, r, home.name, away.name);
        }
      });
    });
  }
  return { day, date: dayLabel(u.season, day), played: list.length, userResult };
}
export const playDay = (db: Db, day: number, skipUser: boolean): DayReport => drive(playDayG(db, day, skipUser));

/** Juega un partido en modo rápido (solo el marcador; con penaltis si hace falta un ganador). */
export function quickPlay(db: Db, f: FixtureRow, lv: Map<number, number>) {
  const [hg, ag] = quickScore(lv.get(f.home_id) ?? 65, lv.get(f.away_id) ?? 65, f.seed);
  let hp: number | null = null, ap: number | null = null;
  if (isKnockout(f)) {
    const [x, y] = legInfo(db, f)?.agg ?? [0, 0];
    if (hg + x === ag + y) [hp, ap] = new Rng(f.seed ^ 0x33).chance(0.5) ? [4, 3] : [3, 4];
  }
  db.exec('UPDATE fixture SET hg = ?, ag = ?, hp = ?, ap = ?, played = 1 WHERE id = ?', [hg, ag, hp, ap, f.id]);
}

/** Resultado rápido para las ligas extranjeras (no se juegan con el motor): goles de Poisson según el nivel. */
export function quickScore(lh: number, la: number, seed: number): [number, number] {
  const rng = new Rng(seed);
  const d = (lh - la) * 0.075;
  const lamH = 1.42 * Math.exp(d * 0.9 + 0.05), lamA = 1.12 * Math.exp(-d * 0.9);
  const pois = (l: number) => {
    const L = Math.exp(-l);
    let k = 0, p = 1;
    do {
      k++;
      p *= rng.next();
    } while (p > L && k < 12);
    return k - 1;
  };
  return [pois(lamH), pois(lamA)];
}

export function resultNews(db: Db, f: FixtureRow, r: MatchResult, hn: string, an: string) {
  const u = getUniverse(db)!;
  const home = f.home_id === u.user_club_id;
  const gf = home ? r.hg : r.ag, ga = home ? r.ag : r.hg;
  const res = gf > ga ? 'Victoria' : gf < ga ? 'Derrota' : 'Empate';
  const pens = r.hp !== null ? ` (${r.hp}-${r.ap} pen.)` : '';
  addNews(db, 'resultado', `${res}: ${hn} ${r.hg}-${r.ag} ${an}${pens}`, `xG ${dec1(r.stats[0].xg)} - ${dec1(r.stats[1].xg)} · posesión ${r.stats[0].poss}-${r.stats[1].poss} %`, f.id);
}

/** Cosas de cada día: recuperación, lesiones, sanciones, mercado de la IA. */
export function dailyUpdate(db: Db, fromDay: number, toDay: number) {
  const days = Math.max(0, toDay - fromDay);
  if (!days) return;
  const me0 = getUniverse(db)!.user_club_id;
  rest(db, days, me0);
  db.exec('UPDATE player SET injury_days = MAX(0, injury_days - ?) WHERE injury_days > 0', [days]);
  // la moral vuelve poco a poco a lo normal; con un entrenador que motiva, lo normal es más alto
  db.exec('UPDATE player SET morale = morale + (48 + 0.2 * COALESCE((SELECT motivation FROM coach WHERE coach.club_id = player.club_id LIMIT 1), 60) - morale) * ? WHERE club_id IN (SELECT id FROM club WHERE comp_id IN (1, 2, 4, 6))', [1 - Math.pow(0.97, days)]);
  const u = getUniverse(db)!;
  monthly(db, u, fromDay, toDay);
  for (let d = fromDay + 1; d <= toDay; d++) {
    const rng = new Rng(mixSeed(u.seed, u.season * 1000 + d));
    db.exec('UPDATE universe SET day = ?', [d]);
    nationsDay(db, u.season, d, u.seed);
    aiMarketDay(db, u.season, d, rng);
    // enero: renovaciones, descartes y gente que acaba contrato
    if (d === 150) { winterRenewals(db, rng, u.user_club_id); markSurplus(db, rng, u.user_club_id); }
    if (d % 7 === 0) {
      if (d >= PRE_DAY + 7 && d < SEASON_END_DAY - 10) weekPreSign(db, rng, u.user_club_id);
      weekly(db, u, d);
      checkWatch(db);
    }
    // el cierre del mercado, con tiempo para reaccionar
    if (u.user_club_id && (d === 24 || d === 177)) addNews(db, 'mercado', 'Queda una semana de mercado', `Cierra el ${dayLabel(u.season, d + 7)}. Si te falta alguien, es el momento.`);
  }
  // aviso de contratos que acaban (en enero y en abril)
  for (const warn of [155, 245]) {
    if (fromDay < warn && toDay >= warn && u.user_club_id) {
      const ending = db.rows<{ short: string; ovr: number }>('SELECT short, ovr FROM player WHERE club_id = ? AND retired = 0 AND next_club IS NULL AND contract_end <= ? ORDER BY ovr DESC', [u.user_club_id, u.season]);
      if (ending.length) addNews(db, 'contratos', `${ending.length} contrato${ending.length > 1 ? 's acaban' : ' acaba'} en junio`, `${ending.map((p) => `${p.short} (${p.ovr})`).join(', ')}. Si no renuevan desde su ficha, se irán gratis: desde enero pueden firmar con otro club.`);
    }
  }
}

/** Tras jugar un día con partidos: sanciones cumplidas, Copa, play-off y fin de temporada. */
export function afterMatchDay(db: Db, day: number) {
  const u = getUniverse(db)!;
  // quien estaba sancionado y su equipo ha jugado hoy, cumple
  const clubsToday = db.rows<{ id: number }>('SELECT home_id AS id FROM fixture WHERE season = ? AND day = ? UNION SELECT away_id FROM fixture WHERE season = ? AND day = ?', [u.season, day, u.season, day]).map((r) => r.id);
  if (clubsToday.length) db.exec(`UPDATE player SET ban = MAX(0, ban - 1) WHERE ban > 0 AND club_id IN (${clubsToday.join(',')}) AND id NOT IN (SELECT player_id FROM pmatch p JOIN fixture f ON f.id = p.fixture_id WHERE f.season = ? AND f.day = ?)`, [u.season, day]);
  cupProgress(db, u);
  playoffProgress(db, u, 2);
  playoffProgress(db, u, G1);
  playoffProgress(db, u, G2);
  euroProgress(db, u);
  cupsProgress(db, u);
}

function cupProgress(db: Db, u: Universe) {
  const first = Number(getSetting(db, `cup_first_${u.season}`) ?? '1') || 1;
  const w = getWorld(db);
  for (let r = first; r <= 5; r++) {
    const fx = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = 3 AND round = ?', [u.season, r]);
    if (!fx.length || fx.some((f) => !f.played)) return;
    if (db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = 3 AND round = ?', [u.season, r + 1]).length) continue;
    const winners = fx.map((f) => winnerOf(f));
    let pool = winners;
    if (r === first) pool = [...winners, ...(JSON.parse(getSetting(db, `cup_bye_${u.season}`) ?? '[]') as number[])];
    const rng = new Rng(mixSeed(u.seed, u.season * 10 + r));
    rng.shuffle(pool);
    const lv = new Map(db.rows<{ id: number; level: number; comp_id: number }>('SELECT id, level, comp_id FROM club').map((c) => [c.id, c]));
    for (let i = 0; i + 1 < pool.length; i += 2) {
      let [h, a] = [pool[i]!, pool[i + 1]!];
      const ch = lv.get(h)!, ca = lv.get(a)!;
      // en Copa juega en casa el de categoría inferior
      if (r + 1 < 6 && (ca.comp_id > ch.comp_id || (ca.comp_id === ch.comp_id && ca.level < ch.level))) [h, a] = [a, h];
      db.exec('INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,?)', [u.season, 3, r + 1, CUP_DAYS[r]!, h, a, Math.floor(rng.next() * 2 ** 31), cupRoundName(r + 1, null)]);
    }
    // dinero por pasar de ronda
    const cash = pay(db, winners, CUP_PRIZE[r - 1]!, w.cupShort);
    const me = u.user_club_id;
    if (me && pool.includes(me)) {
      const next = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = 3 AND round = ? AND (home_id = ? OR away_id = ?)', [u.season, r + 1, me, me])[0];
      const riv = next ? getClub(db, next.home_id === me ? next.away_id : next.home_id) : null, name = cupRoundName(r + 1, null);
      addNews(db, 'copa', `${w.cup}: ${winners.includes(me) ? 'estás en' : 'entras en'} ${name === 'Final' ? 'la final' : name.toLowerCase()}`, `${riv ? `Te toca ${r + 1 === 6 ? `contra el ${riv.name}, en ${w.cupFinal}` : next!.home_id === me ? `en casa contra el ${riv.name}` : `en el campo del ${riv.name}`}, el ${dayLabel(u.season, next!.day)}.` : ''}${cash}`);
    } else if (me && fx.some((f) => f.home_id === me || f.away_id === me)) addNews(db, 'copa', `Eliminados de la ${w.cup}`, `Se acabó en ${cupRoundName(r, null).toLowerCase()}.`);
  }
  const fin = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = 3 AND round = 6 AND played = 1', [u.season])[0];
  if (fin && !getSetting(db, `cup_champ_${u.season}`)) {
    const wn = winnerOf(fin);
    setSetting(db, `cup_champ_${u.season}`, String(wn));
    const name = getClub(db, wn).name;
    const cash = pay(db, [wn], CUP_PRIZE[5]!, w.cupShort);
    addNews(db, 'titulo', `${name}, campeón de la ${w.cup}`, wn === u.user_club_id ? `¡Enhorabuena! Un título para la historia del club, y plaza en la Supercopa.${cash}` : `Final disputada en ${w.cupFinal}.`);
  }
}

export function winnerOf(f: FixtureRow): number {
  if (f.hg! > f.ag!) return f.home_id;
  if (f.ag! > f.hg!) return f.away_id;
  return (f.hp ?? 0) >= (f.ap ?? 0) ? f.home_id : f.away_id;
}

/** Filiales: solo pueden subir si su primer equipo está en Primera. */
const PARENT: [RegExp, string][] = [[/Real Madrid Castilla/, 'Real Madrid'], [/Bilbao Athletic/, 'Athletic'], [/Atlético Madrileño/, 'Atlético'], [/Deportivo Fabril/, 'Deportivo'], [/Villarreal B/, 'Villarreal'], [/Bar[cç]a Atl/, 'Barcelona'], [/Betis Deportivo/, 'Betis'], [/Sevilla Atl/, 'Sevilla'], [/Real Sociedad (B|II)/, 'Real Sociedad'], [/Celta (B|Fortuna)/, 'Celta']];
function canGoUp(db: Db, id: number, name: string): boolean {
  if (!isReserve(name)) return true;
  const p = PARENT.find(([re]) => re.test(name))?.[1];
  if (!p) return false;
  return db.rows('SELECT 1 FROM club WHERE id != ? AND comp_id = 1 AND name IN (?, ?)', [id, p, `Real ${p}`]).length > 0;
}
function playoffProgress(db: Db, u: Universe, comp: number) {
  const w = getWorld(db);
  if (comp === 2 ? !w.playoff : !w.third) return;
  const R = regularRounds(db, u.season, comp);
  if (!R) return;
  const left = db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM fixture WHERE season = ? AND comp_id = ? AND label IS NULL AND played = 0', [u.season, comp])[0]!.n;
  if (Number(left) > 0) return;
  const semis = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND round = ?', [u.season, comp, R + 1]);
  const rng = new Rng(mixSeed(u.seed, u.season * 31 + (comp === 2 ? 0 : comp)));
  if (!semis.length) {
    const t = standings(db, u.season, comp);
    // en Segunda suben dos y juegan del 3.º al 6.º; en la tercera categoría sube el primero y juegan del 2.º al 5.º
    const q = t.filter((r) => (comp === 2 ? !isReserve(r.name) : canGoUp(db, r.club_id, r.name)));
    const s = (i: number) => q[i - (comp === 2 ? 0 : 1)]!.club_id;
    const d = Math.max(PLAYOFF_DAYS[0]!, lastDay(db, u.season) + 4);
    db.exec("INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,'Play-off: semifinal')", [u.season, comp, R + 1, d, s(2), s(5), Math.floor(rng.next() * 2 ** 31)]);
    db.exec("INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,'Play-off: semifinal')", [u.season, comp, R + 1, d, s(3), s(4), Math.floor(rng.next() * 2 ** 31)]);
    if ([s(2), s(3), s(4), s(5)].includes(u.user_club_id ?? -1)) addNews(db, 'playoff', 'Jugarás el play-off de ascenso', 'Semifinal a partido único en casa del mejor clasificado.');
    return;
  }
  if (semis.some((f) => !f.played)) return;
  const fin = db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND round = ?', [u.season, comp, R + 2]);
  if (!fin.length) {
    const [a, b] = semis.map(winnerOf);
    db.exec("INSERT INTO fixture (season, comp_id, round, day, home_id, away_id, seed, label) VALUES (?,?,?,?,?,?,?,'Play-off: final')", [u.season, comp, R + 2, Math.max(PLAYOFF_DAYS[1]!, semis[0]!.day + 7), a!, b!, Math.floor(rng.next() * 2 ** 31)]);
  }
}
function lastDay(db: Db, season: number): number {
  return Number(db.rows<{ d: number | null }>('SELECT MAX(day) AS d FROM fixture WHERE season = ? AND label IS NULL AND comp_id IN (1, 2, 4, 6)', [season])[0]!.d ?? 0);
}

/* ---------------- clasificación ---------------- */
export interface StandRow {
  club_id: number;
  name: string;
  short: string;
  pj: number;
  pg: number;
  pe: number;
  pp: number;
  gf: number;
  gc: number;
  pts: number;
  form: string;
  xgf: number;
  xga: number;
}
export function standings(db: Db, season: number, comp: number): StandRow[] {
  const clubs = db.rows<{ id: number; name: string; short: string }>(
    'SELECT DISTINCT c.id, c.name, c.short FROM club c JOIN fixture f ON (f.home_id = c.id OR f.away_id = c.id) WHERE f.season = ? AND f.comp_id = ? AND f.label IS NULL',
    [season, comp],
  );
  const m = new Map<number, StandRow>(clubs.map((c) => [c.id, { club_id: c.id, name: c.name, short: c.short, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0, form: '', xgf: 0, xga: 0 }]));
  const fx = db.rows<{ home_id: number; away_id: number; hg: number; ag: number; xh: number | null; xa: number | null }>("SELECT home_id, away_id, hg, ag, json_extract(stats, '$.st[0].xg') AS xh, json_extract(stats, '$.st[1].xg') AS xa FROM fixture WHERE season = ? AND comp_id = ? AND played = 1 AND label IS NULL ORDER BY day", [season, comp]);
  for (const f of fx) {
    const h = m.get(f.home_id)!, a = m.get(f.away_id)!;
    if (!h || !a) continue;
    h.pj++;
    a.pj++;
    h.gf += f.hg;
    h.gc += f.ag;
    a.gf += f.ag;
    a.gc += f.hg;
    if (f.xh !== null && f.xa !== null) {
      h.xgf += f.xh;
      h.xga += f.xa;
      a.xgf += f.xa;
      a.xga += f.xh;
    }
    if (f.hg > f.ag) {
      h.pg++;
      h.pts += 3;
      a.pp++;
      h.form += 'V';
      a.form += 'D';
    } else if (f.hg < f.ag) {
      a.pg++;
      a.pts += 3;
      h.pp++;
      h.form += 'D';
      a.form += 'V';
    } else {
      h.pe++;
      a.pe++;
      h.pts++;
      a.pts++;
      h.form += 'E';
      a.form += 'E';
    }
  }
  const out = [...m.values()];
  for (const r of out) r.form = r.form.slice(-5);
  out.sort((x, y) => y.pts - x.pts || y.gf - y.gc - (x.gf - x.gc) || y.gf - x.gf || x.name.localeCompare(y.name));
  return out;
}

/* ---------------- fin de temporada ---------------- */
export function seasonFinished(db: Db, u: Universe): boolean {
  const left = db.rows<{ n: number }>('SELECT COUNT(*) AS n FROM fixture WHERE season = ? AND played = 0', [u.season])[0]!.n;
  if (Number(left) > 0) return false;
  if (!db.rows('SELECT 1 FROM fixture WHERE season = ? LIMIT 1', [u.season]).length) return false;
  // y los torneos de selecciones de junio
  if (u.day < SEASON_END_DAY && nextNations(db, u.season, u.day) !== null) return false;
  const w = getWorld(db);
  if (w.third && [G1, G2].some((c) => db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = ? LIMIT 1', [u.season, c]).length && !db.rows("SELECT 1 FROM fixture WHERE season = ? AND comp_id = ? AND label = 'Play-off: final'", [u.season, c]).length)) return false;
  const hasL2 = db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = 2 LIMIT 1', [u.season]).length > 0;
  if (!w.playoff || !hasL2) return true;
  return db.rows("SELECT 1 FROM fixture WHERE season = ? AND comp_id = 2 AND label = 'Play-off: final'", [u.season]).length > 0;
}

/** Cambia de categoría a los clubes de una liga extranjera con su inferior (si están las dos en los datos). */
function foreignPromotions(db: Db, S: number, notes: string[]) {
  const comps = db.rows<{ id: number; country: string | null; tier: number }>("SELECT id, country, tier FROM competition WHERE kind = 'foreign' ORDER BY country, tier");
  const byCountry = new Map<string, { id: number; tier: number }[]>();
  for (const c of comps) if (c.country) (byCountry.get(c.country) ?? byCountry.set(c.country, []).get(c.country)!).push(c);
  for (const [, list] of byCountry) {
    list.sort((a, b) => a.tier - b.tier);
    for (let i = 0; i + 1 < list.length; i++) {
      const up = list[i]!, low = list[i + 1]!;
      if (low.tier !== up.tier + 1) continue;
      const tu = standings(db, S, up.id), tl = standings(db, S, low.id);
      if (tu.length < 8 || tl.length < 8) continue;
      const k = tu.length >= 20 ? 3 : 2;
      const down = tu.slice(-k).map((r) => r.club_id), upc = tl.slice(0, k).map((r) => r.club_id);
      for (const id of down) db.exec('UPDATE club SET comp_id = ? WHERE id = ?', [low.id, id]);
      for (const id of upc) db.exec('UPDATE club SET comp_id = ? WHERE id = ?', [up.id, id]);
    }
  }
  void notes;
}

export function endSeason(db: Db): string[] {
  const u = getUniverse(db)!;
  if (!seasonFinished(db, u)) throw new Error('Aún quedan partidos por jugar esta temporada.');
  const S = u.season;
  const notes: string[] = [];
  const w = getWorld(db);
  const rng = new Rng(mixSeed(u.seed, S * 7919));
  transaction(db, () => {
    const t1 = standings(db, S, 1), t2 = standings(db, S, 2);
    t1.forEach((r, i) => db.exec('INSERT OR REPLACE INTO history (season, comp_id, club_id, pos, pts) VALUES (?,?,?,?,?)', [S, 1, r.club_id, i + 1, r.pts]));
    t2.forEach((r, i) => db.exec('INSERT OR REPLACE INTO history (season, comp_id, club_id, pos, pts) VALUES (?,?,?,?,?)', [S, 2, r.club_id, i + 1, r.pts]));
    const t3 = w.third ? [G1, G2].map((g) => standings(db, S, g)) : [];
    t3.forEach((t, k) => t.forEach((r, i) => db.exec('INSERT OR REPLACE INTO history (season, comp_id, club_id, pos, pts) VALUES (?,?,?,?,?)', [S, k ? G2 : G1, r.club_id, i + 1, r.pts])));
    // ligas extranjeras: campeones a la historia (para el palmarés)
    for (const c of db.rows<{ id: number; name: string }>("SELECT id, name FROM competition WHERE kind = 'foreign'")) {
      const t = standings(db, S, c.id);
      t.forEach((r, i) => db.exec('INSERT OR REPLACE INTO history (season, comp_id, club_id, pos, pts) VALUES (?,?,?,?,?)', [S, c.id, r.club_id, i + 1, r.pts]));
    }
    // objetivo de la directiva: se cumple o no con la clasificación final
    let bonus = 0;
    if (u.user_club_id) {
      const mine = getClub(db, u.user_club_id);
      const t = mine.comp_id === 1 ? t1 : mine.comp_id === G1 ? t3[0] ?? [] : mine.comp_id === G2 ? t3[1] ?? [] : t2, pos = t.findIndex((r) => r.club_id === mine.id) + 1;
      const o = boardObjective(db, mine.id);
      if (pos > 0) {
        const diff = o.target - pos;
        bonus = Math.round((mine.wage_budget * (diff >= 0 ? 0.12 + Math.min(0.13, diff * 0.02) : -Math.min(0.12, -diff * 0.02))) / 1e5) * 1e5;
        notes.push(diff >= 0 ? `Objetivo cumplido (${lower1(o.text)}): acabas ${pos}º y la directiva añade ${(bonus / 1e6).toLocaleString('es-ES')} M€ al presupuesto` : `Objetivo no cumplido (${lower1(o.text)}): acabas ${pos}º y el presupuesto baja ${(-bonus / 1e6).toLocaleString('es-ES')} M€`);
      }
    }
    if (t1[0]) notes.push(`${t1[0].name}, campeón de ${w.l1} ${S}-${String((S + 1) % 100).padStart(2, '0')}`);
    const aw = seasonAwards(db, S, 1);
    if (t2.length) seasonAwards(db, S, 2);
    const myComp = u.user_club_id ? getClub(db, u.user_club_id).comp_id : 0;
    if (isThird(myComp)) seasonAwards(db, S, myComp);
    const champs = [['cup_champ_', w.cup], [`champ_${SUPER}_`, 'Supercopa'], ['champ_14_', 'Intercontinental'], ['champ_13_', 'Mundial de Clubes'], ...EURO_IDS.map((id) => [`euro_champ_${id}_`, euroDef(id).name])].flatMap(([k, n]) => { const id = Number(getSetting(db, `${k}${S}`) ?? 0); return id ? [`${n}: ${getClub(db, id).name}${id === u.user_club_id ? ' (¡tú!)' : ''}`] : []; });
    if (champs.length) notes.push(`Campeones. ${champs.join(' · ')}`);
    const AW: Record<string, (v: number) => string> = { mvp: (v) => `Mejor jugador (nota ${v.toFixed(2).replace('.', ',')})`, goles: (v) => `Máximo goleador (${v})`, asist: (v) => `Máximo asistente (${v})`, portero: (v) => `Mejor portero (${v.toFixed(2).replace('.', ',')} por partido)`, joven: (v) => `Mejor joven (nota ${v.toFixed(2).replace('.', ',')})` };
    for (const a of aw) notes.push(`${AW[a.kind]!(a.value)}: ${a.short} (${a.club})${a.club_id === u.user_club_id ? ' ¡de los tuyos!' : ''}`);
    // ascensos y descensos del país en el que juegas
    const nm = (id: number) => getClub(db, id).name;
    if (t2.length && w.rel1 > 0) {
      const down1 = t1.slice(-w.rel1).map((r) => r.club_id);
      const playoffFinal = w.playoff ? db.rows<FixtureRow>("SELECT * FROM fixture WHERE season = ? AND comp_id = 2 AND label = 'Play-off: final'", [S])[0] : undefined;
      const order = t2.filter((r) => !isReserve(r.name)).map((r) => r.club_id);
      const up2 = order.slice(0, w.up2Direct);
      if (w.playoff) {
        const po = playoffFinal ? winnerOf(playoffFinal) : order[w.up2Direct]!;
        up2.push(up2.includes(po) ? order.find((id) => !up2.includes(id))! : po);
      }
      for (const id of down1) db.exec('UPDATE club SET comp_id = 2 WHERE id = ?', [id]);
      for (const id of up2) db.exec('UPDATE club SET comp_id = 1 WHERE id = ?', [id]);
      notes.push(`Ascienden a ${w.l1Short}: ${up2.map(nm).join(', ')}`);
      notes.push(`Descienden a ${w.l2Short}: ${down1.map(nm).join(', ')}`);
      if (w.third && t3.every((t) => t.length > 10)) {
        // Segunda y Primera Federación: bajan cuatro y suben el primero y el que gana el play-off de cada grupo
        const tail = t2.map((r) => r.club_id).filter((id) => !up2.includes(id)), down2 = tail.slice(-4), up3: number[] = [], low: number[] = [];
        t3.forEach((t, k) => {
          const g = k ? G2 : G1, ok = t.filter((r) => canGoUp(db, r.club_id, r.name)).map((r) => r.club_id);
          const fin = db.rows<FixtureRow>("SELECT * FROM fixture WHERE season = ? AND comp_id = ? AND label = 'Play-off: final'", [S, g])[0], po = fin ? winnerOf(fin) : ok[1]!;
          const two = [ok[0]!, po === ok[0] ? ok[1]! : po];
          up3.push(...two);
          let out = t.map((r) => r.club_id).filter((id) => !two.includes(id)).slice(-5);
          if (u.user_club_id && out.includes(u.user_club_id)) {
            // más abajo ya no hay calendario: tu club se salva en los despachos y baja el siguiente
            const other = t.map((r) => r.club_id).filter((id) => !two.includes(id)).slice(-6)[0]!;
            out = out.map((id) => (id === u.user_club_id ? other : id));
            notes.push(`${nm(u.user_club_id)} se salva del descenso por los problemas administrativos del ${nm(other)}. No habrá otra oportunidad así`);
          }
          low.push(...out);
        });
        const from4 = db.rows<{ id: number; level: number }>('SELECT id, level FROM club WHERE comp_id = ?', [BELOW]).map((c) => ({ id: c.id, v: c.level + rng.next() * 6 })).sort((a, b) => b.v - a.v).slice(0, low.length).map((c) => c.id);
        for (const id of low) db.exec('UPDATE club SET comp_id = ? WHERE id = ?', [BELOW, id]);
        for (const id of up3) db.exec('UPDATE club SET comp_id = 2 WHERE id = ?', [id]);
        down2.forEach((id, i) => db.exec('UPDATE club SET comp_id = ? WHERE id = ?', [i % 2 ? G2 : G1, id]));
        for (const id of from4) db.exec('UPDATE club SET comp_id = CASE WHEN (SELECT COUNT(*) FROM club WHERE comp_id = 4) < 20 THEN 4 ELSE 6 END WHERE id = ?', [id]);
        balance(db);
        notes.push(`Bajan a Primera Federación: ${down2.map(nm).join(', ')}`, `Suben a ${w.l2Short}: ${up3.map(nm).join(', ')}`);
        if (u.user_club_id && isThird(myComp)) notes.push(`Bajan a Segunda Federación: ${low.map(nm).join(', ')}`);
      }
      const pool = w.third ? [] : db.rows<{ id: number; level: number }>('SELECT id, level FROM club WHERE comp_id = 4');
      if (w.rel2 > 0 && pool.length >= w.rel2) {
        const tail = t2.map((r) => r.club_id).filter((id) => !up2.includes(id));
        let down2 = tail.slice(-w.rel2);
        if (u.user_club_id && down2.includes(u.user_club_id)) {
          // por debajo no hay calendario: tu club se salva en los despachos y baja el siguiente
          const other = tail[tail.length - w.rel2 - 1];
          if (other !== undefined) {
            down2 = down2.map((id) => (id === u.user_club_id ? other : id));
            notes.push(`${nm(u.user_club_id)} se salva del descenso por los problemas administrativos del ${nm(other)}. No habrá otra oportunidad así`);
          }
        }
        const up3 = pool.map((c) => ({ id: c.id, v: c.level + rng.next() * 6 })).sort((a, b) => b.v - a.v).slice(0, down2.length).map((c) => c.id);
        for (const id of down2) db.exec('UPDATE club SET comp_id = 4 WHERE id = ?', [id]);
        for (const id of up3) db.exec('UPDATE club SET comp_id = 2 WHERE id = ?', [id]);
        notes.push(`Suben de ${w.pool}: ${up3.map(nm).join(', ')}`);
      }
    }
    foreignPromotions(db, S, notes);
    // cesiones: vuelven a su club
    const back = db.rows<{ id: number; name: string; loan_from: number }>('SELECT id, name, loan_from FROM player WHERE loan_from IS NOT NULL AND retired = 0');
    for (const p of back) db.exec('UPDATE player SET club_id = ?, loan_from = NULL, loan_ext = NULL, loan_opt = NULL, shirt = NULL WHERE id = ?', [p.loan_from, p.id]);
    if (u.user_club_id) {
      const mine = back.filter((p) => p.loan_from === u.user_club_id);
      if (mine.length) notes.push(`Vuelven de su cesión: ${mine.map((p) => p.name).join(', ')}`);
    }
    // nivel de los clubes según su plantilla; premios y presupuestos
    const lvRows = db.rows<{ club_id: number; ovr: number }>('SELECT club_id, ovr FROM player WHERE club_id IS NOT NULL AND retired = 0 AND loan_ext IS NULL ORDER BY club_id, ovr DESC');
    const tops = new Map<number, number[]>();
    for (const r of lvRows) {
      const a = tops.get(r.club_id) ?? tops.set(r.club_id, []).get(r.club_id)!;
      if (a.length < 14) a.push(r.ovr);
    }
    const n1 = Math.max(1, t1.length);
    const wages = new Map(db.rows<{ id: number; w: number }>('SELECT club_id AS id, SUM(wage) AS w FROM player WHERE club_id IS NOT NULL AND retired = 0 AND loan_ext IS NULL GROUP BY club_id').map((r) => [r.id, Number(r.w)]));
    for (const c of db.rows<{ id: number; comp_id: number; level: number; wage_budget: number }>('SELECT id, comp_id, level, wage_budget FROM club')) {
      const a = tops.get(c.id);
      const avg = a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : c.level;
      const lvl = Math.round(c.level * 0.5 + avg * 0.5);
      const tier = c.comp_id === 1 ? 1 : 2;
      // si la plantilla sigue siendo cara, el límite baja poco a poco y no de golpe
      const paid = wages.get(c.id) ?? 0;
      const wb = Math.round(Math.max(wageBudgetFor(lvl, tier), Math.min(c.wage_budget, paid * 1.06)));
      const pos1 = t1.findIndex((r) => r.club_id === c.id) + 1;
      const prize = c.comp_id === 1 ? 6e6 + (n1 - pos1) * 1.2e6 : c.comp_id === 2 ? 1.5e6 : c.comp_id >= 100 ? 2e6 * Math.exp((lvl - 70) * 0.12) : 0.5e6;
      if (c.id === u.user_club_id) db.exec('UPDATE club SET level = ?, budget = ?, wage_budget = ? WHERE id = ?', [lvl, seasonMoney(db, S, prize, bonus, wageBudgetFor(lvl, tier)), wb, c.id]);
      else db.exec('UPDATE club SET level = ?, budget = MAX(0, CAST(budget * 0.5 + ? AS INTEGER)), wage_budget = ? WHERE id = ?', [lvl, prize + wageBudgetFor(lvl, tier) * 0.4, wb, c.id]);
    }
    developPlayers(db, S, rng, notes, u.user_club_id);
    applyNextClubs(db, S, notes, u.user_club_id);
    contractsAndYouth(db, S, rng, notes, u.user_club_id);
    seasonAcademy(db, S, notes);
    yearTrainReset(db);
    db.exec("UPDATE decision SET status = 'pasada' WHERE status = 'pendiente'");
    // nueva temporada
    db.exec('UPDATE universe SET season = ?, day = 0', [S + 1]);
    db.exec('UPDATE player SET condition = 100, yellows = 0, ban = 0, injury_days = MAX(0, injury_days - 40), form = form * 0.3');
    compactOld(db, S);
    db.exec('UPDATE club SET tactic = NULL WHERE id != ?', [u.user_club_id ?? -1]);
    buildFixtures(db, S + 1, u.seed);
    notes.push(...buildEurope(db, S + 1, u.seed, u.user_club_id));
    buildCups(db, S + 1, u.seed);
    buildNations(db, S + 1, u.seed);
    compactNations(db, S + 1);
    for (const c of db.rows<{ id: number }>('SELECT DISTINCT club_id AS id FROM player WHERE club_id IS NOT NULL AND shirt IS NULL')) assignShirts(db, c.id);
    if (u.user_club_id && shirtsAuto(db)) tidyShirts(db, true);
    markSurplus(db, rng, u.user_club_id);
    for (const n of notes) addNews(db, 'temporada', n, '');
    bumpRevision(db);
  });
  return notes;
}

const dec1 = (x: number) => x.toFixed(1).replace('.', ',');
const lower1 = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
/** Filiales (Real Sociedad B, Barça Atlètic…): no pueden subir a la categoría del primer equipo. */
export const isReserve = (name: string) => /(\sB|\sII|\sAtl[eè]tic|\sPromesas|\sCastilla)$/i.test(name) && !/^Charlton|^Wigan|^Oldham/i.test(name);

/**
 * Las temporadas viejas se resumen: por jugador queda una fila por competición y se borra el detalle de cada
 * partido. Así la partida no engorda (y guardar o exportar sigue siendo rápido) aunque juegues veinte años.
 */
function compactOld(db: Db, S: number) {
  db.exec('UPDATE pmatch SET heat = NULL WHERE season <= ?', [S]);
  db.exec(`INSERT OR REPLACE INTO pseason (player_id, season, comp_id, club_id, gp, gs, mins, goals, assists, shots, sot, xg, passes, passes_ok, kp, drb, tkl, ints, clr, yc, rc, saves, conceded, rating, cs)
    SELECT player_id, season, comp_id, club_id, COUNT(*), SUM(started), SUM(minutes), SUM(goals), SUM(assists), SUM(shots), SUM(sot), ROUND(SUM(xg), 2), SUM(passes), SUM(passes_ok), SUM(key_passes), SUM(dribbles_ok), SUM(tackles_ok),
      SUM(interceptions), SUM(clearances), SUM(yellow), SUM(red), SUM(saves), SUM(conceded), ROUND(AVG(rating), 2), SUM(CASE WHEN pos = 'GK' AND conceded = 0 AND minutes >= 60 THEN 1 ELSE 0 END)
    FROM pmatch WHERE season < ? AND minutes > 0 GROUP BY player_id, season, comp_id, club_id`, [S]);
  db.exec('DELETE FROM pmatch WHERE season < ?', [S]);
  db.exec('UPDATE fixture SET stats = NULL WHERE season < ?', [S]);
  // de tu club se guardan todos los marcadores (para los récords); de fuera, solo lo reciente
  const me = getUniverse(db)?.user_club_id ?? -1;
  db.exec('DELETE FROM fixture WHERE season < ? AND comp_id >= 4 AND home_id != ? AND away_id != ?', [S, me, me]);
  db.exec('DELETE FROM news WHERE id NOT IN (SELECT id FROM news ORDER BY id DESC LIMIT 300)');
  db.exec("DELETE FROM offer WHERE status != 'pendiente'");
}

/** Evolución anual: los jóvenes crecen hacia su potencial y los veteranos bajan, sobre todo en lo físico. */
function developPlayers(db: Db, S: number, rng: Rng, notes: string[], userClub: number | null) {
  const ps = db.rows<PlayerRow>('SELECT * FROM player WHERE retired = 0');
  const minsOf = new Map(db.rows<{ id: number; m: number }>('SELECT player_id AS id, SUM(minutes) AS m FROM pmatch WHERE season = ? GROUP BY player_id', [S]).map((r) => [r.id, Number(r.m)]));
  // ligas que no se juegan con el motor: se supone que los titulares juegan
  const compOf = new Map(db.rows<{ id: number; comp_id: number }>('SELECT id, comp_id FROM club').map((c) => [c.id, c.comp_id]));
  const devOf = new Map(db.rows<{ club_id: number; development: number }>('SELECT club_id, development FROM coach WHERE club_id IS NOT NULL').map((c) => [c.club_id, c.development]));
  const PHYS = new Set(['acceleration', 'sprint_speed', 'stamina', 'agility', 'jumping', 'reactions']);
  const gone: [number, string][] = [];
  for (const p of ps) {
    const age = S + 1 - p.birth_year;
    const cc = p.club_id ? compOf.get(p.club_id) ?? 0 : 0;
    const mins = minsOf.get(p.id) ?? (cc >= 4 && p.club_id ? 1500 : 0);
    const play = Math.min(1, mins / 2000);
    const gap = Math.max(0, p.pot - p.ovr);
    // un entrenador que trabaja bien con jóvenes acelera su progresión
    const dev = p.club_id ? ((devOf.get(p.club_id) ?? 60) - 60) / 100 : 0;
    // en las ligas que se juegan con el motor, buena parte ya ha llegado partido a partido
    const live = minsOf.has(p.id) ? 1 : 0;
    let d: number;
    // hay años de explosión y años de estancarse
    const spurt = 0.35 + rng.next() * 1.3;
    if (age <= 21) d = Math.min(gap, Math.round(gap * (live ? 0.09 + dev * 0.15 : 0.1 + play * 0.24 + dev * 0.25) * spurt + rng.next() * (live ? 0.7 : 1)));
    else if (age <= 24) d = Math.min(gap, Math.round(gap * (live ? 0.08 + dev * 0.12 : 0.08 + play * 0.24 + dev * 0.2) * spurt + rng.next() * (live ? 0.6 : 0.8)));
    else if (age <= 28) d = Math.round((rng.next() - 0.54) * 2.4 + Math.min(0.8, gap * 0.06) + (live ? 0 : Number(p.form) * 0.6));
    else if (age <= 31) d = Math.round(-0.3 - rng.next() * 2.2 + (live ? 0 : Number(p.form) * 0.4));
    else d = -Math.round(1.2 + rng.next() * 2 + (age - 32) * 0.7);
    // arriba del todo cuesta mucho más seguir subiendo (y mantenerse)
    if (p.ovr > 81 && age > 24 && rng.chance((p.ovr - 81) * 0.075)) d -= 1;
    const a = attrsOf(p);
    const pos = posList(p.positions)[0]!;
    const before = ratingAt(a, pos);
    const sets: string[] = [];
    const vals: unknown[] = [];
    for (const k of ATTR_KEYS) {
      const gk = k.startsWith('gk_');
      if ((pos === 'GK') !== gk && !PHYS.has(k)) continue;
      let dk = d * (0.6 + rng.next() * 0.8);
      if (age >= 30 && PHYS.has(k)) dk -= 1 + rng.next() * 1.5;
      a[k] = Math.max(10, Math.min(99, Math.round(a[k] + dk)));
      sets.push(`${k} = ?`);
      vals.push(a[k]);
    }
    // la media cambia lo que cambian los atributos de su puesto (si no, a los años la ficha diría una cosa y el campo otra)
    const newOvr = Math.max(40, Math.min(age <= 24 ? Math.max(p.pot, p.ovr) : 99, Math.round(p.ovr + ratingAt(a, pos) - before)));
    const pot = age >= 27 ? newOvr : Math.max(newOvr, p.pot + Math.round((rng.next() - (age <= 19 ? 0.6 : 0.8) + play * 0.06) * 3));
    const value = marketValue(newOvr, pot, age, pos);
    db.exec(`UPDATE player SET ${sets.join(', ')}${sets.length ? ',' : ''} ovr = ?, pot = ?, value = ? WHERE id = ?`, [...vals, newOvr, pot, value, p.id]);
    if (cc === 1 || cc === 2) { const got = p.club_id !== userClub && age <= 28 ? aiLearns(() => rng.next(), a, pos, newOvr, stylesOf(p)) : null; if (got) db.exec('UPDATE player SET styles = ? WHERE id = ?', [JSON.stringify(got), p.id]); }
    db.exec('INSERT OR REPLACE INTO ptrend (player_id, season, ovr, club_id) VALUES (?,?,?,?)', [p.id, S, p.ovr, p.club_id]);
    // quien lleva un año entero sin equipo suele dejarlo (o se va a una liga menor)
    if (!p.club_id && age >= 20 && rng.chance(newOvr >= 76 ? 0.2 : 0.55)) db.exec('UPDATE player SET retired = 1 WHERE id = ?', [p.id]);
    // retirada
    else if (age >= 34 && rng.chance((age - 33) * (pos === 'GK' ? 0.15 : 0.25))) {
      db.exec('UPDATE player SET retired = 1, club_id = NULL WHERE id = ?', [p.id]);
      if (p.club_id === userClub) notes.push(`Se retira ${p.name}`);
      else if (p.ovr >= 80) gone.push([p.ovr, p.short]);
    }
  }
  if (gone.length) notes.push(`Se retiran ${gone.sort((x, y) => y[0] - x[0]).slice(0, 8).map((x) => x[1]).join(', ')}${gone.length > 8 ? ` y ${gone.length - 8} más` : ''}`);
}

/** «Otras ligas»: clubes de los que solo están sus figuras. Renuevan siempre y, si una se retira o se va, sale otra de su país. */
function renewMini(db: Db, S: number, rng: Rng) {
  db.exec('UPDATE player SET contract_end = ? WHERE retired = 0 AND contract_end <= ? AND club_id IN (SELECT id FROM club WHERE comp_id = 16)', [S + 2, S]);
  const used = new Set<string>();
  for (const c of db.rows<{ id: number; level: number; prestige: number | null; rival: string | null; n: number }>('SELECT c.id, c.level, c.prestige, c.rival, (SELECT COUNT(*) FROM player p WHERE p.club_id = c.id AND p.retired = 0) AS n FROM club c WHERE c.comp_id = 16')) {
    const nat = (c.rival ?? '').split(',').filter(Boolean);
    for (let i = Number(c.n); i < (c.prestige ?? 0); i++) {
      const pos = rng.pick(['GK', 'CB', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'] as Pos[]), g = genPlayer(rng, pos, c.level - 5 + rng.next() * 4, rng.int(19, 23), S + 1, used, nat.length ? rng.pick(nat) : undefined);
      g.pot = Math.min(93, Math.max(g.pot, Math.round(c.level + rng.next() * 6)));
      insertPlayer(db, g, c.id, S + 1, c.level, null, 4);
    }
  }
}
function contractsAndYouth(db: Db, S: number, rng: Rng, notes: string[], userClub: number | null) {
  const N = S + 1;
  // contratos que acaban: la IA renueva a los útiles
  renewMini(db, S, rng);
  const ending = db.rows<PlayerRow>('SELECT * FROM player WHERE retired = 0 AND club_id IS NOT NULL AND contract_end <= ?', [S]);
  for (const p of ending) {
    if ((p as Record<string, unknown>).loan_ext) continue;
    if (p.club_id === userClub) {
      db.exec('UPDATE player SET club_id = NULL, shirt = NULL WHERE id = ?', [p.id]);
      notes.push(`${p.name} se marcha libre al acabar su contrato`);
      continue;
    }
    const avg = Number(db.rows<{ a: number }>('SELECT AVG(ovr) AS a FROM (SELECT ovr FROM player WHERE club_id = ? AND retired = 0 ORDER BY ovr DESC LIMIT 18)', [p.club_id])[0]!.a);
    const age = N - p.birth_year;
    if (p.ovr >= avg - 7 && age <= 33 && rng.chance(0.72)) db.exec('UPDATE player SET contract_end = ? WHERE id = ?', [N + rng.int(1, 3), p.id]);
    else db.exec('UPDATE player SET club_id = NULL, shirt = NULL WHERE id = ?', [p.id]);
  }
  // cantera: 2 juveniles por club; plantillas de la IA completas desde los libres
  const used = new Set(db.rows<{ name: string }>('SELECT name FROM player').map((r) => r.name));
  for (const c of db.rows<{ id: number; level: number; comp_id: number; country: string | null }>('SELECT id, level, comp_id, country FROM club WHERE comp_id != 16')) {
    const nat = c.country ? nationCode(c.country) : 'ES';
    // la tuya sale de tu cantera
    for (let i = 0; i < (c.id === userClub ? 0 : 2); i++) {
      const pos = rng.pick(['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'] as Pos[]);
      const g = genPlayer(rng, pos, c.level - 17 + rng.next() * 6, rng.int(17, 18), N, used, nat);
      g.pot = Math.min(92, Math.max(g.pot, Math.round(c.level - 11 + rng.next() ** 3 * 17)));
      insertPlayer(db, g, c.id, N, c.level, null, 3);
    }
    if (c.id === userClub) {
      const n = clubPlayers(db, c.id).length;
      if (n < 18) {
        fillSquad(db, c.id, N, rng, false);
        notes.push(`Te quedabas con ${n} jugadores: el club ha firmado a algunos libres para completar la plantilla`);
      }
      continue;
    }
    fillSquad(db, c.id, N, rng);
  }
  // agentes libres nuevos para que el mercado no se vacíe
  for (let i = 0; i < 25; i++) {
    const pos = rng.pick(['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'] as Pos[]);
    insertPlayer(db, genPlayer(rng, pos, 55 + rng.next() * 14, rng.int(20, 33), N, used), null, N, 60, null, 0);
  }
  // sueldos de los libres ajustados
  for (const p of db.rows<PlayerRow>('SELECT * FROM player WHERE club_id IS NULL AND retired = 0')) db.exec('UPDATE player SET wage = ? WHERE id = ?', [marketWage(p.ovr, N - p.birth_year, 68), p.id]);
}

/** La IA completa la plantilla con agentes libres por puestos (mínimo 3 porteros, 8 defensas, 7 medios, 5 delanteros). */
export function fillSquad(db: Db, clubId: number, season: number, rng: Rng, trim = true) {
  const rows = clubPlayers(db, clubId);
  const club = getClub(db, clubId);
  const need: [Pos[], number][] = [[['GK'], trim ? 3 : 2], [['CB', 'LB', 'RB', 'LWB', 'RWB'], trim ? 8 : 7], [['CDM', 'CM', 'CAM', 'LM', 'RM'], trim ? 7 : 6], [['LW', 'RW', 'ST', 'CF'], trim ? 5 : 4]];
  for (const [ps, n] of need) {
    let have = rows.filter((p) => ps.includes(posList(p.positions)[0]!)).length;
    while (have < n) {
      const fa = db.rows<PlayerRow>(`SELECT * FROM player WHERE club_id IS NULL AND retired = 0 AND substr(positions, 1, instr(positions || ',', ',') - 1) IN (${ps.map(() => '?').join(',')}) ORDER BY ABS(ovr - ?) LIMIT 1`, [...ps, club.level - 4])[0];
      if (fa) {
        db.exec('UPDATE player SET club_id = ?, contract_end = ?, wage = ? WHERE id = ?', [clubId, season + rng.int(1, 2), marketWage(fa.ovr, season - fa.birth_year, club.level), fa.id]);
        db.exec('INSERT INTO transfer (season, day, player_id, from_club, to_club, fee, kind) VALUES (?,?,?,?,?,?,?)', [season, 0, fa.id, null, clubId, 0, 'libre']);
      } else {
        const g = genPlayer(rng, ps[0]!, club.level - 6, rng.int(20, 30), season, new Set());
        insertPlayer(db, g, clubId, season, club.level, null, 2);
      }
      have++;
    }
  }
  const total = clubPlayers(db, clubId).length;
  // plantillas largas: la IA suelta a los peores
  if (trim && total > 26) {
    // pero nunca por debajo del mínimo de cada línea (si no, se quedaba sin porteros)
    const mine = clubPlayers(db, clubId), left = need.map(([ps]) => mine.filter((p) => ps.includes(posList(p.positions)[0]!)).length);
    let over = total - 26;
    for (const w of db.rows<{ id: number; positions: string }>('SELECT id, positions FROM player WHERE club_id = ? AND loan_from IS NULL AND loan_ext IS NULL ORDER BY ovr + MAX(0, pot - ovr) * 0.5 ASC', [clubId])) {
      if (over <= 0) break;
      const l = need.findIndex(([ps]) => ps.includes(posList(w.positions)[0]!));
      if (l >= 0) { if (left[l]! <= need[l]![1]) continue; left[l]!--; }
      db.exec('UPDATE player SET club_id = NULL, shirt = NULL WHERE id = ?', [w.id]);
      over--;
    }
  }
}

/** Para la pantalla de táctica: lo que haría el entrenador con tu plantilla. */
export function suggestTactic(db: Db, clubId: number, formation?: string): Tactic {
  const rows = clubPlayers(db, clubId), c = getClub(db, clubId);
  const squad = rows.map(toSquad);
  const { max, isExt } = extRule(db, c);
  const usual = habitual(c, rows);
  const t = aiTactic(squad, undefined, 0.5, max, isExt);
  const f = formation ?? usual?.formation ?? t.formation;
  const base = (usual && usual.formation === f ? usual.slots : emptySlots(f)).map((s) => ({ ...s, pid: null }));
  const slots = pickLineup(base, squad, false, max, isExt, habitPrefer(usual, base));
  const out = { ...t, formation: f, slots, bench: pickBench(slots, squad) };
  fixTakers(out, squad);
  return out;
}
export { leagueDays };
export { EURO_IDS };
