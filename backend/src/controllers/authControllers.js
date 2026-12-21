import { sendSuccess } from '../utils/response.js';
import { getStaffProfileByUserId, getStudentProfileByUserId } from '../services/authservice.js';

export async function getMe(req, res, next) {
  try {
    const profile =
      req.user.role === 'student'
        ? await getStudentProfileByUserId(req.user.id).catch(() => null)
        : await getStaffProfileByUserId(req.user.id).catch(() => null);

    return sendSuccess(res, {
      user: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
      },
      profile,
    });
  } catch (err) {
    next(err);
  }
}

export function validateSession(req, res) {
  return sendSuccess(res, {
    valid: true,
    role: req.user.role,
    userId: req.user.id,
  });
}
