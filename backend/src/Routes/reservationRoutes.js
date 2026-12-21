import { Router } from 'express';
import { requireAuth } from '../middleware/authmiddleware.js';
import { requireRole } from '../middleware/rolemiddleware.js';
import {
  createOrderHandler,
  getMyOrdersHandler,
  getOrderByIdHandler,
} from '../controllers/reservationcontroller.js';

const router = Router();

router.use(requireAuth);
router.post('/', requireRole('student'), createOrderHandler);
router.get('/mine', requireRole('student'), getMyOrdersHandler);
router.get('/:id', getOrderByIdHandler);

export default router;
