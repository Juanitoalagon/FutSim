/// <reference lib="webworker" />
/**
 * Hilo de datos: aquí vive la base de datos (SQLite en el almacenamiento privado del navegador).
 * La interfaz solo envía mensajes con una operación y sus argumentos.
 */
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { buildSave, readSave } from '../core/savefile';
import { APP_VERSION, ENGINE_VERSION, TABLES, getSetting, migrate, schemaVersion, setSetting, transaction, type Db } from '../core/schema';
import { getUniverse } from '../core/season';
import * as G from '../core/game';
import * as D from '../core/shirts';
import { upgrade23 } from '../core/upgrade23';
import { WORLD, buildWorldCups, ensureWorldClubs } from '../core/worldclubs';
import { expandWorld, mergeExtra, parseExtra, type ExtraFile } from '../core/expand';
import * as Q from '../core/queries';
import * as M from '../core/market';
import { importPlayers, parseImportFile } from '../core/importer';
import { mendNames, refreshKits } from '../core/kitfix';
import { buildEurope } from '../core/europe';
import { addNews } from '../core/news';
import { euroSpots, getWorld } from '../core/worldcfg';
import { createRealUniverse, fitWages, parseSquadsFile, summarizeSquads, withLeagues, type SquadsFile } from '../core/realworld';
import { hireCoach } from '../core/coach';
import * as C from '../core/career';
import * as Y from '../core/youth';
import * as F from '../core/finance';
import { type NewClub, createClub } from '../core/myclub';
import { storeXIs } from '../core/realxi';
import { Rng, mixSeed } from '../core/rng';
import { dayLabel } from '../core/world';
import type { MatchResult } from '../core/engine';
import type { MatchJob } from '../core/simjob';
import { playAll } from './simpool';
import type { Tactic } from '../core/tactics';
import { wrapDb } from './adapter';
import { type SlotRow, delSlot, getFile, getSlot, listSlots, putFile, putSlot } from './idb';
import type { Status } from './protocol';

const MAIN = '/universe.sqlite';
/* eslint-disable @typescript-eslint/no-explicit-any */
let sqlite3: any;
let pool: any;
let raw: any;
let db: Db;
/** opfs: archivo privado del navegador · idb: partida en memoria que se copia a IndexedDB tras cada cambio. */
let mode: 'opfs' | 'idb' = 'opfs';
let released = false;
let lastSaved = 0;
let saveError: string | null = null;

function openMain(bytes?: Uint8Array) {
  if (mode === 'opfs') {
    raw = new pool.OpfsSAHPoolDb(MAIN);
  } else {
    raw = new sqlite3.oo1.DB(':memory:', 'c');
    if (bytes && bytes.length) {
      const p = sqlite3.wasm.allocFromTypedArray(bytes);
      const rc = sqlite3.capi.sqlite3_deserialize(raw.pointer, 'main', p, bytes.length, bytes.length, sqlite3.capi.SQLITE_DESERIALIZE_FREEONCLOSE | sqlite3.capi.SQLITE_DESERIALIZE_RESIZEABLE);
      raw.checkRc(rc);
    }
  }
  db = wrapDb(raw);
  db.exec('PRAGMA cache_size = -32000');
  db.exec('PRAGMA temp_store = MEMORY');
  if (mode === 'opfs') db.rows('PRAGMA journal_mode = PERSIST');
  db.exec('PRAGMA synchronous = NORMAL');
  migrate(db);
  // retoques a partidas de versiones anteriores
  const u = getUniverse(db);
  if (u && !getSetting(db, 'v13')) {
    try {
      transaction(db, () => {
        refreshKits(db);
        mendNames(db);
        if (u.real_data) fitWages(db);
        // Europa: esta misma temporada si aún no ha llegado su primera jornada; si no, a partir de la siguiente
        const has = db.rows('SELECT 1 FROM fixture WHERE season = ? AND comp_id = 10 LIMIT 1', [u.season]).length > 0;
        if (!has && u.day < 38) for (const n of buildEurope(db, u.season, u.seed, u.user_club_id)) addNews(db, 'europa', n, 'Está en Competición › Europa.');
        else if (!has && euroSpots(getWorld(db).country)[0]) addNews(db, 'europa', 'La próxima temporada, Europa', 'Champions, Europa League y Conference empiezan el curso que viene: las plazas saldrán de cómo acabe la liga.');
        setSetting(db, 'v13', '1');
      });
    } catch { /* no es imprescindible */ }
  }
}

