import { sendSuccess, AppError, isValidUuid } from '../utils/response.js';
import { issuePickupToken, verifyPickupToken } from '../services/qrservice.js';

export async function issueQrHandler(req, res, next) {
  try {
    const { reservationId } = req.params;
    if (!isValidUuid(reservationId)) throw new AppError('Invalid reservation ID.', 400);
    const result = await issuePickupToken(reservationId, req.user.id);
    return sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
}

export async function verifyQrHandler(req, res, next) {
  try {
    const token = req.body?.token || req.params?.token;
    if (!token || typeof token !== 'string') {
      throw new AppError('QR token is required.', 400, 'MISSING_QR_TOKEN');
    }
    const reservation = await verifyPickupToken(token.trim(), req.accessToken);
    return sendSuccess(res, reservation);
  } catch (err) {
    next(err);
  }
}
