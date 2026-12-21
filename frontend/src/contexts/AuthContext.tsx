/**
 * AuthContext — global authentication state for CampusOne.
 *
 * Responsibilities:
 * - Initialize from the existing Supabase session on mount
 * - Subscribe to Supabase auth state changes (login / logout / OAuth redirect / token refresh)
 * - Automatically resolve and persist roles for first-time Google OAuth users
 * - Expose user, loading, isAuthenticated, and logout() to all consumers
 * - Clean up the auth subscription on unmount
 */

import {
  createContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
import {
  signOut,
  consumePendingOAuthRole,
  persistOAuthUserRole,
} from '@/services/auth/auth.service';
import { isValidRole, type AuthContextValue, type AuthUser, type UserRole } from '@/types';

// ─────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null);

// ─────────────────────────────────────────────
// Helper
// ─────────────────────────────────────────────

interface SupabaseLikeUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}

/**
 * Derive our AuthUser from a Supabase User object.
 *
 * For existing email/password or already-assigned accounts, `user_metadata.role` is used.
 * For first-time Google OAuth users (who arrive without a `role` field in user_metadata),
 * uses the pending role saved right before the OAuth redirect, or defaults to 'student',
 * and persists it back to Supabase user_metadata so future logins keep the same role.
 */
async function resolveAuthUser(supabaseUser: SupabaseLikeUser | null): Promise<AuthUser | null> {
  if (!supabaseUser) return null;

  const metadata = supabaseUser.user_metadata ?? {};
  const rawRole = metadata.role;

  let role: UserRole;

  if (isValidRole(rawRole)) {
    role = rawRole;
    // Clear any leftover pending role flag if user already has a valid role
    consumePendingOAuthRole();
  } else {
    const pendingRole = consumePendingOAuthRole();
    role = pendingRole ?? 'student';
    // Persist the resolved role to Supabase user_metadata (best effort)
    await persistOAuthUserRole(role, metadata);
  }

  const name =
    (typeof metadata.full_name === 'string' && metadata.full_name.trim()) ||
    (typeof metadata.name === 'string' && metadata.name.trim()) ||
    undefined;

  const avatarUrl =
    (typeof metadata.avatar_url === 'string' && metadata.avatar_url.trim()) ||
    (typeof metadata.picture === 'string' && metadata.picture.trim()) ||
    undefined;

  return {
    id: supabaseUser.id,
    email: supabaseUser.email ?? '',
    role,
    name,
    avatarUrl,
  };
}

// ─────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const handleSessionUser = async (supabaseUser: SupabaseLikeUser | null) => {
      const resolved = await resolveAuthUser(supabaseUser);
      if (active) {
        setUser(resolved);
        setLoading(false);
      }
    };

    // Restore an existing Supabase session (including right after OAuth redirect)
    supabase.auth.getSession().then(({ data: { session } }) => {
      void handleSessionUser(session?.user ?? null);
    });

    // Subscribe to auth state changes (SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        void handleSessionUser(session?.user ?? null);
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const logout = useCallback(async () => {
    await signOut();
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    isAuthenticated: user !== null,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
