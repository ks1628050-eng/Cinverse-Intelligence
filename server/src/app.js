import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { getStorageStatus } from './config/db.js';
import { getAiModeInfo } from './services/llmProvider.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import universeRoutes from './routes/universeRoutes.js';
import catalogRoutes from './routes/catalogRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import creatorRoutes from './routes/creatorRoutes.js';
import labRoutes from './routes/labRoutes.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'", 'https:'],
        },
      },
    })
  );
  app.use(
    cors({
      origin: [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(morgan('dev'));

  app.use(
    '/api/',
    rateLimit({
      windowMs: 60 * 1000,
      max: 240,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'CineVerse Intelligence API',
      timestamp: new Date().toISOString(),
      storage: getStorageStatus(),
      ai: getAiModeInfo(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/universes', universeRoutes);
  app.use('/api', catalogRoutes);
  app.use('/api', aiRoutes);
  app.use('/api/creator', creatorRoutes);
  app.use('/api', labRoutes);

  // Serve built frontend (client/dist) for single-service production deployments (e.g., Render / Railway)
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const clientDist = path.resolve(__dirname, '../../client/dist');
  const indexHtml = path.join(clientDist, 'index.html');
  if (fs.existsSync(indexHtml)) {
    app.use(express.static(clientDist));
    app.get(/^\/(?!api(\/|$)).*/, (_req, res) => {
      res.sendFile(indexHtml);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
