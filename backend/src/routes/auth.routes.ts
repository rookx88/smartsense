import { Router } from 'express';
import { register, login } from '../controllers/auth.controller';
import { apiLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

router.post('/register', apiLimiter, register);
router.post('/login', apiLimiter, login);

export { router as authRoutes };


