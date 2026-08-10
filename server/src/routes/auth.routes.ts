import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import { loginLimiter } from '../middlewares/rateLimiter';
import { loginSchema } from '../validators/auth.validator';

const router = Router();

// POST /api/auth/login
router.post('/login', loginLimiter, validate(loginSchema), (req, res, next) =>
  authController.login(req, res, next)
);

// POST /api/auth/logout (requires authentication)
router.post('/logout', authenticate, (req, res, next) =>
  authController.logout(req, res, next)
);

// POST /api/auth/refresh
router.post('/refresh', (req, res, next) =>
  authController.refresh(req, res, next)
);

// GET /api/auth/me (requires authentication)
router.get('/me', authenticate, (req, res, next) =>
  authController.getMe(req, res, next)
);

export default router;
