// Anggota 2 — Dashboard API
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { badRequest } from '../../utils/http-error.js';
import { currentMonth, monthRange } from '../../utils/period.js';
import { isMonth } from '../../utils/validate.js';
import { recentTransactions, totals } from '../transactions/transaction.repository.js';

const router = Router();
router.use(requireAuth);

// GET /api/dashboard/summary?month=YYYY-MM
// Saldo = seluruh pemasukan − seluruh pengeluaran; ringkasan bulanan memakai bulan yang ditunjukkan.
router.get('/summary', async (req, res) => {
  const month = req.query.month ?? currentMonth();
  if (!isMonth(month)) throw badRequest({ month: 'Format bulan harus YYYY-MM.' });
  const period = monthRange(month);

  const [all, monthly] = await Promise.all([
    totals(req.user.id),
    totals(req.user.id, period.start, period.end),
  ]);

  res.json({
    data: {
      balance: all.income - all.expense,
      month,
      period,
      income: monthly.income,
      expense: monthly.expense,
    },
  });
});

// GET /api/dashboard/recent?limit=5
router.get('/recent', async (req, res) => {
  const limit = Math.min(10, Math.max(1, Number.parseInt(req.query.limit, 10) || 5));
  res.json({ data: await recentTransactions(req.user.id, limit) });
});

export default router;
