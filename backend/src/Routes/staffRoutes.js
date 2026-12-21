import { Router } from 'express';
import { requireAuth } from '../middleware/authmiddleware.js';
import { requireRole } from '../middleware/rolemiddleware.js';
import {
  getStaffOrdersHandler,
  acceptOrderHandler,
  rejectOrderHandler,
  updateStatusHandler,
} from '../controllers/staffcontrollers.js';

const router = Router();

router.use(requireAuth, requireRole('canteen_staff', 'bookstore_staff'));
router.get('/orders', getStaffOrdersHandler);
router.post('/orders/:id/accept', acceptOrderHandler);
router.post('/orders/:id/reject', rejectOrderHandler);
router.patch('/orders/:id/status', updateStatusHandler);

export default router;
