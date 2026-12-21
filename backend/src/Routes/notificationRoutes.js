import { Router } from 'express';
import { requireAuth } from '../middleware/authmiddleware.js';
import {
  getNotificationsHandler,
  readNotificationHandler,
} from '../controllers/notifications.js';

const router = Router();

router.use(requireAuth);
router.get('/', getNotificationsHandler);
router.patch('/:id/read', readNotificationHandler);

export default router;
