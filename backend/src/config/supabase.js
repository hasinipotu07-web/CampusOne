import { createClient } from '@supabase/supabase-js';
import { env, hasSupabaseAdmin, hasSupabasePublic } from './env.js';

/**
 * Privileged Supabase admin client (service-role key).
 * NEVER exposed to the browser. Only initialized when credentials are present.
 */
export const supabaseAdmin = hasSupabaseAdmin
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;

/** Public Supabase client (anon key) for token verification fallback. */
export const supabasePublic = hasSupabasePublic
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;

export const supabase = supabaseAdmin || supabasePublic;

/**
 * Create a user-scoped Supabase client using the caller's Bearer JWT
 * so PostgreSQL RLS policies remain enforced.
 */
export function createUserClient(accessToken) {
  const key = env.supabaseAnonKey || env.supabaseServiceRoleKey;
  if (!env.supabaseUrl || !key) return null;
  return createClient(env.supabaseUrl, key, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
