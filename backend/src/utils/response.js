import crypto from 'crypto';

export function sendSuccess(res, data = null, status = 200, meta = undefined) {
  const body = { success: true, data };
  if (meta !== undefined) body.meta = meta;
  return res.status(status).json(body);
}

export function sendError(res, message = 'Internal server error', status = 500, code = undefined) {
  const body = { success: false, error: message };
  if (code) body.code = code;
  return res.status(status).json(body);
}

export class AppError extends Error {
  constructor(message, status = 400, code = 'BAD_REQUEST') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Generate a cryptographically random QR pickup token and its SHA-256 hash. */
export function generatePickupTokenPair() {
  const rawToken = crypto.randomBytes(24).toString('base64url');
  const tokenHash = hashPickupToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashPickupToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function isValidUuid(value) {
  return typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
