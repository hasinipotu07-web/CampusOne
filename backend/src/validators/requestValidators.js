import { AppError, isValidUuid } from '../utils/response.js';

export function validateCreateOrder(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body is required.', 400);
  }
  const { canteenId, items } = body;
  if (!isValidUuid(canteenId)) {
    throw new AppError('A valid canteenId UUID is required.', 400);
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('Order must include at least one item.', 400);
  }
  const normalized = items.map((entry, idx) => {
    const itemId = entry?.item_id || entry?.itemId;
    const qty = Number(entry?.quantity);
    if (!isValidUuid(itemId)) {
      throw new AppError(`Invalid item_id at index ${idx}.`, 400);
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new AppError(`Quantity at index ${idx} must be an integer between 1 and 50.`, 400);
    }
    return { item_id: itemId, quantity: qty };
  });
  return { canteenId, items: normalized };
}

export function validatePickupMinutes(value) {
  const minutes = Number(value);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
    throw new AppError('pickupMinutes must be an integer between 1 and 180.', 400);
  }
  return minutes;
}

export function validateMenuItemPayload(body, partial = false) {
  const out = {};
  if (!partial || body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim().length < 2) {
      throw new AppError('Item name must be at least 2 characters.', 400);
    }
    out.name = body.name.trim();
  }
  if (!partial || body.category !== undefined) {
    if (typeof body.category !== 'string' || body.category.trim().length < 2) {
      throw new AppError('Category is required.', 400);
    }
    out.category = body.category.trim();
  }
  if (!partial || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0 || price > 10000) {
      throw new AppError('Price must be a positive number.', 400);
    }
    out.price = Number(price.toFixed(2));
  }
  if (!partial || body.available_quantity !== undefined) {
    const qty = Number(body.available_quantity ?? 0);
    if (!Number.isInteger(qty) || qty < 0) {
      throw new AppError('available_quantity must be a non-negative integer.', 400);
    }
    out.available_quantity = qty;
  }
  if (body.description !== undefined) {
    out.description = typeof body.description === 'string' ? body.description.trim() || null : null;
  }
  if (body.image_url !== undefined) {
    out.image_url = typeof body.image_url === 'string' ? body.image_url.trim() || null : null;
  }
  if (body.is_available !== undefined) {
    out.is_available = Boolean(body.is_available);
  }
  return out;
}
