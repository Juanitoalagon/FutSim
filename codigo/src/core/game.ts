/** Operaciones de alto nivel que usa la interfaz (a través del hilo de datos). */
import { weatherOf } from './weather';
import type { MatchResult, MTeamIn } from './engine';
import { addNews } from './news';
import { makeName } from './names';
import { Rng } from './rng';
import { type Db, bumpRevision, getSetting, setSetting, transaction } from './schema';
import {
  type FixtureRow, type MatchJob, afterMatchDay, dailyUpdate, drive, endSeason, getClub, getUniverse, isKnockout, isNeutral, nextEventDay, playDayG, readyTactic, resultNews, saveResult,
  kitsOf, seasonFinished, suggestTactic, teamsFor, userFixtureOn, clubPlayers, toSquad,
} from './season';
import { TAKERS, type Tactic } from './tactics';
import { fillShirts, createUniverse, dayLabel, SEASON_END_DAY } from './world';
import { getWorld } from './worldcfg';
import { euroFinalPlace, isEuro, legInfo } from './europe';
import { EURO_SUPER, isSuper, superPlace } from './cups';
import { nextNations } from './nations';
import { coachOf, coachOverall, ensureCoaches } from './coach';
import { ensureAcademy } from './career';
import { closingDay, markSurplus } from './market';
import { type GamePlan, gamePlan, scout } from './plan';
import { profile } from './fit';
import { extRule, habitPrefer, habitual } from './season';
import { mixSeed } from './rng';

type Gen<T> = Generator<MatchJob[], T, MatchResult[]>;

export function newGame(db: Db, seed: number, name?: string) {
  createUniverse(db, seed, name);
  setSetting(db, 'delegate', 'none');
}

export function chooseClub(db: Db, clubId: number) {
  const u = getUniverse(db)!;
  transaction(db, () => {
    db.exec('UPDATE universe SET user_club_id = ?', [clubId]);
    const rng = new Rng(u.seed ^ clubId);
    ensureCoaches(db, u.seed, u.season);
    const co = coachOf(db, clubId);
    const assistant = co ? { name: co.name, quality: Math.max(1, Math.round(coachOverall(co) / 20)) } : { name: makeName(rng, 'ES', new Set()), quality: rng.int(3, 5) };
    db.exec('UPDATE club SET assistant = ?, tactic = ? WHERE id = ?', [JSON.stringify(assistant), JSON.stringify(suggestTactic(db, clubId)), clubId]);
    const c = getClub(db, clubId);
    ensureAcademy(db);
    if (!getSetting(db, 'surplus0')) { markSurplus(db, new Rng(mixSeed(u.seed, 31337)), clubId); setSetting(db, 'surplus0', '1'); }
    addNews(db, 'bienvenida', `Bienvenido al ${c.name}`, `Soy ${assistant.name}, tu entrenador. He preparado un once y una táctica según la plantilla; puedes cambiarlo todo en Táctica. Antes de cada partido te dejaré un informe del rival. Si quieres otro entrenador, en Club › Entrenador tienes el mercado de técnicos.`);
    bumpRevision(db);
  });
}

export type AdvanceMode = 'day' | 'match' | 'week';
export interface AdvanceResult {
  stop: 'match' | 'day' | 'season' | 'week' | 'market';
  fixtureId?: number;
  played: number;
  date: string;
  results: string[];
}

