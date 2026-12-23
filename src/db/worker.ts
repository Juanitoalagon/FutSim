/// <reference lib="webworker" />
/**
 * Hilo de datos: aquí vive la base de datos (SQLite en el almacenamiento privado del navegador).
 * La interfaz solo envía mensajes con una operación y sus argumentos.
 */
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { buildSave, readSave } from '../core/savefile';
import { APP_VERSION, ENGINE_VERSION, TABLES, getSetting, migrate, schemaVersion, setSetting, type Db } from '../core/schema';
import { getUniverse } from '../core/season';
import * as G from '../core/game';
import * as Q from '../core/queries';
import * as M from '../core/market';
import { importPlayers, parseImportFile } from '../core/importer';
import { createRealUniverse, parseSquadsFile, summarizeSquads, type SquadsFile } from '../core/realworld';
import { hireCoach } from '../core/coach';
import { dayLabel } from '../core/world';
import type { MatchResult } from '../core/engine';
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
    void navigator.storage?.persist?.().catch(() => {});
  }
  return status();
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

async function exportSave(mark = true): Promise<{ bytes: Uint8Array; name: string }> {
  const u = getUniverse(db);
  if (!u) throw new Error('No hay partida que exportar.');
  if (mark) setSetting(db, 'lastExport', new Date().toISOString());
  const dbBytes: Uint8Array = mode === 'opfs' ? pool.exportFile(MAIN) : sqlite3.capi.sqlite3_js_db_export(raw.pointer);
  const tables: Record<string, number> = {};
  for (const t of TABLES) tables[t] = Number(db.rows<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`)[0]!.n);
  const bytes = await buildSave(dbBytes, { schemaVersion: schemaVersion(db), engineVersion: ENGINE_VERSION, universeId: u.id, universeName: u.name, revision: Number(getSetting(db, 'revision') ?? '0'), gameSeason: u.season, gameDay: u.day, tables });
  const club = u.user_club_id ? (db.rows<{ short: string }>('SELECT short FROM club WHERE id = ?', [u.user_club_id])[0]?.short ?? '') : '';
  return { bytes, name: `futsim-${club}-${u.season}-${new Date().toISOString().slice(0, 10)}.futsim` };
}

/** Copia de la partida en este dispositivo. Las automáticas se renuevan solas (quedan las 3 últimas). */
async function saveSlot(name: string, auto: boolean): Promise<Omit<SlotRow, 'bytes'>[]> {
  const { bytes } = await exportSave(false);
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
async function saveBase(text: string) {
  try {
    const dir = await baseDir();
    const fh = await dir.getFileHandle(BASE_FILE, { create: true });
    const w = await (fh as any).createWritable();
    await w.write(text);
    await w.close();
  } catch {
    /* sin copia: no pasa nada */
  }
}
async function loadBase(): Promise<string | null> {
  try {
    const dir = await baseDir();
    const fh = await dir.getFileHandle(BASE_FILE);
    return await (await fh.getFile()).text();
  } catch {
    return null;
  }
}

const ops: Record<string, (a: any) => unknown> = {
  init: () => init(),
  status: () => status(),
  newGame: (a: { seed?: number; name?: string }) => {
    G.newGame(db, a?.seed ?? Math.floor(Math.random() * 2 ** 31), a?.name);
    return status();
  },
  clubs: () => Q.clubList(db),
  chooseClub: (a: { clubId: number }) => G.chooseClub(db, a.clubId),
  home: () => Q.home(db),
  advance: (a: { mode: G.AdvanceMode }) => G.advance(db, a.mode, (msg) => postMessage({ event: 'progress', progress: { msg } })),
  simulateMine: () => G.simulateMine(db),
  prepareLive: (a: { fixtureId: number }) => G.prepareLive(db, a.fixtureId),
  saveLive: (a: { fixtureId: number; result: MatchResult }) => G.saveLive(db, a.fixtureId, a.result),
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
  cup: () => Q.cupView(db),
  news: () => Q.news(db),
  search: (a: Parameters<typeof Q.searchPlayers>[1]) => Q.searchPlayers(db, a),
  offers: () => Q.offers(db),
  transfers: () => Q.transfers(db),
  clubInfo: (a: { id: number }) => Q.clubInfo(db, a.id),
  buy: (a: { pid: number; fee: number; wage: number; years: number }) => M.buyPlayer(db, a.pid, a.fee, a.wage, a.years),
  acceptOffer: (a: { id: number; accept: boolean }) => M.acceptOffer(db, a.id, a.accept),
  release: (a: { pid: number }) => M.releasePlayer(db, a.pid),
  renew: (a: { pid: number; wage: number; years: number }) => M.renew(db, a.pid, a.wage, a.years),
  setListed: (a: { pid: number; listed: boolean }) => M.setListed(db, a.pid, a.listed),
  setDelegate: (a: { v: string }) => G.setDelegate(db, a.v),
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
    squads = parseSquadsFile(text);
    if (a?.text) await saveBase(a.text);
    return summarizeSquads(squads);
  },
  createReal: async (a: { country: string; seed?: number; name?: string }) => {
    if (!squads) {
      const text = await loadBase();
      if (!text) throw new Error('Primero elige el archivo de plantillas.');
      squads = parseSquadsFile(text);
    }
    const r = createRealUniverse(db, squads, a.seed ?? Math.floor(Math.random() * 2 ** 31), { country: a.country, name: a.name });
    G.setDelegate(db, 'none');
    return { ...r, status: status() };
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
    return status();
  },
  wipe: () => {
    for (const t of ['pmatch', 'fixture', 'news', 'transfer', 'history', 'ptrend', 'offer', 'coach', 'player', 'club', 'competition', 'universe', 'settings']) db.exec(`DELETE FROM ${t}`);
    db.exec('VACUUM');
    return status();
  },
};

const WRITES = new Set(['newGame', 'chooseClub', 'advance', 'simulateMine', 'saveLive', 'saveTactic', 'buy', 'acceptOffer', 'release', 'renew', 'setListed', 'setDelegate', 'nextSeason', 'importApply', 'createReal', 'hireCoach', 'news', 'wipe']);
self.onmessage = async (ev: MessageEvent) => {
  const { id, op, args } = ev.data;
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
    // copia automática después de cada partido tuyo
    if (op === 'saveLive' || op === 'simulateMine') await saveSlot('', true).catch(() => {});
  } catch (e) {
    postMessage({ id, ok: false, error: (e as Error).message ?? String(e) });
  }
};
