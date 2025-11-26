import { Router } from 'express';
import { authGuard } from '../middleware/authMiddleware.js';
import {
  listProducts,
  createProduct,
  previewProduct,
  getProduct,
  updateProduct,
  deleteProduct,
  getPriceHistory,
  refreshProductHandler,
  triggerTestAlert,
  dashboardSnapshot,
  compareExternalProducts
} from '../controllers/productController.js';

const router = Router();

router.use(authGuard);

router.get('/', listProducts);
router.post('/', createProduct);
router.post('/preview', previewProduct);
router.get('/dashboard/snapshot', dashboardSnapshot);
router.post('/compare', compareExternalProducts);
router.get('/:id/history', getPriceHistory);
router.post('/:id/refresh', refreshProductHandler);
router.post('/:id/test-alert', triggerTestAlert);
router.get('/:id', getProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
