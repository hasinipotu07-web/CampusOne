/**
 * Authentication service — thin abstraction over Supabase Auth.
 *
 * ARCHITECTURE RULES:
 * - Only the anon key is used (via the supabase client from src/lib/supabase.ts)
 * - Passwords are NEVER stored or hashed manually — Supabase Auth handles everything
 * - Google OAuth is the primary one-click sign-in / sign-up method
 * - Roles are embedded in user_metadata; unknown roles for OAuth users default to 'student'
 * - Authorization enforcement belongs to PostgreSQL RLS, not this layer
 */

import { supabase } from '@/lib/supabase';
import { isValidRole, type UserRole } from '@/types';

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────

const PENDING_OAUTH_ROLE_KEY = 'campusone_pending_oauth_role';

export function setPendingOAuthRole(role: UserRole): void {
  try {
    localStorage.setItem(PENDING_OAUTH_ROLE_KEY, role);
  } catch {
    // Ignore storage errors (e.g. restricted browsing modes)
  }
}

export function consumePendingOAuthRole(): UserRole | null {
  try {
    const raw = localStorage.getItem(PENDING_OAUTH_ROLE_KEY);
    localStorage.removeItem(PENDING_OAUTH_ROLE_KEY);
    return isValidRole(raw) ? raw : null;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export interface StudentSignUpData {
  email: string;
  password: string;
}

export interface StaffSignUpData {
  name: string;
  mobileNumber: string;
  email: string;
  password: string;
  /** Only 'canteen_staff' or 'bookstore_staff' — validated here before sending */
  staffType: 'canteen_staff' | 'bookstore_staff';
}

export interface SignInData {
  email: string;
  password: string;
}

export interface AuthServiceResult<T = undefined> {
  data: T;
  error: string | null;
}

// ─────────────────────────────────────────────
// GOOGLE OAUTH (PRIMARY SIGN IN / SIGN UP)
// ─────────────────────────────────────────────

/**
 * Start one-click Google sign-in / sign-up via Supabase OAuth.
 *
 * Stores the intended role ('student', 'canteen_staff', or 'bookstore_staff')
 * locally before redirecting so AuthContext can persist it to user_metadata
 * for first-time Google users on return.
 */
export async function signInWithGoogle(
  intendedRole: UserRole = 'student',
  redirectPath?: string
): Promise<AuthServiceResult> {
  if (!isValidRole(intendedRole)) {
    return { data: undefined, error: 'Invalid account role selected.' };
  }

  setPendingOAuthRole(intendedRole);

  const defaultRedirect =
    intendedRole === 'student'
      ? '/dashboard'
      : intendedRole === 'canteen_staff'
        ? '/staff/canteen'
        : '/staff/bookstore';

  const targetPath = redirectPath && redirectPath.startsWith('/') ? redirectPath : defaultRedirect;
  const redirectTo = `${window.location.origin}${targetPath}`;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    consumePendingOAuthRole();
    return { data: undefined, error: mapAuthError(error.message) };
  }

  return { data: undefined, error: null };
}

/**
 * Persist a role (and optional name/staff_type) to the current Supabase user's metadata.
 * Called once for newly created OAuth users that don't yet have a role assigned.
 */
export async function persistOAuthUserRole(
  role: UserRole,
  metadata?: Record<string, unknown>
): Promise<boolean> {
  const payload: Record<string, unknown> = {
    role,
  };

  if (role === 'canteen_staff' || role === 'bookstore_staff') {
    payload.staff_type = role;
  }

  const displayName =
    (typeof metadata?.full_name === 'string' && metadata.full_name.trim()) ||
    (typeof metadata?.name === 'string' && metadata.name.trim()) ||
    '';
  if (displayName && !metadata?.name) {
    payload.name = displayName;
  }

  const { error } = await supabase.auth.updateUser({ data: payload });
  if (error) {
    console.warn('[auth.service] Failed to persist OAuth role metadata:', error.message);
    return false;
  }
  return true;
}

// ─────────────────────────────────────────────
// STUDENT REGISTRATION (EMAIL/PASSWORD)
// ─────────────────────────────────────────────

/**
 * Register a new student.
 * The role 'student' is set server-side in user_metadata.
 */
export async function registerStudent(
  input: StudentSignUpData
): Promise<AuthServiceResult> {
  const { error } = await supabase.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      data: {
        role: 'student' satisfies UserRole,
      },
    },
  });

  if (error) {
    return { data: undefined, error: mapAuthError(error.message) };
  }

  return { data: undefined, error: null };
}

