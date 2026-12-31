import { Router } from 'express';
import {
  getCurrentUser,
  login,
  register,
  requestPasswordReset,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', requestPasswordReset);
router.get('/me', authenticate, getCurrentUser);

export default router;
