import { createUserClient, supabaseAdmin } from '../config/supabase.js';
import { AppError, generatePickupTokenPair, hashPickupToken } from '../utils/response.js';

/**
 * Generates a single-use random pickup token for an order and stores only
 * the SHA-256 hash in pickup_tokens (no student PII encoded in the QR).
 */
export async function issuePickupToken(reservationId, userId) {
  if (!supabaseAdmin) {
    throw new AppError('SUPABASE_SERVICE_ROLE_KEY is required to issue pickup tokens.', 503, 'SUPABASE_NOT_CONFIGURED');
  }

  const { data: order, error: orderErr } = await supabaseAdmin
    .from('reservations')
    .select('id, student_id, status')
    .eq('id', reservationId)
    .single();

  if (orderErr || !order) throw new AppError('Order not found.', 404, 'ORDER_NOT_FOUND');
  if (order.student_id !== userId) throw new AppError('Forbidden.', 403, 'FORBIDDEN');
  if (!['confirmed', 'ready'].includes(order.status)) {
    throw new AppError('QR pickup token is only available for accepted or ready orders.', 400, 'ORDER_NOT_READY');
  }

  const { rawToken, tokenHash } = generatePickupTokenPair();
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

  const { error } = await supabaseAdmin.from('pickup_tokens').insert({
    reservation_id: reservationId,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });

  if (error) throw new AppError(error.message, 500, 'TOKEN_CREATE_FAILED');
  return { token: rawToken, expiresAt };
}

/**
 * Validates a scanned QR token (supports both legacy UUID qr_token RPC and
 * hashed pickup_tokens table).
 */
export async function verifyPickupToken(rawToken, accessToken) {
  const client = createUserClient(accessToken);
  if (!client) throw new AppError('Supabase is not configured.', 503, 'SUPABASE_NOT_CONFIGURED');

  // 1. Try existing Phase 7 RPC for backward compatibility
  const { data: rpcData, error: rpcErr } = await client.rpc('get_reservation_by_qr_token', {
    p_qr_token: rawToken,
  });
  if (!rpcErr && rpcData) {
    return rpcData;
  }

  // 2. Fallback to hashed pickup_tokens lookup (requires admin client)
  if (!supabaseAdmin) {
    throw new AppError(rpcErr?.message || 'Invalid or unrecognized QR token.', 400, 'INVALID_QR');
  }

  const tokenHash = hashPickupToken(rawToken);
  const { data: tokenRow, error } = await supabaseAdmin
    .from('pickup_tokens')
    .select('*, reservation:reservations(*, student:profiles(name, roll_number, mobile), items:reservation_items(*))')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (error || !tokenRow) throw new AppError('Invalid or unrecognized QR code.', 404, 'INVALID_QR');
  if (tokenRow.redeemed_at) throw new AppError('This QR code has already been redeemed.', 409, 'QR_ALREADY_USED');
  if (new Date(tokenRow.expires_at).getTime() < Date.now()) {
    throw new AppError('This QR code has expired.', 410, 'QR_EXPIRED');
  }

  return tokenRow.reservation;
}
