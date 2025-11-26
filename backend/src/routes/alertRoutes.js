import { Router } from 'express';
import { authGuard } from '../middleware/authMiddleware.js';
import { getAlerts, dismissAlert, dismissAllAlerts } from '../controllers/alertController.js';

const router = Router();

router.use(authGuard);

router.get('/', getAlerts);
router.post('/dismiss', dismissAlert);
router.post('/dismiss-all', dismissAllAlerts);

export default router;
