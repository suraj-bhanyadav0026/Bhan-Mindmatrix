import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticateJwt, authRateLimiter, passwordResetRateLimiter } from '../middleware/auth';

const router = Router();

// Public Auth Endpoints with Rate Limiting
router.post('/register', authRateLimiter, AuthController.register);
router.post('/login', authRateLimiter, AuthController.login);
router.post('/refresh', AuthController.refreshToken);
router.post('/logout', AuthController.logout);
router.post('/forgot-password', passwordResetRateLimiter, AuthController.forgotPassword);
router.post('/reset-password', passwordResetRateLimiter, AuthController.resetPassword);
router.post('/consent/request', authRateLimiter, AuthController.requestConsentVerification);
router.get('/consent/verify/:token', AuthController.verifyConsent);
router.post('/consent/withdraw', authenticateJwt, AuthController.withdrawConsent);

// Protected Identity & Onboarding Endpoints
router.get('/me', authenticateJwt, AuthController.getMe);
router.put('/onboarding', authenticateJwt, AuthController.updateOnboardingProfile);

export default router;
