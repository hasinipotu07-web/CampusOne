import { sendError } from '../utils/response.js';

export function notFoundHandler(req, res) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND');
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  const status = Number(err.status || err.statusCode || 500);
  const message = status >= 500 ? 'Internal server error' : err.message || 'Request failed';

  if (status >= 500) {
    console.error('[CampusOne Backend Error]', err);
  }

  return sendError(res, message, status, err.code);
}
