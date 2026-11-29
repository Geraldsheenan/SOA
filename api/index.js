import { createApp } from '../src/server/app.js';
import { initializeDatabase } from '../src/server/config/db.js';
import { jwtSecret } from '../src/server/middleware/auth.js';

const app = createApp();

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const route = url.searchParams.get('__finnote_path') ?? req.query?.__finnote_path;
  if (typeof route === 'string' && (url.pathname === '/api/index' || url.pathname === '/api')) {
    url.pathname = `/api/${route}`;
  }
  url.searchParams.delete('__finnote_path');
  req.url = url.pathname + url.search;
  delete req.query;

  try {
    jwtSecret();
    await initializeDatabase();
  } catch (error) {
    console.error(error);
    return res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'API belum siap.' } });
  }
  return app(req, res);
}
