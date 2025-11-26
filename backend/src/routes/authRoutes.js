import { Router } from 'express';
import { register, login, me, logout, updateProfile } from '../controllers/authController.js';
import { authGuard } from '../middleware/authMiddleware.js';



const router = Router();

// PUBLIC ROUTES (NO authGuard)
router.post('/register', register);
router.post('/login', login);

// PROTECTED ROUTES
router.get('/me', authGuard, me);
router.post('/logout', authGuard, logout);
router.put('/me', authGuard, updateProfile);

export default router;
