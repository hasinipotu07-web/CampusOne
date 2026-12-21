import { supabase } from '@/lib/supabase';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api';

export interface ApiResponse<T = unknown> {
  success?: boolean;
  data?: T;
  error?: string;
  code?: string;
  status?: string;
  message?: string;
}

/**
 * Lightweight API client connecting the React frontend to the Express backend.
 * In development, Vite proxies `/api` -> `http://localhost:5000`.
 * Automatically attaches the caller's Supabase Bearer JWT when signed in.
 */
export async function apiRequest<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;

  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const res = await fetch(`${API_BASE}${normalizedPath}`, {
    ...options,
    headers,
  });

  const payload = (await res.json().catch(() => ({}))) as ApiResponse<T>;

  if (!res.ok) {
    throw new Error(payload.error || payload.message || `Request failed (${res.status})`);
  }

  return (payload.data !== undefined ? payload.data : payload) as T;
}

export async function checkBackendHealth(): Promise<{ status: string; message: string }> {
  return apiRequest('/health');
}