/** Avanza el calendario. Se para antes de un partido tuyo (para jugarlo o simularlo) o al final de temporada. */
export function* advanceG(db: Db, mode: AdvanceMode, onProgress?: (msg: string) => void): Gen<AdvanceResult> {
  let played = 0;
  const results: string[] = [];
  const start = getUniverse(db)!;
  const done = (stop: AdvanceResult['stop'], day: number, extra?: Partial<AdvanceResult>): AdvanceResult => ({ stop, played, date: dayLabel(start.season, day, true), results, ...extra });
  for (let guard = 0; guard < 400; guard++) {
    const u = getUniverse(db)!;
    if (seasonFinished(db, u)) return done('season', u.day);
    const next = nextEventDay(db, u);
    // selecciones: en «un día» se para también en sus partidos
    const nat = nextNations(db, u.season, u.day);
    if (nat !== null && mode === 'day' && (next === null || nat < next) && closingDay(u.day) === null) { passDays(db, u.day, nat); return done('day', nat); }
    if (next === null) {
      // acabadas las ligas: torneos de selecciones y días hasta el cierre
      if (mode === 'week' && u.day + 7 < SEASON_END_DAY && nat !== null) { passDays(db, u.day, u.day + 7); return done('week', u.day + 7); }
      if (u.day < SEASON_END_DAY) passDays(db, u.day, SEASON_END_DAY);
      transaction(db, () => afterMatchDay(db, u.day));
      if (seasonFinished(db, getUniverse(db)!)) return done('season', SEASON_END_DAY);
      continue;
    }
    if (mode === 'week' && next - start.day > 7) {
      // una semana justa, aunque no haya partidos
      const to = Math.max(u.day, start.day + 7);
      if (to > u.day) passDays(db, u.day, to);
      return done('week', to);
    }
    const mine = userFixtureOn(db, u, next);
    // último día de mercado: se para una vez para que puedas cerrar algo
    const last = closingDay(u.day);
    if (last !== null && next > last && u.user_club_id && getSetting(db, 'market_stop') !== `${u.season}-${last}`) {
      setSetting(db, 'market_stop', `${u.season}-${last}`);
      if (last > u.day) passDays(db, u.day, last);
      return done('market', last);
    }
    if (next > u.day) passDays(db, u.day, next);
    if (mine) return done('match', next, { fixtureId: mine.id });
    onProgress?.(`Jugando ${dayLabel(u.season, next, true)}…`);
    const rep = yield* playDayG(db, next, true);
    transaction(db, () => afterMatchDay(db, next));
    played += rep.played;
    if (mode === 'day') return done('day', next);
  }
  return done('day', getUniverse(db)!.day);
}
function passDays(db: Db, from: number, to: number) {
  transaction(db, () => {
    dailyUpdate(db, from, to);
    const me = getUniverse(db)!.user_club_id;
    if (me) fillShirts(db, me);
    db.exec('UPDATE universe SET day = ?', [to]);
  });
}
export const advance = (db: Db, mode: AdvanceMode, onProgress?: (msg: string) => void) => drive(advanceG(db, mode, onProgress));

/** Simula tu partido de hoy (el banquillo hace los cambios) y el resto de la jornada. */
export function* simulateMineG(db: Db): Gen<{ fixtureId: number | null }> {
  const u = getUniverse(db)!;
  const f = userFixtureOn(db, u, u.day);
  const rep = yield* playDayG(db, u.day, false);
  transaction(db, () => afterMatchDay(db, u.day));
  bumpRevision(db);
  return { fixtureId: rep.userResult?.fixtureId ?? f?.id ?? null };
}
export const simulateMine = (db: Db) => drive(simulateMineG(db));

export interface LivePrep {
  fixture: FixtureRow;
  home: MTeamIn;
  away: MTeamIn;
  knockout: boolean;
  neutral: boolean;
  userSide: 0 | 1;
  changes: string[];
  label: string;
  stadium: string;
  delegate: string;
  assistant: { name: string; quality: number } | null;
  calibration: 'ficticio' | 'real';
  /** Los tuyos que se han quedado fuera de la convocatoria. */
  notCalled: ReturnType<typeof tacticScreen>['players'];
  capacity: number;
  night: boolean;
  coaches: [string | null, string | null];
  /** Tus tácticas guardadas, para ponerlas en pleno partido. */
  presets: Preset[];
  /** Goles de la ida, si es la vuelta de una eliminatoria. */
  agg: [number, number] | null;
}
export function prepareLive(db: Db, fixtureId: number): LivePrep {
  const u = getUniverse(db)!;
  const f = db.rows<FixtureRow>('SELECT * FROM fixture WHERE id = ?', [fixtureId])[0]!;
  const t = teamsFor(db, f);
  const delegate = getSetting(db, 'delegate') ?? 'none';
  const userSide: 0 | 1 = f.home_id === u.user_club_id ? 0 : 1;
  // en directo decides tú, salvo que delegues los cambios
  if (userSide === 0) t.home.ai = delegate !== 'none';
  else t.away.ai = delegate !== 'none';
  const hc = getClub(db, f.home_id);
  const c = getClub(db, u.user_club_id!);
  // las finales, en campo neutral
  const neutral = isNeutral(f);
  return {
    fixture: f, home: t.home, away: t.away, knockout: isKnockout(f), neutral, userSide, changes: t.changes, presets: presets(db),
    label: f.label ?? `Jornada ${f.round}`, stadium: !neutral ? hc.stadium : isSuper(f.comp_id) ? superPlace(f.comp_id) : isEuro(f.comp_id) ? euroFinalPlace(f.comp_id) : getWorld(db).cupFinal, delegate, agg: legInfo(db, f)?.agg ?? null,
    assistant: c.assistant ? JSON.parse(c.assistant) : null,
    calibration: getWorld(db).mode,
    notCalled: matchRest(db, new Set((userSide === 0 ? t.home : t.away).squad.map((p) => p.id))),
    capacity: hc.capacity, night: isEuro(f.comp_id) || f.comp_id === EURO_SUPER || (f.seed >>> 3) % 5 < 3,
    coaches: [coachOf(db, f.home_id)?.name ?? null, coachOf(db, f.away_id)?.name ?? null],
  };
}

