import { sendSuccess, AppError, isValidUuid } from '../utils/response.js';
import {
  listUserNotifications,
  markNotificationRead,
} from '../services/notificationsservice.js';

export async function getNotificationsHandler(req, res, next) {
  try {
    const items = await listUserNotifications(req.accessToken);
    return sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

export async function readNotificationHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) throw new AppError('Invalid notification ID.', 400);
    await markNotificationRead(id, req.accessToken);
    return sendSuccess(res, { id, isRead: true });
  } catch (err) {
    next(err);
  }
}
