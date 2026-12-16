import { Router, Request, Response } from 'express';
import { dbManager } from '../config/database';
import { config } from '../config';
import { EmailService } from '../services/emailService';

const router = Router();

router.get('/health', (req: Request, res: Response) => {
  const dbStatus = dbManager.getStatus();
  const emailStatus = EmailService.getStatus();

  res.status(200).json({
    status: 'healthy',
    product: 'BHAN MINDMATRIX',
    tagline: 'Explore. Think. Discover. Grow.',
    version: '1.0.0',
    uptimeSeconds: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {
      api: 'operational',
      database: dbStatus.isConnected ? 'connected' : 'offline_mock_mode',
      email: emailStatus.configured ? emailStatus.mode : 'not_configured',
      rateLimitStore: config.rateLimit.store
    }
  });
});

export default router;
