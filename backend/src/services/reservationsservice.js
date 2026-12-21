import { supabaseAdmin, createUserClient } from '../config/supabase.js';
import { AppError } from '../utils/response.js';

function requireUserClient(accessToken) {
  const client = createUserClient(accessToken);
  if (!client) throw new AppError('Supabase is not configured.', 503, 'SUPABASE_NOT_CONFIGURED');
  return client;
}

/**
 * Create a reservation via atomic PostgreSQL RPC so prices and stock
 * are ALWAYS validated server-side (never trusting client totals).
 */
export async function createOrder({ canteenId, items }, accessToken) {
  const client = requireUserClient(accessToken);
  const { data, error } = await client.rpc('create_reservation', {
    p_canteen_id: canteenId,
    p_items: items,
  });
  if (error) throw new AppError(error.message, 400, 'ORDER_CREATE_FAILED');
  return { reservationId: data };
}

export async function listStudentOrders(accessToken) {
  const client = requireUserClient(accessToken);
  const { data, error } = await client
    .from('reservations')
    .select('*, canteen:canteens(*), items:reservation_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw new AppError(error.message, 500, 'DB_ERROR');
  return data || [];
}

export async function getOrderById(orderId, accessToken) {
  const client = requireUserClient(accessToken);
  const { data, error } = await client
    .from('reservations')
    .select('*, canteen:canteens(*), items:reservation_items(*), student:profiles(*)')
    .eq('id', orderId)
    .single();
  if (error) throw new AppError('Order not found.', 404, 'ORDER_NOT_FOUND');
  return data;
}

export async function listStaffOrders(accessToken, { status } = {}) {
  const client = requireUserClient(accessToken);
  let query = client
    .from('reservations')
    .select('*, student:profiles(*), items:reservation_items(*)')
    .order('created_at', { ascending: false });
  if (status) query = query.eq('status', status);
  const { data, error } = await query;
  if (error) throw new AppError(error.message, 500, 'DB_ERROR');
  return data || [];
}

export async function acceptOrderWithPickup(orderId, pickupMinutes, accessToken) {
  const client = requireUserClient(accessToken);
  const { error } = await client.rpc('update_reservation_status', {
    p_reservation_id: orderId,
    p_new_status: 'confirmed',
  });
  if (error) throw new AppError(error.message, 400, 'ORDER_ACCEPT_FAILED');

  const admin = supabaseAdmin || client;
  const { error: etaErr } = await admin
    .from('reservations')
    .update({ estimated_pickup_minutes: pickupMinutes })
    .eq('id', orderId);
  if (etaErr && !etaErr.message?.toLowerCase().includes('estimated_pickup_minutes')) {
    console.warn('[reservationsservice] Could not set estimated_pickup_minutes:', etaErr.message);
  }

  return { orderId, status: 'confirmed', estimatedPickupMinutes: pickupMinutes };
}

export async function rejectOrder(orderId, accessToken) {
  const client = requireUserClient(accessToken);
  const { error } = await client.rpc('update_reservation_status', {
    p_reservation_id: orderId,
    p_new_status: 'cancelled',
  });
  if (error) throw new AppError(error.message, 400, 'ORDER_REJECT_FAILED');
  return { orderId, status: 'cancelled' };
}

export async function updateOrderStatus(orderId, newStatus, accessToken) {
  const allowed = new Set(['pending', 'confirmed', 'ready', 'collected', 'cancelled']);
  if (!allowed.has(newStatus)) {
    throw new AppError(`Invalid status: ${newStatus}`, 400, 'INVALID_STATUS');
  }
  const client = requireUserClient(accessToken);
  const { error } = await client.rpc('update_reservation_status', {
    p_reservation_id: orderId,
    p_new_status: newStatus,
  });
  if (error) throw new AppError(error.message, 400, 'STATUS_UPDATE_FAILED');
  return { orderId, status: newStatus };
}
