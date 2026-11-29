// Anggota 4 — Category API
import { Router } from 'express';
import { query, writeBatch } from '../../config/db.js';
import { requireAuth } from '../../middleware/auth.js';
import { badRequest, conflict, notFound } from '../../utils/http-error.js';
import { TYPES, assertValid, isPositiveId, parseId, str } from '../../utils/validate.js';
import { CATEGORY_COLORS, CATEGORY_ICONS } from './category.constants.js';

const router = Router();
router.use(requireAuth);

const CATEGORY_SELECT = `
  SELECT c.category_id, c.category_name, c.type, c.icon, c.color,
         (SELECT COUNT(*) FROM transactions t WHERE t.category_id = c.category_id) AS transaction_count
  FROM categories c`;

const toCategory = (r) => ({
  id: r.category_id,
  name: r.category_name,
  type: r.type,
  icon: r.icon,
  color: r.color,
  transaction_count: Number(r.transaction_count ?? 0),
});

async function findCategory(userId, id) {
  const [row] = await query(`${CATEGORY_SELECT} WHERE c.user_id = ? AND c.category_id = ?`, [userId, id]);
  return row ? toCategory(row) : null;
}

async function validateBody(userId, body = {}, excludeId = 0) {
  const name = str(body.name);
  const { type } = body;
  const icon = body.icon ?? 'ellipsis';
  const color = String(body.color ?? CATEGORY_COLORS[0]).toUpperCase();

  const errors = {};
  if (!name) errors.name = 'Nama kategori wajib diisi.';
  else if (name.length > 50) errors.name = 'Nama kategori maksimal 50 karakter.';
  if (!TYPES.includes(type)) errors.type = 'Pilih jenis kategori.';
  if (!CATEGORY_ICONS.includes(icon)) errors.icon = 'Ikon tidak tersedia.';
  if (!CATEGORY_COLORS.includes(color)) errors.color = 'Pilih warna dari palet.';
  assertValid(errors);

  const [dup] = await query(
    'SELECT category_id FROM categories WHERE user_id = ? AND type = ? AND LOWER(category_name) = LOWER(?) AND category_id <> ?',
    [userId, type, name, excludeId],
  );
  if (dup) throw badRequest({ name: 'Kategori dengan nama ini sudah ada.' });

  return { name, type, icon, color };
}

// GET /api/categories?type=income|expense
router.get('/', async (req, res) => {
  const { type } = req.query;
  const params = [req.user.id];
  let where = 'c.user_id = ?';
  if (type) {
    if (!TYPES.includes(type)) throw badRequest({ type: 'Jenis tidak valid.' });
    where += ' AND c.type = ?';
    params.push(type);
  }
  const rows = await query(`${CATEGORY_SELECT} WHERE ${where} ORDER BY c.type, c.category_name`, params);
  res.json({ data: rows.map(toCategory) });
});

// GET /api/categories/:id
router.get('/:id', async (req, res) => {
  const cat = await findCategory(req.user.id, parseId(req.params.id));
  if (!cat) throw notFound('Kategori tidak ditemukan.');
  res.json({ data: cat });
});

// POST /api/categories
router.post('/', async (req, res) => {
  const v = await validateBody(req.user.id, req.body);
  const result = await query(
    'INSERT INTO categories (user_id, category_name, type, icon, color) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, v.name, v.type, v.icon, v.color],
  );
  res.status(201).json({ data: await findCategory(req.user.id, result.insertId) });
});

// PUT /api/categories/:id
router.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const current = await findCategory(req.user.id, id);
  if (!current) throw notFound('Kategori tidak ditemukan.');
  const v = await validateBody(req.user.id, req.body, id);

  // Jenis tidak boleh diubah bila sudah dipakai, agar transaksi tetap konsisten
  if (v.type !== current.type && current.transaction_count > 0) {
    throw badRequest({ type: 'Jenis tidak bisa diubah karena kategori sudah dipakai transaksi.' });
  }

  await query(
    `UPDATE categories SET category_name = ?, type = ?, icon = ?, color = ?, updated_at = CURRENT_TIMESTAMP
     WHERE category_id = ? AND user_id = ?`,
    [v.name, v.type, v.icon, v.color, id, req.user.id],
  );
  res.json({ data: await findCategory(req.user.id, id) });
});

// DELETE /api/categories/:id?reassign_to=<id>
// Kategori yang masih dipakai hanya bisa dihapus bila transaksinya dipindahkan ke kategori lain.
router.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const cat = await findCategory(req.user.id, id);
  if (!cat) throw notFound('Kategori tidak ditemukan.');

  const reassignRaw = req.query.reassign_to;
  if (cat.transaction_count > 0 && !reassignRaw) {
    throw conflict(
      `Kategori masih dipakai ${cat.transaction_count} transaksi. Pindahkan transaksinya ke kategori lain dulu.`,
      'CATEGORY_IN_USE',
      { transaction_count: cat.transaction_count },
    );
  }

  let target = null;
  if (cat.transaction_count > 0) {
    if (!isPositiveId(reassignRaw)) throw badRequest({ reassign_to: 'Pilih kategori tujuan.' });
    target = await findCategory(req.user.id, Number(reassignRaw));
    if (!target || target.id === id) throw badRequest({ reassign_to: 'Kategori tujuan tidak valid.' });
    if (target.type !== cat.type) throw badRequest({ reassign_to: 'Kategori tujuan harus berjenis sama.' });
  }

  const remove = { sql: 'DELETE FROM categories WHERE category_id = ? AND user_id = ?', args: [id, req.user.id] };
  if (target) {
    await writeBatch([
      { sql: 'UPDATE transactions SET category_id = ?, updated_at = CURRENT_TIMESTAMP WHERE category_id = ? AND user_id = ?', args: [target.id, id, req.user.id] },
      remove,
    ]);
  } else {
    await query(remove.sql, remove.args);
  }

  res.json({
    data: { id, moved_transactions: target ? cat.transaction_count : 0, reassigned_to: target?.id ?? null },
  });
});

export default router;