function matchRest(db: Db, called: Set<number>) {
  return tacticScreen(db).players.filter((p) => !called.has(p.id)).sort((a, b) => b.ovr - a.ovr);
}

/** Guarda el partido jugado en directo y juega el resto de la jornada. */
export function* saveLiveG(db: Db, fixtureId: number, r: MatchResult): Gen<void> {
  const f = db.rows<FixtureRow>('SELECT * FROM fixture WHERE id = ?', [fixtureId])[0];
  if (!f || f.played) return;
  transaction(db, () => {
    saveResult(db, f, r, true);
    resultNews(db, f, r, getClub(db, f.home_id).name, getClub(db, f.away_id).name);
  });
  yield* playDayG(db, f.day, true);
  transaction(db, () => afterMatchDay(db, f.day));
  bumpRevision(db);
}
export const saveLive = (db: Db, fixtureId: number, r: MatchResult) => drive(saveLiveG(db, fixtureId, r));

export function saveTactic(db: Db, t: Tactic) {
  const u = getUniverse(db)!;
  db.exec('UPDATE club SET tactic = ? WHERE id = ?', [JSON.stringify(t), u.user_club_id]);
}

/** El próximo rival, tal y como lo ve tu entrenador (para enseñar cómo encaja lo que toques). */
function nextRival(db: Db, squad: ReturnType<typeof toSquad>[], mine: Tactic) {
  const u = getUniverse(db)!, me = u.user_club_id!, f = nextMine(db);
  if (!f) return null;
  const rid = f.home_id === me ? f.away_id : f.home_id, co = coachOf(db, me);
  const theirs = readyTactic(db, rid, getClub(db, me).level, false, f.comp_id);
  const prof = profile(theirs.tactic, theirs.squad.map(toSquad)), seed = planSeed(f, co?.id);
  return { name: getClub(db, rid).name, prof, hidden: [...scout(profile(mine, squad), prof, co?.tactics ?? 60, seed).blind] };
}
const nextMine = (db: Db) => { const u = getUniverse(db)!; return db.rows<FixtureRow>('SELECT * FROM fixture WHERE season = ? AND played = 0 AND (home_id = ? OR away_id = ?) ORDER BY day LIMIT 1', [u.season, u.user_club_id, u.user_club_id])[0]; };
const planSeed = (f: FixtureRow, coach?: number) => f.seed + 77 + (coach ?? 0);

export function tacticScreen(db: Db) {
  const u = getUniverse(db)!;
  const r = readyTactic(db, u.user_club_id!, undefined, true);
  const rows = clubPlayers(db, u.user_club_id!);
  return {
    rival: nextRival(db, rows.map(toSquad), r.tactic),
    tactic: r.tactic,
    kit: kitsOf(getClub(db, u.user_club_id!)).home,
    changes: r.changes, presets: presets(db),
    extLimit: getWorld(db).extLimit ?? null,
    players: rows.map((p) => ({ ...toSquad(p), name: p.name, shirt: p.shirt, morale: p.morale, form: p.form, injury: p.injury_days, ban: p.ban, age: u.season - p.birth_year, height: p.height })),
  };
}

