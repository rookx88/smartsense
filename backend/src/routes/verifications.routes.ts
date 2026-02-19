import { Router } from 'express';
import { getQueue, createVerificationHandler } from '../controllers/verifications.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/queue', authenticate, requireRole('associate', 'admin'), getQueue);
router.post('/', authenticate, requireRole('associate', 'admin'), createVerificationHandler);

export { router as verificationsRoutes };


