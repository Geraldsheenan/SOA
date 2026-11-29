// Anggota 1 — User API
import { Router } from 'express';
import { query } from '../../config/db.js';
import { requireAuth, signToken } from '../../middleware/auth.js';
import { badRequest, conflict } from '../../utils/http-error.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { assertValid, isEmail, str } from '../../utils/validate.js';
import { publicUser, validatePassword } from '../auth/auth.routes.js';

const router = Router();
router.use(requireAuth);

// GET /api/user/profile
router.get('/profile', async (req, res) => {
  const [user] = await query('SELECT user_id, name, email, created_at FROM users WHERE user_id = ?', [req.user.id]);
  res.json({ data: { ...publicUser(user), created_at: user.created_at } });
});

// PUT /api/user/profile
router.put('/profile', async (req, res) => {
  const name = str(req.body?.name);
  const email = str(req.body?.email).toLowerCase();

  const errors = {};
  if (!name) errors.name = 'Nama wajib diisi.';
  else if (name.length > 100) errors.name = 'Nama maksimal 100 karakter.';
  if (!isEmail(email)) errors.email = 'Masukkan alamat email yang valid.';
  assertValid(errors);

  const [taken] = await query('SELECT user_id FROM users WHERE email = ? AND user_id <> ?', [email, req.user.id]);
  if (taken) throw conflict('Email sudah dipakai akun lain.', 'EMAIL_TAKEN');

  await query('UPDATE users SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?', [name, email, req.user.id]);
  res.json({ data: { id: req.user.id, name, email } });
});

// PUT /api/user/password (opsional) — ubah kata sandi, token lama dicabut
router.put('/password', async (req, res) => {
  const { current_password: current, new_password: next } = req.body ?? {};
  const errors = { ...validatePassword(next, 'new_password') };
  if (typeof current !== 'string' || !current) errors.current_password = 'Kata sandi saat ini wajib diisi.';
  assertValid(errors);

  const [user] = await query('SELECT user_id, password_hash, token_version FROM users WHERE user_id = ?', [req.user.id]);
  if (!(await verifyPassword(current, user.password_hash))) {
    throw badRequest({ current_password: 'Kata sandi saat ini salah.' });
  }

  await query(
    'UPDATE users SET password_hash = ?, token_version = token_version + 1, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
    [await hashPassword(next), req.user.id],
  );
  // Kembalikan token baru agar perangkat ini tetap masuk
  const token = signToken({ user_id: user.user_id, token_version: user.token_version + 1 });
  res.json({ data: { message: 'Kata sandi berhasil diubah.', token } });
});

export default router;
