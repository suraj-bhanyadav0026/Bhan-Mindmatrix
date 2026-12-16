import { Router } from 'express';
import { StudentController } from '../controllers/studentController';
import { authenticateJwt, requireRole } from '../middleware/auth';

const router = Router();

// Enforce JWT authentication and Student Role on all endpoints
router.use(authenticateJwt);
router.use(requireRole('student'));

router.get('/profile', StudentController.getProfile);
router.put('/profile/avatar', StudentController.updateAvatar);
router.get('/dashboard', StudentController.getDashboard);
router.get('/progress', StudentController.getProgress);
router.get('/missions', StudentController.getMissions);
router.get('/achievements', StudentController.getAchievements);
router.get('/worlds', StudentController.getWorlds);
router.get('/worlds/:worldSlug', StudentController.getWorldDetail);

export default router;
