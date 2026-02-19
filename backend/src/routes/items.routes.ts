import { Router } from 'express';
import { search, getItem, getByBarcode } from '../controllers/items.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/search', authenticate, search);
router.get('/barcode/:barcode', authenticate, getByBarcode);
router.get('/:id', authenticate, getItem);

export { router as itemsRoutes };


