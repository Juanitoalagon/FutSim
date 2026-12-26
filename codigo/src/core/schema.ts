import { ATTR_KEYS } from './attributes';

/**
 * Esquema de la base de datos y migraciones numeradas.
 * Regla: nunca se edita una migración ya publicada; se añade otra al final.
 */
export const APP_VERSION = '2.4.0';
export const FORMAT_VERSION = 1;
export const ENGINE_VERSION = '2.3.0';

export interface Stmt {
  run(bind: unknown[]): void;
  finalize(): void;
}
export interface Db {
  exec(sql: string, bind?: unknown[]): void;
  rows<T = Record<string, unknown>>(sql: string, bind?: unknown[]): T[];
  prepare(sql: string): Stmt;
}

const depth = new WeakMap<object, number>();
let spN = 0;
export function transaction<T>(db: Db, fn: () => T): T {
  const d = depth.get(db) ?? 0;
  const sp = d > 0 ? `sp${++spN}` : null;
  db.exec(sp ? `SAVEPOINT ${sp}` : 'BEGIN IMMEDIATE');
  depth.set(db, d + 1);
  try {
    const out = fn();
    db.exec(sp ? `RELEASE ${sp}` : 'COMMIT');
    return out;
  } catch (e) {
    db.exec(sp ? `ROLLBACK TO ${sp}` : 'ROLLBACK');
    if (sp) db.exec(`RELEASE ${sp}`);
    throw e;
  } finally {
    depth.set(db, d);
  }
}

const ATTR_COLS = ATTR_KEYS.map((k) => `${k} INTEGER NOT NULL DEFAULT 50`).join(', ');

