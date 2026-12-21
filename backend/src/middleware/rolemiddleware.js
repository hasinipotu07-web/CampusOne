import { sendError } from '../utils/response.js';

/**
 * Enforces that the authenticated user has one of the allowed roles.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', 401, 'UNAUTHORIZED');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'You do not have permission to perform this action.', 403, 'FORBIDDEN');
    }
    next();
  };
}
