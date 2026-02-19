import { Router } from 'express';
import { getMetrics } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/metrics', authenticate, requireRole('admin'), getMetrics);

export { router as adminRoutes };


