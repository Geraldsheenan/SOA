import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'finnote',
  connectionLimit: 10,
  dateStrings: true, // kolom DATE dikembalikan sebagai 'YYYY-MM-DD', bukan objek Date
  decimalNumbers: true, // hasil SUM() dikembalikan sebagai number
  supportBigNumbers: true,
});

/** Jalankan query dan kembalikan rows (SELECT) atau result (INSERT/UPDATE/DELETE). */
export async function query(sql, params = [], conn = pool) {
  const [result] = await conn.query(sql, params);
  return result;
}

/** Jalankan fn di dalam satu transaksi database. */
export async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
