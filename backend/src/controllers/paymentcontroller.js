import { sendSuccess, AppError } from '../utils/response.js';
import {
  ensureRazorpayConfigured,
  verifyRazorpaySignature,
  verifyWebhookSignature,
  recordPaymentStatus,
} from '../services/paymentservice.js';

export async function initiatePaymentHandler(_req, _res, next) {
  try {
    ensureRazorpayConfigured();
    throw new AppError(
      'Razorpay order creation requires installing the razorpay SDK and setting merchant keys.',
      501,
      'PAYMENT_NOT_IMPLEMENTED'
    );
  } catch (err) {
    next(err);
  }
}

export async function verifyPaymentHandler(req, res, next) {
  try {
    const { reservationId, orderId, paymentId, signature, amount } = req.body || {};
    const valid = verifyRazorpaySignature({ orderId, paymentId, signature });
    if (!valid) {
      throw new AppError('Invalid payment signature.', 400, 'INVALID_SIGNATURE');
    }
    await recordPaymentStatus({
      reservationId,
      providerOrderId: orderId,
      providerPaymentId: paymentId,
      amount: Number(amount),
      status: 'paid',
    });
    return sendSuccess(res, { verified: true, paymentId });
  } catch (err) {
    next(err);
  }
}

export async function paymentWebhookHandler(req, res, next) {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = JSON.stringify(req.body || {});
    const valid = verifyWebhookSignature(rawBody, signature);
    if (!valid) {
      throw new AppError('Invalid webhook signature.', 400, 'INVALID_WEBHOOK_SIGNATURE');
    }
    return sendSuccess(res, { received: true });
  } catch (err) {
    next(err);
  }
}
