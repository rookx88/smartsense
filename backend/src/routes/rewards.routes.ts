import { Router } from 'express';
import { getBalance, getHistory, redeem } from '../controllers/rewards.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/balance', authenticate, getBalance);
router.get('/history', authenticate, getHistory);
router.post('/redeem', authenticate, redeem);

export { router as rewardsRoutes };


