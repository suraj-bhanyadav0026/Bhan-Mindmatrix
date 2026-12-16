import { Router } from 'express';
import { GameController } from '../controllers/gameController';
import { authenticateJwt } from '../middleware/auth';

const router = Router();

// Public game catalogue discovery
router.get('/catalogue', GameController.getCatalogue);

// Authenticated session & game routes
router.use(authenticateJwt);
router.get('/:gameSlug/questions', GameController.getQuestions);
router.post('/session/start', GameController.startSession);
router.post('/session/:sessionId/attempt', GameController.submitAttempt);
router.post('/session/:sessionId/events', GameController.recordEvents);
router.post('/session/:sessionId/complete', GameController.completeSession);

export default router;