/* Solo una pestaña puede tener la partida abierta: la nueva se la pide a la anterior. */
const chan = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('futsim');
const me = Math.random().toString(36).slice(2);
if (chan) chan.onmessage = (ev) => {
  const m = ev.data as { t: string; from: string };
  if (m.from === me || m.t !== 'soltar' || released || !raw) return;
  released = true;
  try {
    raw.close();
    pool?.pauseVfs?.();
  } catch { /* ya estaba cerrada */ }
  raw = null;
  postMessage({ event: 'released' });
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

let starting: Promise<void> | null = null;
async function start() {
  sqlite3 ??= await sqlite3InitModule();
  let err: Error | null = null;
  const hasOpfs = typeof navigator !== 'undefined' && !!navigator.storage?.getDirectory && 'createSyncAccessHandle' in ((globalThis as any).FileSystemFileHandle?.prototype ?? {});
  if (hasOpfs) {
    for (let k = 0; k < 9; k++) {
      try {
        if (pool) await pool.unpauseVfs();
        else pool = await sqlite3.installOpfsSAHPoolVfs({ name: 'fm-pool', initialCapacity: 8, forceReinitIfPreviouslyFailed: true });
        mode = 'opfs';
        openMain();
        released = false;
        lastSaved = Date.now();
        return;
      } catch (e) {
        err = e as Error;
        // otra pestaña (o la app instalada) la tiene: que la suelte
        chan?.postMessage({ t: 'soltar', from: me });
        await wait(150 + k * 130);
      }
    }
    // hay almacén pero sigue ocupado: mejor avisar que abrir una partida vacía
    if (/Access Handle|NoModificationAllowed|another open/i.test(err?.message ?? '')) throw new Error('La partida está abierta en otra pestaña o en la app instalada. Ciérrala y vuelve a intentarlo.');
  }
  mode = 'idb';
  try {
    openMain(await getFile(MAIN));
    released = false;
    lastSaved = Date.now();
  } catch (e) {
    throw new Error(`Este navegador no deja guardar datos (${err?.message ?? (e as Error).message}). Prueba con Chrome y sin modo incógnito.`);
  }
}
async function init(): Promise<Status> {
  if (!raw) {
    starting ??= start().finally(() => { starting = null; });
    await starting;
    await upgrade2();
    fix201();
    await upgrade21();
    await upgradeTo23();
    await upgradeTo24(); await upgradeTo25(); await upgradeTo26();
    void navigator.storage?.persist?.().catch(() => {});
  }
  return status();
}
/** Arreglos de la 2.0.1 en partidas ya empezadas (se pueden repetir sin que pase nada): nombres con un número detrás y porteros inventados demasiado bajos. */
function fix201() {
  try {
    if (!getUniverse(db)) return;
    transaction(db, () => {
      for (const t of ['player', 'prospect']) db.exec(`UPDATE ${t} SET name = rtrim(name, '0123456789 '), short = rtrim(short, '0123456789 ') WHERE name GLOB '* [0-9]*' ${t === 'player' ? "AND origin != 'real'" : ''}`);
      db.exec("UPDATE player SET height = height + 5 WHERE positions LIKE 'GK%' AND height < 182 AND origin != 'real'");
      db.exec("UPDATE prospect SET data = json_set(data, '$.height', json_extract(data, '$.height') + 5) WHERE positions LIKE 'GK%' AND json_extract(data, '$.height') < 182");
    });
  } catch (e) { console.warn('arreglos 2.0.1', e); }
}

/** Partidas de antes de la 2.0: once real de cada club (si el archivo de plantillas sigue en el móvil), cantera y descartes. */
async function upgrade2() {
  const u = getUniverse(db);
  if (!u?.user_club_id || getSetting(db, 'v20')) return;
  try {
    if (u.real_data && !db.rows('SELECT 1 FROM club WHERE xi IS NOT NULL LIMIT 1').length) {
      const text = await loadBase();
      if (text) {
        const sq = parseSquadsFile(text);
        transaction(db, () => {
          storeXIs(db, sq.clubs);
          // los contratos del archivo se leían con un año de más (los tuyos se quedan como estaban)
          for (const p of sq.players) if (p.until && p.until > u.season) db.exec("UPDATE player SET contract_end = ? WHERE origin = 'real' AND ext_id = ? AND contract_end = ? AND COALESCE(club_id, -1) != ?", [p.until - 1, String(p.id), p.until, u.user_club_id]);
        });
      }
    }
    transaction(db, () => {
      C.ensureAcademy(db);
      if (!getSetting(db, 'surplus0')) { M.markSurplus(db, new Rng(mixSeed(u.seed, 31337)), u.user_club_id); setSetting(db, 'surplus0', '1'); }
      addNews(db, 'club', 'Novedades de la versión 2', 'Cantera, entrenamiento, cansancio, economía, seguimiento de jugadores y fichajes para la próxima temporada. Lo tienes en Club y en Mercado. Antes de cada partido, tu entrenador puede prepararlo contra ese rival.');
      setSetting(db, 'v20', '1');
    });
    await flushIdb();
  } catch { /* no es imprescindible: la partida sigue igual */ }
}
/** Partidas de antes de la 2.1: la cantera se completa con un chaval de cada puesto y se cuentan las novedades. */
async function upgrade21() {
  const u = getUniverse(db);
  if (!u?.user_club_id || getSetting(db, 'v21')) return;
  try {
    transaction(db, () => {
      C.ensureAcademy(db);
      Y.fillAcademy(db, u.season, new Rng(mixSeed(u.seed, 2100 + u.season)));
      const t = C.trainPlan(db);
      if (t.intensity === 2) C.setTrainPlan(db, { ...t, intensity: 0 });
      addNews(db, 'club', 'Novedades de la versión 2.1', 'Planes rápidos y cambios de táctica durante el partido, formas con balón y sin él, tiros con efecto, torneos de fútbol 7 y fichajes para la cantera, entrenamiento automático según los minutos, negociaciones con contraofertas y precio de entrada automático.');
      setSetting(db, 'v21', '1');
    });
    await flushIdb();
  } catch { /* la partida sigue igual */ }
}
/** Partidas de antes de la 2.3: tercera categoría, supercopas, parones y selecciones. */
async function upgradeTo23() {
  const u = getUniverse(db);
  if (!u?.user_club_id || getSetting(db, 'v23')) return;
  try {
    say('Poniendo la partida al día…');
    const text = u.real_data ? await loadBase() : null;
    let sq: SquadsFile | null = null;
    try { if (text) sq = parseSquadsFile(text); } catch { /* sin archivo */ }
    transaction(db, () => { upgrade23(db, sq); setSetting(db, 'v23', '1'); });
    await flushIdb();
  } catch (e) { console.warn('paso a la 2.3', e); }
}
/** Partidas de antes de la 2.6: igual, solo el aviso. */
async function upgradeTo26() {
  const u = getUniverse(db);
  if (!u?.user_club_id || getSetting(db, 'v26')) return;
  try {
    transaction(db, () => {
      addNews(db, 'club', 'Novedades de la versión 2.6', 'Jugadores a escala real, once cámaras para ver el partido, lluvia y nieve que cambian el juego, el doble de formaciones, seis planes rápidos nuevos y media que sube en el rol que mejor le va a cada uno.');
      setSetting(db, 'v26', '1');
    });
    await flushIdb();
  } catch { /* la partida sigue igual */ }
}
/** Partidas de antes de la 2.5: no cambia nada de lo jugado, solo se cuenta lo nuevo. */
async function upgradeTo25() {
  const u = getUniverse(db);
  if (!u?.user_club_id || getSetting(db, 'v25')) return;
  try {
    transaction(db, () => {
      addNews(db, 'club', 'Novedades de la versión 2.5', 'Partidos en 3D, estadio del club en 3D con tienda, bares y accesos, ojeadores por el mundo, tácticas guardadas, gente interesada en venir y un entrenador que cambia de dibujo, usa los cambios y reacciona.');
      setSetting(db, 'v25', '1');
    });
    await flushIdb();
  } catch { /* la partida sigue igual */ }
}
/** Partidas de antes de la 2.4: clubes de otros continentes, Intercontinental y Mundial de Clubes. */
async function upgradeTo24() {
  const u = getUniverse(db);
  if (!u?.user_club_id || db.rows('SELECT 1 FROM competition WHERE id = ?', [WORLD]).length) return;
  try {
    say('Poniendo la partida al día…');
    transaction(db, () => {
      ensureWorldClubs(db, u.season, u.seed);
      buildWorldCups(db, u.season, u.seed, u.day);
      addNews(db, 'club', 'Novedades de la versión 2.4', 'Copa Intercontinental cada diciembre y Mundial de Clubes en junio de 2029, y luego cada cuatro años. En Club › Datos puedes añadir el archivo con más ligas y jugadores reales a esta misma partida.');
    });
    await flushIdb();
  } catch (e) { console.warn('paso a la 2.4', e); }
}
/** En modo IndexedDB hay que copiar la partida entera después de cada operación que la cambie. */
let flushT = 0;
async function flushIdb() {
  if (mode !== 'idb' || !raw) return;
  try {
    await putFile(MAIN, sqlite3.capi.sqlite3_js_db_export(raw.pointer));
    lastSaved = Date.now();
    saveError = null;
  } catch (e) {
    saveError = (e as Error).message;
  }
}

function dbSize(d: Db): number {
  const pc = Number(d.rows<{ page_count: number }>('PRAGMA page_count')[0]!.page_count);
  const ps = Number(d.rows<{ page_size: number }>('PRAGMA page_size')[0]!.page_size);
  return pc * ps;
}
function status(): Status {
  return { appVersion: APP_VERSION, schemaVersion: schemaVersion(db), universe: getUniverse(db), revision: Number(getSetting(db, 'revision') ?? '0'), sizeBytes: dbSize(db), lastExport: getSetting(db, 'lastExport') };
}

async function replaceMain(bytes: Uint8Array) {
  raw.close();
  if (mode === 'opfs') {
    pool.unlink(MAIN);
    await pool.importDb(MAIN, bytes);
    openMain();
  } else {
    openMain(bytes);
    await flushIdb();
  }
}

async function exportSave(mark = true, level: 1 | 6 = 6): Promise<{ bytes: Uint8Array; name: string }> {
  const u = getUniverse(db);
  if (!u) throw new Error('No hay partida que exportar.');
  if (mark) setSetting(db, 'lastExport', new Date().toISOString());
  const dbBytes: Uint8Array = mode === 'opfs' ? pool.exportFile(MAIN) : sqlite3.capi.sqlite3_js_db_export(raw.pointer);
  const tables: Record<string, number> = {};
  for (const t of TABLES) tables[t] = Number(db.rows<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`)[0]!.n);
  const bytes = await buildSave(dbBytes, { schemaVersion: schemaVersion(db), engineVersion: ENGINE_VERSION, universeId: u.id, universeName: u.name, revision: Number(getSetting(db, 'revision') ?? '0'), gameSeason: u.season, gameDay: u.day, tables }, level);
  const club = u.user_club_id ? (db.rows<{ short: string }>('SELECT short FROM club WHERE id = ?', [u.user_club_id])[0]?.short ?? '') : '';
  return { bytes, name: `futsim-${club}-${u.season}-${new Date().toISOString().slice(0, 10)}.futsim` };
}

/** Copia de la partida en este dispositivo. Las automáticas se renuevan solas (quedan las 3 últimas). */
async function saveSlot(name: string, auto: boolean): Promise<Omit<SlotRow, 'bytes'>[]> {
  const { bytes } = await exportSave(false, auto ? 1 : 6);
  const u = getUniverse(db)!;
  const club = u.user_club_id ? (db.rows<{ name: string }>('SELECT name FROM club WHERE id = ?', [u.user_club_id])[0]?.name ?? '') : '';
  await putSlot({ id: `${Date.now()}`, name: name || `${club} · ${dayLabel(u.season, u.day, true)}`, at: Date.now(), auto, size: bytes.length, bytes });
  const all = await listSlots();
  for (const old of all.filter((s) => s.auto).slice(3)) await delSlot(old.id);
  return listSlots();
}

/* Base de datos real (archivo de plantillas): se guarda una copia en el dispositivo para no tener que elegirla cada vez. */
let squads: SquadsFile | null = null;
const BASE_FILE = 'futsim-base.json';
async function baseDir() {
  return await navigator.storage.getDirectory();
}
const EXTRA_FILE = 'futsim-extra.json';
async function saveBase(text: string, name = BASE_FILE) {
  try {
    const dir = await baseDir();
    const fh = await dir.getFileHandle(name, { create: true });
    const w = await (fh as any).createWritable();
    await w.write(text);
    await w.close();
  } catch {
    /* sin copia: no pasa nada */
  }
}
async function loadExtra(): Promise<ExtraFile | null> {
  const t = await loadBase(EXTRA_FILE);
  try { return t ? parseExtra(t) : null; } catch { return null; }
}
async function loadBase(name = BASE_FILE): Promise<string | null> {
  try {
    const dir = await baseDir();
    const fh = await dir.getFileHandle(name);
    return await (await fh.getFile()).text();
  } catch {
    return null;
  }
}

const say = (msg: string) => postMessage({ event: 'progress', progress: { msg } });
/** Juega un proceso por jornadas, repartiendo los partidos entre los hilos. */
async function drivePool<T>(g: Generator<MatchJob[], T, MatchResult[]>, what = 'Jugando'): Promise<T> {
  let last = what;
  const it = { say: (m: string) => { last = m; say(m); } };
  progressTo = it.say;
  let s = g.next();
  while (!s.done) {
    const jobs = s.value;
    let shown = 0;
    const res = await playAll(jobs, (d, n) => {
      const now = Date.now();
      if (n > 3 && now - shown > 90) { shown = now; say(`${last.replace(/…$/, '')} · ${d} de ${n}`); }
    });
    if (!raw) throw new Error('La partida está abierta en otra pestaña.');
    s = g.next(res);
  }
  return s.value;
}
let progressTo: (m: string) => void = say;

const ops: Record<string, (a: any) => unknown> = {
  init: () => init(),
  status: () => status(),
  newGame: (a: { seed?: number; name?: string }) => {
    G.newGame(db, a?.seed ?? Math.floor(Math.random() * 2 ** 31), a?.name);
    setSetting(db, 'v13', '1');
    setSetting(db, 'v20', '1');
    setSetting(db, 'v21', '1');
    setSetting(db, 'v23', '1');
    setSetting(db, 'v25', '1');
    return status();
  },
  clubs: () => Q.clubList(db),
  chooseClub: (a: { clubId: number }) => G.chooseClub(db, a.clubId),
  home: () => Q.home(db),
  advance: (a: { mode: G.AdvanceMode }) => drivePool(G.advanceG(db, a.mode, (msg) => progressTo(msg))),
  simulateMine: () => drivePool(G.simulateMineG(db), 'Jugando la jornada'),
  prepareLive: (a: { fixtureId: number }) => G.prepareLive(db, a.fixtureId),
  saveLive: (a: { fixtureId: number; result: MatchResult }) => drivePool(G.saveLiveG(db, a.fixtureId, a.result), 'Jugando el resto de la jornada'),
  tacticScreen: () => G.tacticScreen(db),
  saveTactic: (a: { tactic: Tactic }) => G.saveTactic(db, a.tactic),
  suggestTactic: (a: { formation?: string }) => G.suggestTactic(db, getUniverse(db)!.user_club_id!, a?.formation),
  squad: (a: { clubId: number }) => Q.squad(db, a.clubId),
  player: (a: { id: number }) => Q.playerDetail(db, a.id),
  table: (a: { comp: number; season?: number }) => Q.table(db, a.comp, a.season),
  results: (a: { comp: number; round: number | null }) => Q.results(db, a.comp, a.round),
  calendar: (a: { clubId: number }) => Q.calendar(db, a.clubId),
  leaders: (a: { comp: number; stat: string }) => Q.leaders(db, a.comp, a.stat),
  teamStats: (a: { comp: number }) => Q.teamStats(db, a.comp),
  match: (a: { id: number }) => Q.matchDetail(db, a.id),
  cup: (a: { comp?: number }) => Q.cupView(db, a?.comp ?? 3),
  cups: () => Q.cupsView(db),
  nations: (a: { comp?: string | null; code?: string | null }) => Q.nationsView(db, a?.comp ?? null, a?.code ?? null),
  clubHistory: (a: { id?: number }) => Q.clubHistory(db, a?.id),
  shirts: () => D.shirtBoard(db),
  setShirt: (a: { pid: number; n: number }) => D.setShirt(db, a.pid, a.n),
  tidyShirts: () => D.tidyShirts(db),
  setShirtsAuto: (a: { v: boolean }) => D.setShirtsAuto(db, a.v),
  bracket: (a: { comp: number }) => Q.euroBracket(db, a.comp),
  bestXI: (a: { comp: number; round: number | null }) => Q.bestXI(db, a.comp, a.round),
  loanOut: (a: { pid: number; clubId: number }) => M.loanOut(db, a.pid, a.clubId),
  loanIn: (a: { pid: number; option?: boolean }) => M.loanIn(db, a.pid, !!a.option),
  useOption: (a: { pid: number }) => M.useOption(db, a.pid),
  recallLoan: (a: { pid: number }) => M.recallLoan(db, a.pid),
  preSign: (a: { pid: number; wage: number; years: number }) => M.preSign(db, a.pid, a.wage, a.years),
  toggleWatch: (a: { pid: number }) => M.toggleWatch(db, a.pid),
  watchList: () => Q.watchList(db),
  loans: () => Q.loans(db),
  academy: () => Q.academy(db),
  recap: () => Q.recap(db),
  promote: (a: { id: number }) => C.promote(db, a.id),
  dropProspect: (a: { id: number }) => C.dropProspect(db, a.id),
  training: () => Q.training(db),
  setTraining: (a: C.TrainPlan) => C.setTrainPlan(db, a),
  setPlayerTrain: (a: { pid: number; k: string | null }) => C.setPlayerTrain(db, a.pid, a.k),
  decide: (a: { id: number; k: string }) => C.decide(db, a.id, a.k),
  finance: () => F.financeView(db),
  setTicket: (a: { v: number }) => { F.setTicketAuto(db, false); F.setTicket(db, a.v); },
  setTicketAuto: (a: { v: boolean }) => { if (!a.v) F.setTicket(db, 1); F.setTicketAuto(db, a.v); },
  counterOffer: (a: { id: number; fee: number }) => M.counterOffer(db, a.id, a.fee),
  setNoSell: (a: { pid: number; v: boolean }) => M.setNoSell(db, a.pid, a.v),
  setEffort: (a: { pid: number; v: C.Effort | null }) => C.setEffort(db, a.pid, a.v),
  youthTargets: (a: { pos?: string }) => { if (a?.pos !== undefined) setSetting(db, 'youthpos', a.pos); return Q.youthTargets(db); },
  signYouth: (a: { name: string }) => Y.signYouth(db, a.name),
  scouts: () => Q.scouts(db),
  sendScout: (a: { region: string; pos: string; role: string }) => Y.sendScout(db, a.region, a.pos, a.role),
  interested: () => Q.interested(db),
  setF7Call: (a: { ids: number[] | null }) => Y.setF7Call(db, a.ids),
  upgradeFacility: (a: { k: C.Facility }) => F.upgradeFacility(db, a.k),
  expandStadium: () => F.expandStadium(db),
  coachPlan: () => G.coachPlan(db),
  savePreset: (a: { name: string; tactic: Tactic }) => G.savePreset(db, a.name, a.tactic),
  dropPreset: (a: { name: string }) => G.dropPreset(db, a.name),
  createClub: (a: NewClub) => createClub(db, a),
  news: () => Q.news(db),
  search: (a: Parameters<typeof Q.searchPlayers>[1]) => Q.searchPlayers(db, a),
  recommended: (a: { at?: Parameters<typeof Q.recommended>[1]; role?: string }) => Q.recommended(db, a?.at ?? null, a?.role ?? null),
  money: () => Q.moneyOf(db),
  offers: () => Q.offers(db),
  transfers: () => Q.transfers(db),
  clubInfo: (a: { id: number }) => Q.clubInfo(db, a.id),
  buy: (a: { pid: number; fee: number; wage: number; years: number }) => M.buyPlayer(db, a.pid, a.fee, a.wage, a.years),
  acceptOffer: (a: { id: number; accept: boolean }) => M.acceptOffer(db, a.id, a.accept),
  release: (a: { pid: number }) => M.releasePlayer(db, a.pid),
  renew: (a: { pid: number; wage: number; years: number }) => M.renew(db, a.pid, a.wage, a.years),
  setListed: (a: { pid: number; listed: boolean }) => M.setListed(db, a.pid, a.listed),
  setDelegate: (a: { v: string }) => G.setDelegate(db, a.v),
  setClima: (a: { v: boolean }) => G.setClima(db, a.v),
  nextSeason: () => G.nextSeason(db),
  importPreview: (a: { text: string }) => importPlayers(db, parseImportFile(a.text), true),
  importApply: (a: { text: string }) => importPlayers(db, parseImportFile(a.text), false),
  exportSave: () => exportSave(),
  slots: () => listSlots(),
  saveSlot: (a: { name?: string; auto?: boolean }) => saveSlot(a?.name ?? '', !!a?.auto),
  loadSlot: async (a: { id: string }) => {
    const s = await getSlot(a.id);
    if (!s) throw new Error('Esa copia ya no está.');
    const { dbBytes } = await readSave(s.bytes);
    await replaceMain(dbBytes);
    // una copia puede venir de una versión anterior
    await upgrade2();
    fix201();
    await upgrade21();
    await upgradeTo23();
    await upgradeTo24(); await upgradeTo25(); await upgradeTo26();
    return status();
  },
  deleteSlot: async (a: { id: string }) => {
    await delSlot(a.id);
    return listSlots();
  },
  storage: async () => {
    const e = await navigator.storage?.estimate?.().catch(() => null);
    return { mode, saved: lastSaved, error: saveError, persisted: await navigator.storage?.persisted?.().catch(() => false), usage: e?.usage ?? null, quota: e?.quota ?? null };
  },
  takeOver: () => init(),
  squadsPreview: async (a: { text?: string }) => {
    const text = a?.text ?? (await loadBase());
    if (!text) return null;
    // el archivo adicional (más ligas) se guarda aparte del principal
    if (a?.text && text.slice(0, 200).includes('futsim-extra')) {
      await saveBase(JSON.stringify(mergeExtra(await loadExtra(), parseExtra(text))), EXTRA_FILE);
      const main = await loadBase();
      if (!main) throw new Error('Este es el archivo de más ligas: ya está guardado. Falta elegir también el principal, el de las plantillas.');
      squads = parseSquadsFile(main);
    } else {
      squads = parseSquadsFile(text);
      if (a?.text) await saveBase(a.text);
    }
    const x = await loadExtra();
    return { ...summarizeSquads(x ? withLeagues(squads, x) : squads), extra: x ? { clubs: x.clubs.length, players: x.players.length, third: x.third?.reduce((t, c) => t + c.players.length, 0) ?? 0 } : null };
  },
  createReal: async (a: { country: string; seed?: number; name?: string }) => {
    if (!squads) {
      const text = await loadBase();
      if (!text) throw new Error('Primero elige el archivo de plantillas.');
      squads = parseSquadsFile(text);
    }
    const r = createRealUniverse(db, squads, a.seed ?? Math.floor(Math.random() * 2 ** 31), { country: a.country, name: a.name }, await loadExtra());
    G.setDelegate(db, 'none');
    setSetting(db, 'v13', '1');
    setSetting(db, 'v20', '1');
    setSetting(db, 'v21', '1');
    setSetting(db, 'v23', '1');
    setSetting(db, 'v25', '1');
    return { ...r, status: status() };
  },
  extraInfo: async () => { const x = await loadExtra(); return x ? { clubs: x.clubs.length, players: x.players.length, third: x.third?.reduce((t, c) => t + c.players.length, 0) ?? 0, done: getSetting(db, 'extra') } : null; },
  addExtra: async (a: { text?: string }) => {
    const u = getUniverse(db);
    if (!u) throw new Error('No hay partida.');
    const x = a.text ? parseExtra(a.text) : await loadExtra();
    if (!x) throw new Error('Elige el archivo de más ligas.');
    say('Añadiendo ligas y jugadores…');
    const r = transaction(db, () => { const z = expandWorld(db, x, u.season, u.day, u.seed); setSetting(db, 'extra', x.extracted ?? 'sí'); return z; });
    if (a.text) await saveBase(JSON.stringify(mergeExtra(await loadExtra(), x)), EXTRA_FILE);
    return r;
  },
  forgetBase: async () => {
    squads = null;
    try {
      await (await baseDir()).removeEntry(BASE_FILE);
    } catch { /* no estaba */ }
    return true;
  },
  world: () => Q.worldInfo(db),
  coachMarket: () => Q.coachMarket(db),
  hireCoach: (a: { id: number }) => {
    const u = getUniverse(db)!;
    const r = hireCoach(db, u.user_club_id!, a.id, u.season);
    setSetting(db, 'revision', String(Number(getSetting(db, 'revision') ?? '0') + 1));
    return r;
  },
  importSave: async (a: { bytes: Uint8Array }) => {
    const { dbBytes } = await readSave(a.bytes);
    await replaceMain(dbBytes);
    // una copia puede venir de una versión anterior
    await upgrade2();
    fix201();
    await upgrade21();
    await upgradeTo23();
    await upgradeTo24(); await upgradeTo25(); await upgradeTo26();
    return status();
  },
  wipe: () => {
    for (const t of ['nfix', 'nstat', 'watch', 'ledger', 'devlog', 'prospect', 'decision', 'award', 'pseason', 'pmatch', 'fixture', 'news', 'transfer', 'history', 'ptrend', 'offer', 'coach', 'player', 'club', 'competition', 'universe', 'settings']) db.exec(`DELETE FROM ${t}`);
    db.exec('VACUUM');
    return status();
  },
};

const WRITES = new Set(['newGame', 'chooseClub', 'advance', 'simulateMine', 'saveLive', 'saveTactic', 'savePreset', 'dropPreset', 'sendScout', 'buy', 'acceptOffer', 'release', 'renew', 'setListed', 'setDelegate', 'setClima', 'nextSeason', 'importApply', 'createReal', 'hireCoach', 'news', 'wipe', 'loanOut', 'loanIn', 'useOption', 'recallLoan', 'preSign', 'toggleWatch', 'academy', 'promote', 'dropProspect', 'setTraining', 'setPlayerTrain', 'decide', 'setTicket', 'setTicketAuto', 'counterOffer', 'setNoSell', 'setEffort', 'youthTargets', 'signYouth', 'setF7Call', 'upgradeFacility', 'expandStadium', 'createClub', 'finance', 'setShirt', 'tidyShirts', 'setShirtsAuto', 'addExtra']);

/* Las operaciones van de una en una: mientras se juega una jornada, lo demás espera su turno. */
let queue: Promise<void> = Promise.resolve();
let waitingOps = 0;
let autoT = 0;
/** Copia automática tras tus partidos: cuando no hay nada que hacer, para no hacerte esperar. */
function autosaveSoon() {
  clearTimeout(autoT);
  autoT = self.setTimeout(() => {
    if (waitingOps) return autosaveSoon();
    queue = queue.then(async () => { if (raw && getUniverse(db)?.user_club_id) await saveSlot('', true).catch(() => {}); });
  }, 1800);
}
self.onmessage = (ev: MessageEvent) => {
  waitingOps++;
  queue = queue.then(() => handle(ev.data)).finally(() => { waitingOps--; });
};
async function handle({ id, op, args }: { id: number; op: string; args: unknown }) {
  try {
    if (op !== 'init' && op !== 'takeOver' && !raw) {
      if (released) throw new Error('La partida está abierta en otra pestaña.');
      await init();
    }
    const fn = ops[op];
    if (!fn) throw new Error(`Operación desconocida: ${op}`);
    const result = await fn(args);
    if (WRITES.has(op)) {
      lastSaved = Date.now();
      if (mode === 'idb') { clearTimeout(flushT); if (op === 'saveTactic') flushT = self.setTimeout(() => void flushIdb(), 700); else await flushIdb(); }
    }
    postMessage({ id, ok: true, result });
    if (op === 'saveLive' || op === 'simulateMine') autosaveSoon();
  } catch (e) {
    postMessage({ id, ok: false, error: (e as Error).message ?? String(e) });
  }
}