// ─────────────────────────────────────────────
// STAFF REGISTRATION (EMAIL/PASSWORD)
// ─────────────────────────────────────────────

/**
 * Register a new staff member.
 */
export async function registerStaff(
  input: StaffSignUpData
): Promise<AuthServiceResult> {
  if (
    input.staffType !== 'canteen_staff' &&
    input.staffType !== 'bookstore_staff'
  ) {
    return { data: undefined, error: 'Invalid staff type selected.' };
  }

  const { error } = await supabase.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      data: {
        role: input.staffType satisfies UserRole,
        name: input.name.trim(),
        mobile_number: input.mobileNumber.trim(),
        staff_type: input.staffType,
      },
    },
  });

  if (error) {
    return { data: undefined, error: mapAuthError(error.message) };
  }

  return { data: undefined, error: null };
}

// ─────────────────────────────────────────────
// SIGN IN (EMAIL/PASSWORD)
// ─────────────────────────────────────────────

/**
 * Sign in with email + password.
 * Returns the resolved role derived from user_metadata.
 */
export async function signIn(
  input: SignInData
): Promise<AuthServiceResult<{ role: UserRole } | undefined>> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email.trim().toLowerCase(),
    password: input.password,
  });

  if (error) {
    return { data: undefined, error: mapAuthError(error.message) };
  }

  const rawRole = data.user?.user_metadata?.role;
  const resolvedRole: UserRole = isValidRole(rawRole) ? rawRole : 'student';

  return { data: { role: resolvedRole }, error: null };
}

// ─────────────────────────────────────────────
// SIGN OUT
// ─────────────────────────────────────────────

export async function signOut(): Promise<void> {
  consumePendingOAuthRole();
  await supabase.auth.signOut();
}

// ─────────────────────────────────────────────
// PROFILE COMPLETION CHECK
// ─────────────────────────────────────────────

/**
 * Checks whether the student has completed their mandatory profile
 * in the `profiles` table.
 */
export async function hasCompletedStudentProfile(
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error checking profile completion:', error);
    return false;
  }

  return data !== null;
}

// ─────────────────────────────────────────────
// ERROR MAPPING
// ─────────────────────────────────────────────

/**
 * Map raw Supabase error messages to user-friendly strings.
 * Never expose raw internal error details to users.
 */
function mapAuthError(message: string): string {
  const m = message.toLowerCase();

  if (m.includes('invalid login credentials') || m.includes('invalid credentials')) {
    return 'Invalid email or password. Please try again.';
  }
  if (m.includes('user already registered') || m.includes('already been registered') || m.includes('email already')) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (m.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.';
  }
  if (m.includes('unable to validate email address')) {
    return 'Please enter a valid email address.';
  }
  if (m.includes('email not confirmed')) {
    return 'Please verify your email address before signing in. Check your inbox.';
  }
  if (m.includes('provider is not enabled') || m.includes('unsupported provider')) {
    return 'Google Sign-In is not enabled yet in Supabase. Please enable the Google provider in your Supabase Dashboard under Authentication → Providers.';
  }
  if (m.includes('signup is disabled')) {
    return 'New registrations are currently disabled. Please contact support.';
  }
  if (m.includes('network') || m.includes('fetch')) {
    return 'Network error. Please check your internet connection and try again.';
  }
  if (m.includes('rate limit') || m.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }

  return 'An unexpected error occurred. Please try again.';
}
