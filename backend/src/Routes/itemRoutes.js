import { Router } from 'express';
import { requireAuth } from '../middleware/authmiddleware.js';
import { requireRole } from '../middleware/rolemiddleware.js';
import {
  getItems,
  getTodayMenuHandler,
  createItemHandler,
  updateItemHandler,
  deleteItemHandler,
} from '../controllers/itemcontroller.js';

const router = Router();

router.get('/', getItems);
router.get('/today', getTodayMenuHandler);

router.post('/', requireAuth, requireRole('canteen_staff', 'bookstore_staff'), createItemHandler);
router.patch('/:id', requireAuth, requireRole('canteen_staff', 'bookstore_staff'), updateItemHandler);
router.delete('/:id', requireAuth, requireRole('canteen_staff', 'bookstore_staff'), deleteItemHandler);

export default router;
