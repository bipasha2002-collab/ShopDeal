import { Router } from 'express';
import { authGuard } from '../middleware/authMiddleware.js';
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  sortWatchlist
} from '../controllers/watchlistController.js';

const router = Router();

router.use(authGuard);

router.get('/', getWatchlist);
router.patch('/add', addToWatchlist);
router.patch('/remove', removeFromWatchlist);
router.get('/sort', sortWatchlist);

export default router;
