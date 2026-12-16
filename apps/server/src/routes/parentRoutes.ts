import { Router } from 'express';
import { ParentController } from '../controllers/parentController';
import { authenticateJwt, requireRole, requireParentOfChild } from '../middleware/auth';

const router = Router();

// All routes require parent authentication and role
router.use(authenticateJwt);
router.use(requireRole('parent'));

// Section A: Children roster
router.get('/children', ParentController.getLinkedChildren);

// Section A: Overview for a linked child
router.get('/child/:studentId/overview', requireParentOfChild, ParentController.getChildOverview);

// Section B & C: Learning progress and exploration analytics
router.get('/child/:studentId/analytics', requireParentOfChild, ParentController.getChildAnalytics);

// Section D: Activity and healthy usage summaries
router.get('/child/:studentId/activity', requireParentOfChild, ParentController.getChildActivity);

// Section E: Guardian controls and privacy configuration
router.get('/child/:studentId/controls', requireParentOfChild, ParentController.getGuardianControls);
router.post('/child/:studentId/controls', requireParentOfChild, ParentController.updateGuardianControls);

export default router;
