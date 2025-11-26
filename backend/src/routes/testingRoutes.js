import { Router } from 'express';
import { authGuard } from '../middleware/authMiddleware.js';
import { sendTestEmail, forcePriceDrop } from '../controllers/testingController.js';

const router = Router();

router.use(authGuard);

router.post('/test-email', sendTestEmail);
router.post('/testing/force-price-drop', forcePriceDrop);

export default router;
