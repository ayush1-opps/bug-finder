import { Router } from 'express';
import { register, login, refreshToken, forgotPassword, resetPassword, verifyEmail, logout, getMe } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validation';
import { z } from 'zod';

const router = Router();

const registerSchema = z.object({
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['developer', 'tester', 'manager']).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
});

router.post('/register', authRateLimiter, validate(registerSchema), register);
router.post('/login', authRateLimiter, validate(loginSchema), login);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', authRateLimiter, validate(z.object({ email: z.string().email() })), forgotPassword);
router.post('/reset-password', validate(z.object({ token: z.string(), password: z.string().min(8) })), resetPassword);
router.post('/verify-email', validate(z.object({ token: z.string() })), verifyEmail);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);

export default router;
