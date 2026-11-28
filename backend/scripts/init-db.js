// Membuat database & tabel dari database/schema.sql
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';

const sql = await readFile(new URL('../database/schema.sql', import.meta.url), 'utf8');
const dbName = process.env.DB_NAME || 'finnote';

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
});

try {
  // Ikuti DB_NAME dari .env bila berbeda dari default "finnote"
  await conn.query(sql.replaceAll('finnote', dbName));
  console.log(`Database "${dbName}" siap.`);
} finally {
  await conn.end();
}
