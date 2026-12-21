import { supabaseAdmin, supabase } from '../config/supabase.js';
import { AppError } from '../utils/response.js';

export async function getStaffProfileByUserId(userId) {
  const client = supabaseAdmin || supabase;
  if (!client) {
    throw new AppError('Supabase client is not configured.', 503, 'SUPABASE_NOT_CONFIGURED');
  }
  const { data, error } = await client
    .from('staff_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new AppError(error.message, 500, 'DB_ERROR');
  return data;
}

export async function getStudentProfileByUserId(userId) {
  const client = supabaseAdmin || supabase;
  if (!client) {
    throw new AppError('Supabase client is not configured.', 503, 'SUPABASE_NOT_CONFIGURED');
  }
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new AppError(error.message, 500, 'DB_ERROR');
  return data;
}
