import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { wrapDb } from '../src/db/adapter';
import { migrate, type Db } from '../src/core/schema';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sqlite3: any;
export async function freshDb(): Promise<Db> {
  if (!sqlite3) sqlite3 = await sqlite3InitModule();
  const db = wrapDb(new sqlite3.oo1.DB(':memory:'));
  migrate(db);
  return db;
}
