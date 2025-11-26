import { Router } from 'express';
import { manualCronRun } from '../controllers/cronController.js';

const router = Router();

router.post('/run', manualCronRun);

export default router;
