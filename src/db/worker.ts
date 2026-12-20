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
import type { MatchResult } from '../core/engine';
import type { Tactic } from '../core/tactics';
import { wrapDb } from './adapter';
import type { Status } from './protocol';

const MAIN = '/universe.sqlite';
/* eslint-disable @typescript-eslint/no-explicit-any */
let pool: any;
let raw: any;
let db: Db;

function openMain() {
  raw = new pool.OpfsSAHPoolDb(MAIN);
  db = wrapDb(raw);
  db.exec('PRAGMA cache_size = -32000');
  db.exec('PRAGMA temp_store = MEMORY');
  db.rows('PRAGMA journal_mode = PERSIST');
  db.exec('PRAGMA synchronous = NORMAL');
  migrate(db);
}

async function init(): Promise<Status> {
  if (!pool) {
    const sqlite3: any = await sqlite3InitModule();
    try {
      pool = await sqlite3.installOpfsSAHPoolVfs({ name: 'fm-pool', initialCapacity: 8 });
    } catch (e) {
      throw new Error('Este navegador no permite guardar la partida en el dispositivo. Usa Chrome actualizado y cierra otras pestañas con la app abierta. Detalle: ' + (e as Error).message);
    }
    openMain();
  }
  return status();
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
  pool.unlink(MAIN);
  await pool.importDb(MAIN, bytes);
  openMain();
}

async function exportSave(): Promise<{ bytes: Uint8Array; name: string }> {
  const u = getUniverse(db);
  if (!u) throw new Error('No hay partida que exportar.');
  setSetting(db, 'lastExport', new Date().toISOString());
  const dbBytes: Uint8Array = pool.exportFile(MAIN);
  const tables: Record<string, number> = {};
  for (const t of TABLES) tables[t] = Number(db.rows<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`)[0]!.n);
  const bytes = await buildSave(dbBytes, { schemaVersion: schemaVersion(db), engineVersion: ENGINE_VERSION, universeId: u.id, universeName: u.name, revision: Number(getSetting(db, 'revision') ?? '0'), gameSeason: u.season, gameDay: u.day, tables });
  const club = u.user_club_id ? (db.rows<{ short: string }>('SELECT short FROM club WHERE id = ?', [u.user_club_id])[0]?.short ?? '') : '';
  return { bytes, name: `futsim-${club}-${u.season}-${new Date().toISOString().slice(0, 10)}.futsim` };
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

self.onmessage = async (ev: MessageEvent) => {
  const { id, op, args } = ev.data;
  try {
    if (op !== 'init' && !db) await init();
    const fn = ops[op];
    if (!fn) throw new Error(`Operación desconocida: ${op}`);
    const result = await fn(args);
    postMessage({ id, ok: true, result });
  } catch (e) {
    postMessage({ id, ok: false, error: (e as Error).message ?? String(e) });
  }
};