export function nextSeason(db: Db): string[] {
  const notes = endSeason(db);
  const u = getUniverse(db)!;
  if (u.user_club_id) {
    // tu táctica sigue igual: solo se quitan los que ya no están (los huecos se cubren solos al ponerte a jugar)
    const old = getClub(db, u.user_club_id).tactic;
    if (old) {
      const t = JSON.parse(old) as Tactic;
      const here = new Set(clubPlayers(db, u.user_club_id).map((p) => p.id));
      for (const s of t.slots) if (s.pid !== null && !here.has(s.pid)) s.pid = null;
      t.bench = t.bench.filter((id) => here.has(id));
      for (const k of TAKERS) if (t.takers[k] != null && !here.has(t.takers[k]!)) t.takers[k] = null;
      saveTactic(db, t);
    } else saveTactic(db, suggestTactic(db, u.user_club_id));
  }
  return notes;
}

/**
 * El entrenador prepara tu próximo partido: estudia al rival y propone dibujo, once, estilo e instrucciones. No se
 * guarda hasta que lo aceptas. Tiene en cuenta el cansancio de los tuyos.
 */
export function coachPlan(db: Db): (GamePlan & { rival: string; coach: { name: string; tactics: number }; before: string }) | null {
  const u = getUniverse(db)!, me = u.user_club_id!;
  const f = nextMine(db);
  if (!f) return null;
  const rid = f.home_id === me ? f.away_id : f.home_id, mc = getClub(db, me), rc = getClub(db, rid), co = coachOf(db, me);
  const mine = readyTactic(db, me, rc.level, true, f.comp_id), theirs = readyTactic(db, rid, mc.level, false, f.comp_id);
  const { max, isExt } = extRule(db, mc, f.comp_id);
  const usual = habitual(mc, mine.squad);
  const p = gamePlan(mine.tactic, mine.squad.map(toSquad), theirs.tactic, theirs.squad.map(toSquad), {
    coach: co?.tactics ?? 60, home: f.home_id === me && !isNeutral(f), levels: [mc.level, rc.level], seed: planSeed(f, co?.id), clima: weatherOf(db, f), maxExt: max, isExt, prefer: (slots) => habitPrefer(usual, slots as never), stay: 0.05, second: true,
  });
  return { ...p, rival: rc.name, coach: { name: co?.name ?? 'Tu entrenador', tactics: co?.tactics ?? 60 }, before: mine.tactic.formation };
}

/* ---------------- tácticas guardadas ---------------- */
export interface Preset { name: string; tactic: Tactic }
export const MAX_PRESETS = 5;
export function presets(db: Db): Preset[] {
  try { return JSON.parse(getSetting(db, 'presets') ?? '[]') as Preset[]; } catch { return []; }
}
/** Guarda una táctica con nombre (si ya hay una que se llama así, la cambia). */
export function savePreset(db: Db, name: string, tactic: Tactic): { ok: boolean; msg: string; list: Preset[] } {
  const n = name.trim().slice(0, 18) || tactic.formation, list = presets(db), i = list.findIndex((p) => p.name.toLowerCase() === n.toLowerCase());
  if (i < 0 && list.length >= MAX_PRESETS) return { ok: false, msg: `Puedes guardar ${MAX_PRESETS}. Borra alguna antes.`, list };
  const { memo: _m, ...t } = tactic, item = { name: n, tactic: t as Tactic };
  if (i < 0) list.push(item); else list[i] = item;
  setSetting(db, 'presets', JSON.stringify(list));
  return { ok: true, msg: i < 0 ? `«${n}» guardada.` : `«${n}» actualizada.`, list };
}
export function dropPreset(db: Db, name: string): Preset[] {
  const list = presets(db).filter((p) => p.name !== name);
  setSetting(db, 'presets', JSON.stringify(list));
  return list;
}

/** Lluvia y nieve en los partidos (si se quita, siempre hace bueno). */
export function setClima(db: Db, v: boolean) { setSetting(db, 'clima', v ? '1' : '0'); }
export function setDelegate(db: Db, v: string) {
  setSetting(db, 'delegate', v);
}
export { suggestTactic };
