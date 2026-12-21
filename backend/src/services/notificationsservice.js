import { createUserClient } from '../config/supabase.js';
import { AppError } from '../utils/response.js';

export async function listUserNotifications(accessToken) {
  const client = createUserClient(accessToken);
  if (!client) throw new AppError('Supabase is not configured.', 503, 'SUPABASE_NOT_CONFIGURED');

  const { data, error } = await client
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new AppError(error.message, 500, 'DB_ERROR');
  return data || [];
}

export async function markNotificationRead(notificationId, accessToken) {
  const client = createUserClient(accessToken);
  if (!client) throw new AppError('Supabase is not configured.', 503, 'SUPABASE_NOT_CONFIGURED');

  const { error } = await client
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);

  if (error) throw new AppError(error.message, 400, 'UPDATE_FAILED');
}
