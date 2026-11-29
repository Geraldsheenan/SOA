// Anggota 5 — Report API
import { Router } from 'express';
import { query } from '../../config/db.js';
import { requireAuth } from '../../middleware/auth.js';
import { badRequest } from '../../utils/http-error.js';
import { monthRange, resolvePeriod, shiftMonth } from '../../utils/period.js';
import { TYPES } from '../../utils/validate.js';
import { TRANSACTION_SELECT, toTransaction, totals } from '../transactions/transaction.repository.js';

const router = Router();
router.use(requireAuth);

const TREND_MONTHS = 6;

// GET /api/reports/summary?month=YYYY-MM | ?start=&end=
// Total periode terpilih + tren pemasukan vs pengeluaran 6 bulan terakhir (berakhir di bulan akhir periode).
router.get('/summary', async (req, res) => {
  const period = resolvePeriod(req.query);
  const sum = await totals(req.user.id, period.start, period.end);

  const lastMonth = period.end.slice(0, 7);
  const firstMonth = shiftMonth(lastMonth, -(TREND_MONTHS - 1));
  const rows = await query(
    `SELECT date, type, amount FROM transactions WHERE user_id = ? AND date >= ? AND date <= ?`,
    [req.user.id, monthRange(firstMonth).start, monthRange(lastMonth).end],
  );

  // Dikelompokkan di aplikasi agar tidak bergantung pada fungsi tanggal khusus database
  const trend = Array.from({ length: TREND_MONTHS }, (_, i) => ({
    month: shiftMonth(firstMonth, i), income: 0, expense: 0,
  }));
  const byMonth = new Map(trend.map((t) => [t.month, t]));
  for (const r of rows) {
    const bucket = byMonth.get(String(r.date).slice(0, 7));
    if (bucket) bucket[r.type] += Number(r.amount);
  }

  res.json({
    data: {
      period: { start: period.start, end: period.end },
      income: sum.income,
      expense: sum.expense,
      net: sum.income - sum.expense,
      transaction_count: sum.count,
      trend,
    },
  });
});

// GET /api/reports/categories?type=expense&month=YYYY-MM | ?start=&end=
router.get('/categories', async (req, res) => {
  const period = resolvePeriod(req.query);
  const type = req.query.type ?? 'expense';
  if (!TYPES.includes(type)) throw badRequest({ type: 'Jenis tidak valid.' });

  const rows = await query(
    `SELECT c.category_id, c.category_name, c.icon, c.color,
            SUM(t.amount) AS amount, COUNT(*) AS count
     FROM transactions t
     JOIN categories c ON c.category_id = t.category_id
     WHERE t.user_id = ? AND t.type = ? AND t.date >= ? AND t.date <= ?
     GROUP BY c.category_id, c.category_name, c.icon, c.color
     ORDER BY amount DESC`,
    [req.user.id, type, period.start, period.end],
  );

  const total = rows.reduce((acc, r) => acc + Number(r.amount), 0);
  const items = rows.map((r) => ({
    category: { id: r.category_id, name: r.category_name, icon: r.icon, color: r.color },
    amount: Number(r.amount),
    count: Number(r.count),
    // total 0 → tidak ada item, jadi tidak pernah membagi dengan nol
    percentage: total > 0 ? Math.round((Number(r.amount) / total) * 1000) / 10 : 0,
  }));

  res.json({ data: { period: { start: period.start, end: period.end }, type, total, items } });
});

// Cegah CSV/formula injection saat dibuka di Excel
function csvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",;\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

// GET /api/reports/export?month=YYYY-MM | ?start=&end=  → text/csv
router.get('/export', async (req, res) => {
  const period = resolvePeriod(req.query);
  const rows = await query(
    `${TRANSACTION_SELECT} WHERE t.user_id = ? AND t.date >= ? AND t.date <= ? ORDER BY t.date ASC, t.transaction_id ASC`,
    [req.user.id, period.start, period.end],
  );

  const header = ['Tanggal', 'Jenis', 'Kategori', 'Catatan', 'Jumlah (Rp)'];
  const lines = rows.map(toTransaction).map((t) => [
    t.date,
    t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
    t.category.name,
    t.description,
    t.type === 'income' ? t.amount : -t.amount,
  ].map(csvCell).join(','));

  const filename = `finnote-laporan-${period.start}_${period.end}.csv`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  // BOM agar Excel membaca UTF-8 dengan benar
  res.send(`﻿${[header.join(','), ...lines].join('\r\n')}\r\n`);
});

export default router;
