import { sendSuccess, AppError, isValidUuid } from '../utils/response.js';
import { validateMenuItemPayload } from '../validators/requestValidators.js';
import { getStaffProfileByUserId } from '../services/authservice.js';
import {
  listActiveMenu,
  getTodaysMenu,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../services/itemsservice.js';

export async function getItems(req, res, next) {
  try {
    const { category, shopType, search } = req.query;
    const items = await listActiveMenu({ category, shopType, search });
    return sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

export async function getTodayMenuHandler(req, res, next) {
  try {
    const menu = await getTodaysMenu();
    return sendSuccess(res, menu);
  } catch (err) {
    next(err);
  }
}

export async function createItemHandler(req, res, next) {
  try {
    const staff = await getStaffProfileByUserId(req.user.id);
    if (!staff?.shop_id) {
      throw new AppError('Staff account is not assigned to a shop.', 403, 'NO_SHOP_ASSIGNED');
    }
    const payload = validateMenuItemPayload(req.body, false);
    const created = await createMenuItem(staff.shop_id, payload, req.accessToken);
    return sendSuccess(res, created, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateItemHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) throw new AppError('Invalid item ID.', 400);
    const staff = await getStaffProfileByUserId(req.user.id);
    if (!staff?.shop_id) {
      throw new AppError('Staff account is not assigned to a shop.', 403, 'NO_SHOP_ASSIGNED');
    }
    const payload = validateMenuItemPayload(req.body, true);
    const updated = await updateMenuItem(id, staff.shop_id, payload, req.accessToken);
    return sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteItemHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) throw new AppError('Invalid item ID.', 400);
    const staff = await getStaffProfileByUserId(req.user.id);
    if (!staff?.shop_id) {
      throw new AppError('Staff account is not assigned to a shop.', 403, 'NO_SHOP_ASSIGNED');
    }
    await deleteMenuItem(id, staff.shop_id, req.accessToken);
    return sendSuccess(res, { deleted: true, id });
  } catch (err) {
    next(err);
  }
}
