import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/error.js';

import authRoutes from './routes/auth.js';
import portfolioRoutes from './routes/portfolio.js';
import projectRoutes from './routes/projects.js';
import uploadRoutes from './routes/upload.js';
import contactRoutes from './routes/contact.js';

// Builds and returns the configured Express app (no DB connection / listen).
// Kept separate from index.js so tests can mount the app against a throwaway DB.
export function createApp() {
  const app = express();

  // Behind a proxy (Render/Railway) so secure cookies and rate-limit IPs work.
  app.set('trust proxy', 1);

  // CORS with credentials so the httpOnly auth cookie is accepted cross-site.
  app.use(
    cors({
      origin(origin, cb) {
        // Allow same-origin/non-browser tools (no Origin header) and whitelisted apps.
        if (!origin || env.clientOrigins.includes(origin)) return cb(null, true);
        return cb(new Error(`Origin not allowed by CORS: ${origin}`));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Health check (useful for Render/Railway).
  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  // Auth routes are mounted at the API root: /api/login, /api/logout, /api/me.
  app.use('/api', authRoutes);
  app.use('/api/portfolio', portfolioRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/upload-image', uploadRoutes);
app.use('/api/contact', contactRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp;
