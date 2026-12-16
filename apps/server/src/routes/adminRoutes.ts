import { Router } from 'express';
import { AdminController } from '../controllers/adminController';
import { GameController } from '../controllers/gameController';
import { authenticateJwt, requireRole } from '../middleware/auth';

const router = Router();

// All routes require admin role
router.use(authenticateJwt);
router.use(requireRole('admin'));

router.get('/overview', AdminController.getOverviewVitals);
router.get('/telemetry/stats', AdminController.getTelemetryStats);
router.get('/compliance/overview', AdminController.getComplianceOverview);
router.get('/users', AdminController.listUsers);
router.put('/users/:userId/status', AdminController.updateUserStatus);
router.get('/audit-logs', AdminController.getAuditLogs);
router.post('/test/game-session/start', GameController.startAdminTestSession);

export default router;
