// Anggota 1 — Authentication API
import { Router } from 'express';
import { query, withTransaction } from '../../config/db.js';
import { requireAuth, signToken } from '../../middleware/auth.js';
import { conflict, unauthorized } from '../../utils/http-error.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { assertValid, isEmail, str } from '../../utils/validate.js';
import { DEFAULT_CATEGORIES } from '../categories/category.constants.js';

const router = Router();

export const publicUser = (u) => ({ id: u.user_id, name: u.name, email: u.email });

export function validatePassword(password, field = 'password') {
  if (typeof password !== 'string' || password.length < 8) return { [field]: 'Kata sandi minimal 8 karakter.' };
  if (password.length > 72) return { [field]: 'Kata sandi maksimal 72 karakter.' };
  return {};
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const name = str(req.body?.name);
  const email = str(req.body?.email).toLowerCase();
  const { password, password_confirmation: confirmation } = req.body ?? {};

  const errors = { ...validatePassword(password) };
  if (!name) errors.name = 'Nama wajib diisi.';
  else if (name.length > 100) errors.name = 'Nama maksimal 100 karakter.';
  if (!isEmail(email)) errors.email = 'Masukkan alamat email yang valid.';
  if (confirmation !== undefined && confirmation !== password) {
    errors.password_confirmation = 'Konfirmasi kata sandi tidak sama.';
  }
  assertValid(errors);

  const [existing] = await query('SELECT user_id FROM users WHERE email = ?', [email]);
  if (existing) throw conflict('Email sudah terdaftar. Silakan masuk.', 'EMAIL_TAKEN');

  const passwordHash = await hashPassword(password);
  let user;
  try {
    user = await withTransaction(async (conn) => {
      const result = await query(
        'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
        [name, email, passwordHash],
        conn,
      );
      const userId = result.insertId;
      // Kategori bawaan agar pengguna baru bisa langsung mencatat transaksi
      for (const c of DEFAULT_CATEGORIES) {
        await query(
          'INSERT INTO categories (user_id, category_name, type, icon, color) VALUES (?, ?, ?, ?, ?)',
          [userId, c.name, c.type, c.icon, c.color],
          conn,
        );
      }
      return { user_id: userId, name, email, token_version: 0 };
    });
  } catch (err) {
    if (err?.code === 'ER_DUP_ENTRY') throw conflict('Email sudah terdaftar. Silakan masuk.', 'EMAIL_TAKEN');
    throw err;
  }

  res.status(201).json({ data: { token: signToken(user), user: publicUser(user) } });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = req.body?.password;

  const errors = {};
  if (!isEmail(email)) errors.email = 'Masukkan alamat email yang valid.';
  if (typeof password !== 'string' || !password) errors.password = 'Kata sandi wajib diisi.';
  assertValid(errors);

  const [user] = await query(
    'SELECT user_id, name, email, password_hash, token_version FROM users WHERE email = ?',
    [email],
  );
  // Pesan sama untuk email/kata sandi salah agar tidak membocorkan email terdaftar
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    throw unauthorized('Email atau kata sandi salah.');
  }

  res.json({ data: { token: signToken(user), user: publicUser(user) } });
});

// POST /api/auth/logout — mencabut semua token milik pengguna
router.post('/logout', requireAuth, async (req, res) => {
  await query('UPDATE users SET token_version = token_version + 1 WHERE user_id = ?', [req.user.id]);
  res.json({ data: { message: 'Berhasil keluar.' } });
});

export default router;
