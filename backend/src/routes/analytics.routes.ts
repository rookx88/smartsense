import { Router } from 'express';
import { getDailyInsights, getWeeklyInsights } from '../controllers/analytics.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/daily', authenticate, requireRole('associate', 'admin'), getDailyInsights);
router.get('/weekly', authenticate, requireRole('associate', 'admin'), getWeeklyInsights);

export { router as analyticsRoutes };

