import { sendSuccess, AppError, isValidUuid } from '../utils/response.js';
import { validateCreateOrder } from '../validators/requestValidators.js';
import {
  createOrder,
  listStudentOrders,
  getOrderById,
} from '../services/reservationsservice.js';

export async function createOrderHandler(req, res, next) {
  try {
    const validated = validateCreateOrder(req.body);
    const result = await createOrder(validated, req.accessToken);
    return sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
}

export async function getMyOrdersHandler(req, res, next) {
  try {
    const orders = await listStudentOrders(req.accessToken);
    return sendSuccess(res, orders);
  } catch (err) {
    next(err);
  }
}

export async function getOrderByIdHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) throw new AppError('Invalid order ID.', 400);
    const order = await getOrderById(id, req.accessToken);
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
}
