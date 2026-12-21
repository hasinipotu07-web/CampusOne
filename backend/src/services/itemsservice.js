import { supabaseAdmin, supabase, createUserClient } from '../config/supabase.js';
import { AppError } from '../utils/response.js';

function getClient(accessToken) {
  if (accessToken) {
    const userClient = createUserClient(accessToken);
    if (userClient) return userClient;
  }
  const client = supabaseAdmin || supabase;
  if (!client) throw new AppError('Supabase is not configured.', 503, 'SUPABASE_NOT_CONFIGURED');
  return client;
}

export async function listActiveMenu({ category, shopType, search } = {}) {
  const client = getClient();
  let query = client
    .from('items')
    .select('*, canteen:canteens(*)')
    .order('category')
    .order('name');

  if (category && category !== 'All') {
    query = query.eq('category', category);
  }
  if (search && search.trim()) {
    query = query.ilike('name', `%${search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw new AppError(error.message, 500, 'DB_ERROR');

  if (shopType) {
    return (data || []).filter((item) => item.canteen?.type === shopType);
  }
  return data || [];
}

export async function getTodaysMenu() {
  const client = getClient();
  const today = new Date().toISOString().slice(0, 10);

  // Use daily_menus if migration is applied; gracefully fall back to active canteen items
  const { data: daily, error: dailyErr } = await client
    .from('daily_menus')
    .select('id, menu_date, is_published, menu_items(item_id, custom_price, is_available, item:items(*))')
    .eq('menu_date', today)
    .eq('is_published', true)
    .maybeSingle();

  if (!dailyErr && daily && Array.isArray(daily.menu_items) && daily.menu_items.length > 0) {
    return {
      source: 'daily_menus',
      date: today,
      items: daily.menu_items.map((mi) => ({
        ...mi.item,
        price: mi.custom_price ?? mi.item?.price,
        is_available: mi.is_available && mi.item?.is_available,
      })),
    };
  }

  const items = await listActiveMenu({ shopType: 'canteen' });
  return { source: 'items_live', date: today, items };
}

export async function createMenuItem(shopId, payload, accessToken) {
  const client = supabaseAdmin || getClient(accessToken);
  const { data, error } = await client
    .from('items')
    .insert({ ...payload, canteen_id: shopId })
    .select('*')
    .single();
  if (error) throw new AppError(error.message, 400, 'ITEM_CREATE_FAILED');
  return data;
}

export async function updateMenuItem(itemId, shopId, payload, accessToken) {
  const client = supabaseAdmin || getClient(accessToken);
  const { data, error } = await client
    .from('items')
    .update(payload)
    .eq('id', itemId)
    .eq('canteen_id', shopId)
    .select('*')
    .single();
  if (error) throw new AppError(error.message, 400, 'ITEM_UPDATE_FAILED');
  return data;
}

export async function deleteMenuItem(itemId, shopId, accessToken) {
  const client = supabaseAdmin || getClient(accessToken);
  const { error } = await client
    .from('items')
    .delete()
    .eq('id', itemId)
    .eq('canteen_id', shopId);
  if (error) throw new AppError(error.message, 400, 'ITEM_DELETE_FAILED');
}
