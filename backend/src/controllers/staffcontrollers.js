import { sendSuccess, AppError, isValidUuid } from '../utils/response.js';
import { validatePickupMinutes } from '../validators/requestValidators.js';
import {
  listStaffOrders,
  acceptOrderWithPickup,
  rejectOrder,
  updateOrderStatus,
} from '../services/reservationsservice.js';

export async function getStaffOrdersHandler(req, res, next) {
  try {
    const { status } = req.query;
    const orders = await listStaffOrders(req.accessToken, { status });
    return sendSuccess(res, orders);
  } catch (err) {
    next(err);
  }
}

export async function acceptOrderHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) throw new AppError('Invalid order ID.', 400);
    const pickupMinutes = validatePickupMinutes(req.body?.pickupMinutes ?? 10);
    const result = await acceptOrderWithPickup(id, pickupMinutes, req.accessToken);
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

export async function rejectOrderHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) throw new AppError('Invalid order ID.', 400);
    const result = await rejectOrder(id, req.accessToken);
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

export async function updateStatusHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) throw new AppError('Invalid order ID.', 400);
    const result = await updateOrderStatus(id, req.body?.status, req.accessToken);
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}
