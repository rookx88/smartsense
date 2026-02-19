import { Router } from 'express';
import { createReportHandler, getMyReportsHandler, getReportByIdHandler } from '../controllers/reports.controller';
import { authenticate } from '../middleware/auth.middleware';
import { rateLimitReports } from '../middleware/rateLimit.middleware';
import { upload } from '../config/storage';

const router = Router();

router.post('/', authenticate, rateLimitReports, upload.single('photo'), createReportHandler);
router.get('/my-reports', authenticate, getMyReportsHandler);
router.get('/:id', authenticate, getReportByIdHandler);

export { router as reportsRoutes };


