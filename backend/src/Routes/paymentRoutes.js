import { Router } from 'express';
import { requireAuth } from '../middleware/authmiddleware.js';
import { requireRole } from '../middleware/rolemiddleware.js';
import {
  initiatePaymentHandler,
  verifyPaymentHandler,
  paymentWebhookHandler,
} from '../controllers/paymentcontroller.js';

const router = Router();

router.post('/initiate', requireAuth, requireRole('student'), initiatePaymentHandler);
router.post('/verify', requireAuth, requireRole('student'), verifyPaymentHandler);
router.post('/webhook', paymentWebhookHandler);

export default router;
