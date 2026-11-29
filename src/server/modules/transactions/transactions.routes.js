// Anggota 3 — Transaction API
import { Router } from 'express';
import { query } from '../../config/db.js';
import { requireAuth } from '../../middleware/auth.js';
import { notFound } from '../../utils/http-error.js';
import {
  MAX_AMOUNT, TYPES, assertValid, isDate, isPositiveId, parseId, str,
} from '../../utils/validate.js';
import { TRANSACTION_SELECT, findTransaction, toTransaction } from './transaction.repository.js';

const router = Router();
router.use(requireAuth);

/** Validasi body create/update. Kategori harus milik pengguna dan jenisnya sama. */
async function validateBody(userId, body = {}) {
  const errors = {};
  const type = body.type;
  const amount = Number(body.amount);
  const description = str(body.description);
  const { date } = body;

  if (!TYPES.includes(type)) errors.type = 'Pilih jenis transaksi.';
  if (!Number.isInteger(amount) || amount <= 0) errors.amount = 'Nominal harus lebih dari Rp0 (tanpa desimal).';
  else if (amount > MAX_AMOUNT) errors.amount = 'Nominal terlalu besar.';
  if (!isDate(date)) errors.date = 'Tanggal wajib diisi.';
  if (description.length > 255) errors.description = 'Catatan maksimal 255 karakter.';

  if (!isPositiveId(body.category_id)) {
    errors.category_id = 'Pilih kategori.';
  } else {
    const [cat] = await query(
      'SELECT category_id, type FROM categories WHERE category_id = ? AND user_id = ?',
      [Number(body.category_id), userId],
    );
    if (!cat) errors.category_id = 'Kategori tidak ditemukan.';
    else if (!errors.type && cat.type !== type) errors.category_id = 'Kategori tidak sesuai dengan jenis transaksi.';
  }

  assertValid(errors);
  return { type, amount, description: description || null, date, category_id: Number(body.category_id) };
}

// GET /api/transactions?type=&search=&start=&end=&category_id=&page=&limit=
router.get('/', async (req, res) => {
  const { type, search, start, end, category_id: categoryId } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(500, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));

  const where = ['t.user_id = ?'];
  const params = [req.user.id];
  const errors = {};

  if (type !== undefined && type !== '' && type !== 'all') {
    if (!TYPES.includes(type)) errors.type = 'Jenis tidak valid.';
    else { where.push('t.type = ?'); params.push(type); }
  }
  if (start) {
    if (!isDate(start)) errors.start = 'Tanggal awal tidak valid.';
    else { where.push('t.date >= ?'); params.push(start); }
  }
  if (end) {
    if (!isDate(end)) errors.end = 'Tanggal akhir tidak valid.';
    else { where.push('t.date <= ?'); params.push(end); }
  }
  if (categoryId) {
    if (!isPositiveId(categoryId)) errors.category_id = 'Kategori tidak valid.';
    else { where.push('t.category_id = ?'); params.push(Number(categoryId)); }
  }
  const keyword = str(search);
  if (keyword) {
    const like = `%${keyword.replace(/[!%_]/g, '!$&')}%`;
    where.push("(t.description LIKE ? ESCAPE '!' OR c.category_name LIKE ? ESCAPE '!')");
    params.push(like, like);
  }
  assertValid(errors);

  const whereSql = where.join(' AND ');
  const [{ total }] = await query(
    `SELECT COUNT(*) AS total FROM transactions t JOIN categories c ON c.category_id = t.category_id WHERE ${whereSql}`,
    params,
  );
  const rows = await query(
    `${TRANSACTION_SELECT} WHERE ${whereSql} ORDER BY t.date DESC, t.transaction_id DESC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit],
  );

  res.json({ data: rows.map(toTransaction), meta: { page, limit, total: Number(total) } });
});

// GET /api/transactions/:id
router.get('/:id', async (req, res) => {
  const tx = await findTransaction(req.user.id, parseId(req.params.id));
  if (!tx) throw notFound('Transaksi tidak ditemukan.');
  res.json({ data: tx });
});

// POST /api/transactions
router.post('/', async (req, res) => {
  const v = await validateBody(req.user.id, req.body);
  const result = await query(
    'INSERT INTO transactions (user_id, category_id, amount, type, description, date) VALUES (?, ?, ?, ?, ?, ?)',
    [req.user.id, v.category_id, v.amount, v.type, v.description, v.date],
  );
  res.status(201).json({ data: await findTransaction(req.user.id, result.insertId) });
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!(await findTransaction(req.user.id, id))) throw notFound('Transaksi tidak ditemukan.');
  const v = await validateBody(req.user.id, req.body);
  await query(
    `UPDATE transactions SET category_id = ?, amount = ?, type = ?, description = ?, date = ?,
       updated_at = CURRENT_TIMESTAMP
     WHERE transaction_id = ? AND user_id = ?`,
    [v.category_id, v.amount, v.type, v.description, v.date, id, req.user.id],
  );
  res.json({ data: await findTransaction(req.user.id, id) });
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const result = await query('DELETE FROM transactions WHERE transaction_id = ? AND user_id = ?', [id, req.user.id]);
  if (!result.affectedRows) throw notFound('Transaksi tidak ditemukan.');
  res.json({ data: { id, message: 'Transaksi dihapus.' } });
});

export default router;
