import { Router } from 'express';
import { authGuard } from '../middleware/authMiddleware.js';
import { compareProduct } from '../controllers/comparisonController.js';

const router = Router();

router.use(authGuard);

router.get('/:id', compareProduct);

export default router;
