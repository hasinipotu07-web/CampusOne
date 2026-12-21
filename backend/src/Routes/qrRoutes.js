import { Router } from 'express';
import { requireAuth } from '../middleware/authmiddleware.js';
import { requireRole } from '../middleware/rolemiddleware.js';
import { issueQrHandler, verifyQrHandler } from '../controllers/qrcontroller.js';

const router = Router();

router.use(requireAuth);
router.post('/issue/:reservationId', requireRole('student'), issueQrHandler);
router.post('/verify', requireRole('canteen_staff', 'bookstore_staff'), verifyQrHandler);
router.get('/verify/:token', requireRole('canteen_staff', 'bookstore_staff'), verifyQrHandler);

export default router;
