import { Router } from 'express';
import { requireAuth } from '../middleware/authmiddleware.js';
import { getMe, validateSession } from '../controllers/authControllers.js';

const router = Router();

router.get('/me', requireAuth, getMe);
router.get('/session', requireAuth, validateSession);

export default router;
