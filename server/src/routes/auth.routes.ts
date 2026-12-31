import { Router } from 'express';
import { login, register, requestPasswordReset } from '../controllers/auth.controller';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', requestPasswordReset);

export default router;
