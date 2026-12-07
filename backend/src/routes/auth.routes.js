import { Router } from 'express';
import {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authRateLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authRateLimiter, validate({ body: registerSchema }), register);
router.post('/login', authRateLimiter, validate({ body: loginSchema }), login);
router.post('/logout', logout);
router.post('/forgot-password', authRateLimiter, validate({ body: forgotPasswordSchema }), forgotPassword);
router.get('/me', authenticate, getMe);

export default router;
