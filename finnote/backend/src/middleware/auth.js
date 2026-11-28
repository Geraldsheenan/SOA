import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { unauthorized } from '../utils/http-error.js';

export function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET belum diatur (minimal 16 karakter) di file .env');
  }
  return secret;
}

export function signToken(user) {
  return jwt.sign({ sub: String(user.user_id), tv: user.token_version }, jwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/** Wajib login. Mengisi req.user = { id, name, email, token_version }. */
export async function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized('Silakan masuk terlebih dahulu.');

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret());
  } catch {
    throw unauthorized();
  }

  const [user] = await query(
    'SELECT user_id, name, email, token_version FROM users WHERE user_id = ?',
    [Number(payload.sub)],
  );
  // token_version berubah saat logout → token lama otomatis tidak berlaku
  if (!user || user.token_version !== payload.tv) throw unauthorized();

  req.user = { id: user.user_id, name: user.name, email: user.email, token_version: user.token_version };
  next();
}
