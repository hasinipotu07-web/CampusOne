import { supabase } from '../config/supabase.js';
import { sendError } from '../utils/response.js';

const VALID_ROLES = new Set(['student', 'canteen_staff', 'bookstore_staff']);

/**
 * Verifies the Supabase Bearer JWT from the Authorization header.
 * Attaches req.user and req.accessToken on success.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return sendError(res, 'Authentication required.', 401, 'UNAUTHORIZED');
    }

    if (!supabase) {
      return sendError(
        res,
        'Backend Supabase client is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to backend/.env.',
        503,
        'SUPABASE_NOT_CONFIGURED'
      );
    }

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return sendError(res, 'Invalid or expired session token.', 401, 'INVALID_TOKEN');
    }

    const rawRole = data.user.user_metadata?.role;
    const role = VALID_ROLES.has(rawRole) ? rawRole : 'student';

    req.user = {
      id: data.user.id,
      email: data.user.email || '',
      role,
      metadata: data.user.user_metadata || {},
    };
    req.accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}
