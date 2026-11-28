import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import authRoutes from './modules/auth/auth.routes.js';
import categoryRoutes from './modules/categories/categories.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import reportRoutes from './modules/reports/reports.routes.js';
import transactionRoutes from './modules/transactions/transactions.routes.js';
import userRoutes from './modules/user/user.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
    exposedHeaders: ['Content-Disposition'],
  }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => res.json({ data: { status: 'ok' } }));

  app.use('/api/auth', authRoutes); //            Anggota 1
  app.use('/api/user', userRoutes); //            Anggota 1
  app.use('/api/dashboard', dashboardRoutes); //  Anggota 2
  app.use('/api/transactions', transactionRoutes); // Anggota 3
  app.use('/api/categories', categoryRoutes); //  Anggota 4
  app.use('/api/reports', reportRoutes); //       Anggota 5

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
