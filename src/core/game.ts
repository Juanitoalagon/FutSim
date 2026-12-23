/** Operaciones de alto nivel que usa la interfaz (a través del hilo de datos). */
import type { MatchResult, MTeamIn } from './engine';
import { addNews } from './news';
import { makeName } from './names';
import { Rng } from './rng';
import { type Db, bumpRevision, getSetting, setSetting, transaction } from './schema';
import {
  type FixtureRow, afterMatchDay, dailyUpdate, endSeason, getClub, getUniverse, isKnockout, nextEventDay, playDay, readyTactic, resultNews, saveResult,
  kitsOf, seasonFinished, suggestTactic, teamsFor, userFixtureOn, clubPlayers, toSquad,
} from './season';
import type { Tactic } from './tactics';
import { createUniverse, dayLabel, SEASON_END_DAY } from './world';
import { getWorld } from './worldcfg';
import { coachOf, coachOverall, ensureCoaches } from './coach';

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
    addNews(db, 'bienvenida', `Bienvenido al ${c.name}`, `Soy ${assistant.name}, tu entrenador. He preparado un once y una táctica según la plantilla; puedes cambiarlo todo en Táctica. Antes de cada partido te dejaré un informe del rival. Si quieres otro entrenador, en Club › Entrenador tienes el mercado de técnicos.`);
    bumpRevision(db);
  });
}

export type AdvanceMode = 'day' | 'match' | 'week';
export interface AdvanceResult {
  stop: 'match' | 'day' | 'season' | 'week';
  fixtureId?: number;
  played: number;
  date: string;
  results: string[];
}

/** Avanza el calendario. Se para antes de un partido tuyo (para jugarlo o simularlo) o al final de temporada. */
export function advance(db: Db, mode: AdvanceMode, onProgress?: (msg: string) => void): AdvanceResult {
  let played = 0;
  const results: string[] = [];
  const start = getUniverse(db)!;
  for (let guard = 0; guard < 400; guard++) {
    const u = getUniverse(db)!;
    if (seasonFinished(db, u)) {
      return { stop: 'season', played, date: dayLabel(u.season, u.day, true), results };
    }
    const next = nextEventDay(db, u);
    if (next === null) {
      // tras el play-off: días hasta el cierre
      db.exec('UPDATE universe SET day = ?', [Math.max(u.day, SEASON_END_DAY)]);
      afterMatchDay(db, u.day);
      if (seasonFinished(db, getUniverse(db)!)) return { stop: 'season', played, date: dayLabel(u.season, u.day, true), results };
      continue;
    }
    if (mode === 'week' && next - start.day > 7 && played > 0) return { stop: 'week', played, date: dayLabel(u.season, u.day, true), results };
    const mine = userFixtureOn(db, u, next);
    if (next > u.day) {
      transaction(db, () => {
        dailyUpdate(db, u.day, next);
        db.exec('UPDATE universe SET day = ?', [next]);
      });
    }
    if (mine) return { stop: 'match', fixtureId: mine.id, played, date: dayLabel(u.season, next, true), results };
    onProgress?.(`Jugando ${dayLabel(u.season, next, true)}…`);
    const rep = playDay(db, next, true);
    afterMatchDay(db, next);
    played += rep.played;
    if (mode === 'day') return { stop: 'day', played, date: rep.date, results };
  }
  const u = getUniverse(db)!;
  return { stop: 'day', played, date: dayLabel(u.season, u.day, true), results };
}

/** Simula tu partido de hoy (el banquillo hace los cambios) y el resto de la jornada. */
export function simulateMine(db: Db): { fixtureId: number | null } {
  const u = getUniverse(db)!;
  const f = userFixtureOn(db, u, u.day);
  const rep = playDay(db, u.day, false);
  afterMatchDay(db, u.day);
  bumpRevision(db);
  return { fixtureId: rep.userResult?.fixtureId ?? f?.id ?? null };
}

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
  return {
    fixture: f, home: t.home, away: t.away, knockout: isKnockout(f), neutral: f.comp_id === 3 && f.round === 6, userSide, changes: t.changes,
    label: f.label ?? `Jornada ${f.round}`, stadium: f.comp_id === 3 && f.round === 6 ? 'La Cartuja (Sevilla)' : hc.stadium, delegate,
    assistant: c.assistant ? JSON.parse(c.assistant) : null,
    calibration: getWorld(db).mode,
    notCalled: matchRest(db, new Set((userSide === 0 ? t.home : t.away).squad.map((p) => p.id))),
    capacity: hc.capacity, night: (f.seed >>> 3) % 5 < 3,
    coaches: [coachOf(db, f.home_id)?.name ?? null, coachOf(db, f.away_id)?.name ?? null],
  };
}

function matchRest(db: Db, called: Set<number>) {
  return tacticScreen(db).players.filter((p) => !called.has(p.id)).sort((a, b) => b.ovr - a.ovr);
}

/** Guarda el partido jugado en directo y juega el resto de la jornada. */
export function saveLive(db: Db, fixtureId: number, r: MatchResult) {
  const f = db.rows<FixtureRow>('SELECT * FROM fixture WHERE id = ?', [fixtureId])[0]!;
  if (f.played) return;
  transaction(db, () => {
    saveResult(db, f, r, true);
    resultNews(db, f, r, getClub(db, f.home_id).name, getClub(db, f.away_id).name);
  });
  playDay(db, f.day, true);
  afterMatchDay(db, f.day);
  bumpRevision(db);
}

export function saveTactic(db: Db, t: Tactic) {
  const u = getUniverse(db)!;
  db.exec('UPDATE club SET tactic = ? WHERE id = ?', [JSON.stringify(t), u.user_club_id]);
}

export function tacticScreen(db: Db) {
  const u = getUniverse(db)!;
  const r = readyTactic(db, u.user_club_id!, undefined, true);
  const rows = clubPlayers(db, u.user_club_id!);
  return {
    tactic: r.tactic,
    kit: kitsOf(getClub(db, u.user_club_id!)).home,
    changes: r.changes,
    players: rows.map((p) => ({ ...toSquad(p), name: p.name, shirt: p.shirt, morale: p.morale, form: p.form, injury: p.injury_days, ban: p.ban, age: u.season - p.birth_year, height: p.height })),
  };
}

export function nextSeason(db: Db): string[] {
  const notes = endSeason(db);
  const u = getUniverse(db)!;
  if (u.user_club_id) {
    // la táctica del usuario se revisa (se van jugadores)
    const t = suggestTactic(db, u.user_club_id);
    const old = getClub(db, u.user_club_id).tactic;
    if (old) {
      const o = JSON.parse(old) as Tactic;
      t.formation = o.formation;
      t.instr = o.instr;
    }
    db.exec('UPDATE club SET tactic = ? WHERE id = ?', [JSON.stringify(old ? { ...JSON.parse(old), slots: JSON.parse(old).slots.map((s: { pid: number | null }) => ({ ...s, pid: null })) } : t), u.user_club_id]);
  }
  return notes;
}

export function setDelegate(db: Db, v: string) {
  setSetting(db, 'delegate', v);
}
export { suggestTactic };