export const MIGRATIONS: { version: number; name: string; sql: string }[] = [
  {
    version: 1,
    name: 'esquema inicial',
    sql: `
      CREATE TABLE universe (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, seed INTEGER NOT NULL, created_at TEXT NOT NULL,
        season INTEGER NOT NULL, day INTEGER NOT NULL, user_club_id INTEGER, real_data TEXT
      );
      CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at TEXT NOT NULL);
      CREATE TABLE competition (id INTEGER PRIMARY KEY, code TEXT NOT NULL, name TEXT NOT NULL, short TEXT NOT NULL, kind TEXT NOT NULL, tier INTEGER NOT NULL);
      CREATE TABLE club (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, full TEXT NOT NULL, short TEXT NOT NULL, city TEXT NOT NULL,
        stadium TEXT NOT NULL, capacity INTEGER NOT NULL, comp_id INTEGER NOT NULL, level INTEGER NOT NULL,
        budget INTEGER NOT NULL, wage_budget INTEGER NOT NULL, kits TEXT NOT NULL, tactic TEXT, assistant TEXT, aliases TEXT
      );
      CREATE TABLE player (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, short TEXT NOT NULL, birth_year INTEGER NOT NULL,
        nationality TEXT NOT NULL, height INTEGER NOT NULL, weight INTEGER NOT NULL, foot TEXT NOT NULL,
        weak_foot INTEGER NOT NULL, skill_moves INTEGER NOT NULL, positions TEXT NOT NULL,
        ovr INTEGER NOT NULL, pot INTEGER NOT NULL, value INTEGER NOT NULL, wage INTEGER NOT NULL,
        contract_end INTEGER NOT NULL, club_id INTEGER REFERENCES club(id), shirt INTEGER,
        origin TEXT NOT NULL, source TEXT, ext_id TEXT, face INTEGER NOT NULL,
        condition REAL NOT NULL DEFAULT 100, morale REAL NOT NULL DEFAULT 60, form REAL NOT NULL DEFAULT 0,
        injury_days INTEGER NOT NULL DEFAULT 0, injury TEXT, ban INTEGER NOT NULL DEFAULT 0, yellows INTEGER NOT NULL DEFAULT 0,
        listed INTEGER NOT NULL DEFAULT 0, retired INTEGER NOT NULL DEFAULT 0,
        ${ATTR_COLS}
      );
      CREATE INDEX player_club ON player(club_id);
      CREATE TABLE fixture (
        id INTEGER PRIMARY KEY, season INTEGER NOT NULL, comp_id INTEGER NOT NULL, round INTEGER NOT NULL,
        day INTEGER NOT NULL, home_id INTEGER NOT NULL, away_id INTEGER NOT NULL,
        hg INTEGER, ag INTEGER, hp INTEGER, ap INTEGER, played INTEGER NOT NULL DEFAULT 0,
        seed INTEGER NOT NULL, stats TEXT, label TEXT
      );
      CREATE INDEX fixture_day ON fixture(season, day);
      CREATE INDEX fixture_comp ON fixture(season, comp_id, round);
      CREATE TABLE pmatch (
        fixture_id INTEGER NOT NULL, player_id INTEGER NOT NULL, club_id INTEGER NOT NULL, season INTEGER NOT NULL, comp_id INTEGER NOT NULL,
        started INTEGER NOT NULL, minutes INTEGER NOT NULL, pos TEXT, goals INTEGER NOT NULL, assists INTEGER NOT NULL,
        shots INTEGER NOT NULL, sot INTEGER NOT NULL, xg REAL NOT NULL, passes INTEGER NOT NULL, passes_ok INTEGER NOT NULL,
        key_passes INTEGER NOT NULL, crosses INTEGER NOT NULL, dribbles INTEGER NOT NULL, dribbles_ok INTEGER NOT NULL,
        tackles INTEGER NOT NULL, tackles_ok INTEGER NOT NULL, interceptions INTEGER NOT NULL, clearances INTEGER NOT NULL,
        fouls INTEGER NOT NULL, fouled INTEGER NOT NULL, yellow INTEGER NOT NULL, red INTEGER NOT NULL,
        saves INTEGER NOT NULL, conceded INTEGER NOT NULL, offsides INTEGER NOT NULL, rating REAL NOT NULL, heat TEXT,
        PRIMARY KEY (fixture_id, player_id)
      );
      CREATE INDEX pmatch_player ON pmatch(player_id, season);
      CREATE INDEX pmatch_season ON pmatch(season, comp_id);
      CREATE TABLE news (
        id INTEGER PRIMARY KEY, season INTEGER NOT NULL, day INTEGER NOT NULL, kind TEXT NOT NULL,
        title TEXT NOT NULL, body TEXT NOT NULL, unread INTEGER NOT NULL DEFAULT 1
      );
      CREATE TABLE transfer (
        id INTEGER PRIMARY KEY, season INTEGER NOT NULL, day INTEGER NOT NULL, player_id INTEGER NOT NULL,
        from_club INTEGER, to_club INTEGER, fee INTEGER NOT NULL, kind TEXT NOT NULL
      );
      CREATE TABLE history (
        season INTEGER NOT NULL, comp_id INTEGER NOT NULL, club_id INTEGER NOT NULL, pos INTEGER NOT NULL, pts INTEGER NOT NULL,
        PRIMARY KEY (season, comp_id, club_id)
      );
      CREATE TABLE offer (
        id INTEGER PRIMARY KEY, season INTEGER NOT NULL, day INTEGER NOT NULL, player_id INTEGER NOT NULL,
        from_club INTEGER NOT NULL, fee INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pendiente'
      );
      CREATE TABLE ptrend (
        player_id INTEGER NOT NULL, season INTEGER NOT NULL, ovr INTEGER NOT NULL, club_id INTEGER, PRIMARY KEY (player_id, season)
      );
    `,
  },
  {
    version: 2,
    name: 'mundo real: ligas de todos los países, entrenadores, cesiones y PlayStyles',
    sql: `
      ALTER TABLE player ADD COLUMN styles TEXT;
      ALTER TABLE player ADD COLUMN roles TEXT;
      ALTER TABLE player ADD COLUMN loan_from INTEGER;
      ALTER TABLE player ADD COLUMN loan_ext TEXT;
      ALTER TABLE player ADD COLUMN work_rate TEXT;
      ALTER TABLE club ADD COLUMN country TEXT;
      ALTER TABLE club ADD COLUMN ext_id TEXT;
      ALTER TABLE club ADD COLUMN coach_id INTEGER;
      ALTER TABLE club ADD COLUMN prestige INTEGER;
      ALTER TABLE club ADD COLUMN rival TEXT;
      ALTER TABLE competition ADD COLUMN country TEXT;
      ALTER TABLE competition ADD COLUMN ext_id INTEGER;
      CREATE TABLE coach (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, nationality TEXT NOT NULL, birth_year INTEGER NOT NULL,
        tactics INTEGER NOT NULL, motivation INTEGER NOT NULL, development INTEGER NOT NULL,
        formation TEXT NOT NULL, style TEXT NOT NULL, club_id INTEGER, wage INTEGER NOT NULL, contract_end INTEGER NOT NULL,
        origin TEXT NOT NULL
      );
      CREATE INDEX coach_club ON coach(club_id);
      CREATE INDEX player_ovr ON player(ovr);
      CREATE INDEX club_comp ON club(comp_id);
    `,
  },
  {
    version: 3,
    name: 'resumen de temporadas viejas e índices',
    sql: `
      CREATE TABLE pseason (
        player_id INTEGER NOT NULL, season INTEGER NOT NULL, comp_id INTEGER NOT NULL, club_id INTEGER NOT NULL,
        gp INTEGER NOT NULL, gs INTEGER NOT NULL, mins INTEGER NOT NULL, goals INTEGER NOT NULL, assists INTEGER NOT NULL, shots INTEGER NOT NULL, sot INTEGER NOT NULL, xg REAL NOT NULL,
        passes INTEGER NOT NULL, passes_ok INTEGER NOT NULL, kp INTEGER NOT NULL, drb INTEGER NOT NULL, tkl INTEGER NOT NULL, ints INTEGER NOT NULL, clr INTEGER NOT NULL,
        yc INTEGER NOT NULL, rc INTEGER NOT NULL, saves INTEGER NOT NULL, conceded INTEGER NOT NULL, rating REAL NOT NULL,
        PRIMARY KEY (player_id, season, comp_id, club_id)
      ) WITHOUT ROWID;
      CREATE INDEX offer_status ON offer(status);
      CREATE INDEX player_loan ON player(loan_from);
    `,
  },
  {
    version: 4,
    name: 'versión 2: cansancio, progresión, cantera, entrenamiento, seguimiento, precontratos y economía',
    sql: `
      ALTER TABLE player ADD COLUMN load REAL NOT NULL DEFAULT 0;
      ALTER TABLE player ADD COLUMN dev REAL NOT NULL DEFAULT 0;
      ALTER TABLE player ADD COLUMN sdev INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE player ADD COLUMN train TEXT;
      ALTER TABLE player ADD COLUMN next_club INTEGER;
      ALTER TABLE player ADD COLUMN next_wage INTEGER;
      ALTER TABLE player ADD COLUMN next_end INTEGER;
      ALTER TABLE player ADD COLUMN surplus INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE player ADD COLUMN loan_opt INTEGER;
      ALTER TABLE player ADD COLUMN persona TEXT;
      ALTER TABLE club ADD COLUMN xi TEXT;
      ALTER TABLE club ADD COLUMN custom INTEGER NOT NULL DEFAULT 0;
      CREATE TABLE watch (player_id INTEGER PRIMARY KEY, season INTEGER NOT NULL, day INTEGER NOT NULL, seen TEXT);
      CREATE TABLE ledger (id INTEGER PRIMARY KEY, season INTEGER NOT NULL, day INTEGER NOT NULL, kind TEXT NOT NULL, amount INTEGER NOT NULL, note TEXT);
      CREATE INDEX ledger_season ON ledger(season, kind);
      CREATE TABLE devlog (id INTEGER PRIMARY KEY, player_id INTEGER NOT NULL, season INTEGER NOT NULL, day INTEGER NOT NULL, ovr INTEGER NOT NULL, delta INTEGER NOT NULL, why TEXT);
      CREATE INDEX devlog_player ON devlog(player_id, season);
      CREATE TABLE prospect (id INTEGER PRIMARY KEY, name TEXT NOT NULL, short TEXT NOT NULL, birth_year INTEGER NOT NULL, positions TEXT NOT NULL, ovr REAL NOT NULL, pot INTEGER NOT NULL, data TEXT NOT NULL, season INTEGER NOT NULL, note TEXT);
      CREATE TABLE decision (id INTEGER PRIMARY KEY, season INTEGER NOT NULL, day INTEGER NOT NULL, kind TEXT NOT NULL, player_id INTEGER, data TEXT, status TEXT NOT NULL DEFAULT 'pendiente');
      CREATE TABLE award (season INTEGER NOT NULL, comp_id INTEGER NOT NULL, kind TEXT NOT NULL, player_id INTEGER, club_id INTEGER, value REAL, PRIMARY KEY (season, comp_id, kind));
    `,
  },
  {
    version: 5,
    name: 'versión 2.1: intensidad por jugador, estilos que se aprenden, negociaciones y torneos de fútbol 7',
    sql: `
      ALTER TABLE player ADD COLUMN intensity INTEGER;
      ALTER TABLE player ADD COLUMN sprog TEXT;
      ALTER TABLE player ADD COLUMN nosell INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE prospect ADD COLUMN f7 TEXT;
      ALTER TABLE offer ADD COLUMN cap INTEGER;
      ALTER TABLE offer ADD COLUMN tries INTEGER NOT NULL DEFAULT 0;
      CREATE TABLE nego (kind TEXT NOT NULL, player_id INTEGER NOT NULL, season INTEGER NOT NULL, day INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (kind, player_id));
      CREATE TABLE f7 (id INTEGER PRIMARY KEY, season INTEGER NOT NULL, day INTEGER NOT NULL, data TEXT NOT NULL);
    `,
  },
  {
    version: 6,
    name: 'versión 2.3: selecciones, dorsales a mano y porterías a cero en el histórico',
    sql: `
      ALTER TABLE player ADD COLUMN shirt_lock INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE pseason ADD COLUMN cs INTEGER NOT NULL DEFAULT 0;
      CREATE TABLE nfix (id INTEGER PRIMARY KEY, season INTEGER NOT NULL, comp TEXT NOT NULL, round INTEGER NOT NULL, grp TEXT, label TEXT, day INTEGER NOT NULL, h TEXT NOT NULL, a TEXT NOT NULL,
        hg INTEGER, ag INTEGER, hp INTEGER, ap INTEGER, played INTEGER NOT NULL DEFAULT 0, neutral INTEGER NOT NULL DEFAULT 0, seed INTEGER NOT NULL, goals TEXT);
      CREATE INDEX nfix_day ON nfix(season, day);
      CREATE INDEX nfix_comp ON nfix(season, comp);
      CREATE TABLE nstat (player_id INTEGER NOT NULL, season INTEGER NOT NULL, comp TEXT NOT NULL, nat TEXT NOT NULL, gp INTEGER NOT NULL, goals INTEGER NOT NULL, assists INTEGER NOT NULL, cs INTEGER NOT NULL,
        PRIMARY KEY (player_id, season, comp)) WITHOUT ROWID;
    `,
  },
];
export const SCHEMA_VERSION = MIGRATIONS.length;
export const TABLES = ['universe', 'competition', 'club', 'player', 'fixture', 'pmatch', 'news', 'transfer', 'history', 'coach', 'pseason', 'prospect', 'ledger', 'devlog'];

export function schemaVersion(db: Db): number {
  const t = db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name='schema_migrations'");
  if (!Number(t[0]!.n)) return 0;
  const r = db.rows<{ v: number | null }>('SELECT MAX(version) AS v FROM schema_migrations');
  return Number(r[0]!.v ?? 0);
}

export function migrate(db: Db): number {
  const from = schemaVersion(db);
  for (const m of MIGRATIONS) {
    if (m.version <= from) continue;
    transaction(db, () => {
      db.exec(m.sql);
      db.exec('INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)', [m.version, m.name, new Date().toISOString()]);
    });
  }
  return schemaVersion(db);
}

export function getSetting(db: Db, key: string): string | null {
  const r = db.rows<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
  return r[0]?.value ?? null;
}
export function setSetting(db: Db, key: string, value: string): void {
  db.exec('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, value]);
}
export function bumpRevision(db: Db): number {
  const n = Number(getSetting(db, 'revision') ?? '0') + 1;
  setSetting(db, 'revision', String(n));
  return n;
}
