// Query transaksi yang dipakai bersama oleh modul Transaction, Dashboard, dan Report
import { query } from '../../config/db.js';

export const TRANSACTION_SELECT = `
  SELECT t.transaction_id, t.type, t.amount, t.description, t.date, t.created_at, t.updated_at,
         c.category_id, c.category_name, c.icon, c.color
  FROM transactions t
  JOIN categories c ON c.category_id = t.category_id`;

export function toTransaction(r) {
  return {
    id: r.transaction_id,
    type: r.type,
    amount: Number(r.amount),
    description: r.description ?? '',
    date: r.date,
    created_at: r.created_at,
    updated_at: r.updated_at,
    category: { id: r.category_id, name: r.category_name, icon: r.icon, color: r.color },
  };
}

export async function findTransaction(userId, id) {
  const [row] = await query(`${TRANSACTION_SELECT} WHERE t.user_id = ? AND t.transaction_id = ?`, [userId, id]);
  return row ? toTransaction(row) : null;
}

export async function recentTransactions(userId, limit = 5) {
  const rows = await query(
    `${TRANSACTION_SELECT} WHERE t.user_id = ? ORDER BY t.date DESC, t.transaction_id DESC LIMIT ?`,
    [userId, limit],
  );
  return rows.map(toTransaction);
}

/** Total pemasukan & pengeluaran pada rentang tanggal (opsional). */
export async function totals(userId, start, end) {
  const where = ['user_id = ?'];
  const params = [userId];
  if (start) { where.push('date >= ?'); params.push(start); }
  if (end) { where.push('date <= ?'); params.push(end); }
  const [row] = await query(
    `SELECT
       COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense,
       COUNT(*) AS count
     FROM transactions WHERE ${where.join(' AND ')}`,
    params,
  );
  return { income: Number(row.income), expense: Number(row.expense), count: Number(row.count) };
}
