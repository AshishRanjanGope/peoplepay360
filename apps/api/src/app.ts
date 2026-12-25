import express, { Express } from 'express';
import path from 'node:path';
import { AppError } from './errors/app-error.js';
import cors from 'cors';
import { env } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { createSessionMiddleware } from './lib/session.js';
import { notFoundHandler } from './middleware/not-found.js';
import { errorHandler } from './errors/error-handler.js';

export function createApp(): Express {
  const app = express();
  if (env.TRUST_PROXY === 'true') app.set('trust proxy', 1);

  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    })
  );

  app.use(express.json());
  if (env.PORTFOLIO_READ_ONLY === 'true') {
    app.use('/api/v1', (req, _res, next) => {
      if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) ||
          (req.method === 'POST' && ['/auth/login', '/auth/demo', '/auth/logout'].includes(req.path))) {
        return next();
      }
      next(new AppError(403, 'READ_ONLY', 'Changes are disabled in the public portfolio demo.'));
    });
  }
  app.use(createSessionMiddleware());

  app.use('/api/v1', apiRouter);

  if (env.NODE_ENV === 'production') {
    const web = path.resolve(import.meta.dirname, '../../../frontend/dist');
    app.use('/api', notFoundHandler);
    app.use(express.static(web));
    app.get('*', (_req, res) => res.sendFile(path.join(web, 'index.html')));
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
