import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';

let client;
let initialization;

export function initializeDatabase() {
  initialization ??= openDatabase().catch((error) => {
    closeDatabase();
    throw error;
  });
  return initialization;
}

async function openDatabase() {
  const { TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, DB_PATH, VERCEL } = process.env;
  if (VERCEL && (!TURSO_DATABASE_URL || !TURSO_AUTH_TOKEN)) {
    throw new Error('Atur TURSO_DATABASE_URL dan TURSO_AUTH_TOKEN di Vercel.');
  }
  const path = DB_PATH || fileURLToPath(new URL('../../../database/finnote.sqlite', import.meta.url));
  const url = path === ':memory:' ? 'file::memory:' : pathToFileURL(resolve(path)).href;
  client = createClient({ url: TURSO_DATABASE_URL || url, authToken: TURSO_AUTH_TOKEN });
  if (!TURSO_DATABASE_URL) await client.execute('PRAGMA foreign_keys = ON');
  const schema = readFileSync(new URL('../../../database/schema.sql', import.meta.url), 'utf8');
  await client.batch(schema.split(';').map((sql) => sql.trim()).filter(Boolean), 'write');
  return client;
}

export function closeDatabase() {
  client?.close();
  client = undefined;
  initialization = undefined;
}

export async function query(sql, args = []) {
  const db = await initializeDatabase();
  const result = await db.execute({ sql, args });
  if (result.columns.length) return result.rows;
  return { insertId: Number(result.lastInsertRowid), affectedRows: result.rowsAffected };
}

export async function writeBatch(statements) {
  const db = await initializeDatabase();
  return db.batch(statements, 'write');
}
