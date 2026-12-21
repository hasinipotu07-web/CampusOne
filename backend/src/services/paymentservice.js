import crypto from 'crypto';
import { env, hasRazorpay } from '../config/env.js';
import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../utils/response.js';

/**
 * Payment service (Razorpay-ready).
 * NEVER fabricates successful payment responses when credentials are absent.
 */

export function ensureRazorpayConfigured() {
  if (!hasRazorpay) {
    throw new AppError(
      'Payment gateway is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.',
      503,
      'PAYMENT_NOT_CONFIGURED'
    );
  }
}

export function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  ensureRazorpayConfigured();
  const payload = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(payload)
    .digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature || ''), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyWebhookSignature(rawBody, receivedSignature) {
  if (!env.razorpayWebhookSecret) {
    throw new AppError(
      'Webhook secret is not configured. Set RAZORPAY_WEBHOOK_SECRET in backend/.env.',
      503,
      'WEBHOOK_NOT_CONFIGURED'
    );
  }
  const expected = crypto
    .createHmac('sha256', env.razorpayWebhookSecret)
    .update(rawBody)
    .digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(receivedSignature || ''), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function recordPaymentStatus({ reservationId, providerPaymentId, providerOrderId, amount, status }) {
  if (!supabaseAdmin) {
    throw new AppError('SUPABASE_SERVICE_ROLE_KEY is required to record verified payments.', 503, 'SUPABASE_NOT_CONFIGURED');
  }
  const { error } = await supabaseAdmin.from('payments').upsert(
    {
      reservation_id: reservationId,
      provider: 'razorpay',
      provider_order_id: providerOrderId,
      provider_payment_id: providerPaymentId,
      amount,
      status,
    },
    { onConflict: 'provider_order_id' }
  );
  if (error) throw new AppError(error.message, 500, 'PAYMENT_RECORD_FAILED');
}
