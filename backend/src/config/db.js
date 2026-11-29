import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const databasePath = process.env.DB_PATH || fileURLToPath(new URL('../../database/finnote.sqlite', import.meta.url));
export const db = new DatabaseSync(databasePath);

db.exec('PRAGMA busy_timeout = 5000');
const schema = readFileSync(new URL('../../database/schema.sql', import.meta.url), 'utf8');
withTransaction(() => db.exec(schema));

export function query(sql, params = []) {
  const statement = db.prepare(sql);
  if (/^SELECT\b/i.test(sql.trimStart())) return statement.all(...params);

  const { lastInsertRowid, changes } = statement.run(...params);
  return { insertId: lastInsertRowid, affectedRows: changes };
}

// Callback sinkron menjaga transaksi tetap utuh pada koneksi bersama.
export function withTransaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
