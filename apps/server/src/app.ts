import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { config } from './config';
import authRoutes from './routes/authRoutes';
import gameRoutes from './routes/gameRoutes';
import healthRoutes from './routes/healthRoutes';
import parentRoutes from './routes/parentRoutes';
import teacherRoutes from './routes/teacherRoutes';
import researcherRoutes from './routes/researcherRoutes';
import adminRoutes from './routes/adminRoutes';
import studentRoutes from './routes/studentRoutes';
import { AppError, errorHandler } from './middleware/errorHandler';
import { apiRateLimiter } from './middleware/auth';

export const createApp = (): Express => {
  const app = express();

  if (config.trustProxy !== false) {
    app.set('trust proxy', config.trustProxy);
  }

  // Security & Utility Middleware
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        scriptSrc: ["'self'"],
        upgradeInsecureRequests: config.isProduction ? [] : null
      }
    },
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: config.isProduction
      ? { maxAge: 31536000, includeSubDomains: true }
      : false
  }));
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || config.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new AppError('Origin not allowed by CORS policy.', 403, 'CORS_ORIGIN_FORBIDDEN'));
    },
    credentials: true
  }));
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  if (config.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // API Routes & Baseline Rate Limiting
  app.use('/api/v1', apiRateLimiter);
  app.use('/api/v1', healthRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/student', studentRoutes);
  app.use('/api/v1/games', gameRoutes);
  app.use('/api/v1/parent', parentRoutes);
  app.use('/api/v1/teacher', teacherRoutes);
  app.use('/api/v1/researcher', researcherRoutes);
  app.use('/api/v1/admin', adminRoutes);

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
};
