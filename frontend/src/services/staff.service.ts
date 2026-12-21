// @ts-nocheck
import { supabase } from '@/lib/supabase';
import type { Reservation, StaffProfile, Item, QRReservationResult } from '@/types';

/**
 * Staff service — all data access is based on auth.uid() authorization.
 * No shopId is blindly trusted; RLS/RPCs enforce shop ownership.
 */

export const getCurrentStaffProfile = async (): Promise<StaffProfile | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('staff_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return {
    id: data.id,
    userId: data.user_id,
    name: data.name,
    mobileNumber: data.mobile,
    staffType: data.staff_type,
    shopId: data.shop_id,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
};

export const getShopReservations = async (): Promise<Reservation[]> => {
  const { data, error } = await supabase
    .from('reservations')
    .select(`
      *,
      student:profiles(*),
      items:reservation_items(*)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Reservation[];
};

export const getPendingReservationCount = async (): Promise<number> => {
  const { count, error } = await supabase
    .from('reservations')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending');

  if (error) throw error;
  return count || 0;
};

export const updateReservationStatus = async (
  reservationId: string,
  newStatus: string
): Promise<void> => {
  const { error } = await supabase.rpc('update_reservation_status', {
    p_reservation_id: reservationId,
    p_new_status: newStatus,
  });

  if (error) {
    throw new Error(error.message || 'Failed to update status');
  }
};

/**
 * Two-step staff workflow helper:
 * Step 1: Accept order ('confirmed')
 * Step 2: Set estimated pickup time in minutes (5, 10, 15, 20, or custom)
 */
export const acceptOrderWithPickupTime = async (
  reservationId: string,
  pickupMinutes: number
): Promise<void> => {
  if (!Number.isFinite(pickupMinutes) || pickupMinutes < 1 || pickupMinutes > 180) {
    throw new Error('Pickup time must be between 1 and 180 minutes.');
  }

  // First accept the order via existing RPC (enforces RLS & notifications)
  await updateReservationStatus(reservationId, 'confirmed');

  // Best-effort save of estimated_pickup_minutes if phase9 migration is applied
  const { error } = await supabase
    .from('reservations')
    .update({ estimated_pickup_minutes: Math.round(pickupMinutes) })
    .eq('id', reservationId);

  if (error && !error.message?.toLowerCase().includes('estimated_pickup_minutes')) {
    console.warn('Could not store estimated_pickup_minutes:', error.message);
  }
};

export const rejectOrder = async (reservationId: string): Promise<void> => {
  await updateReservationStatus(reservationId, 'cancelled');
};

export const getShopItems = async (): Promise<Item[]> => {
  const { data, error } = await supabase.rpc('get_shop_items');

  if (error) {
    throw new Error(error.message || 'Failed to load shop items');
  }

  return (data as Item[]) || [];
};

export const toggleItemAvailability = async (
  itemId: string,
  isAvailable: boolean
): Promise<void> => {
  const { error } = await supabase.rpc('toggle_item_availability', {
    p_item_id: itemId,
    p_is_available: isAvailable,
  });

  if (error) {
    throw new Error(error.message || 'Failed to update item availability');
  }
};

export interface UpsertShopItemInput {
  canteen_id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  available_quantity: number;
  image_url?: string | null;
  is_available?: boolean;
}

export const createShopItem = async (input: UpsertShopItemInput): Promise<Item> => {
  const { data, error } = await supabase
    .from('items')
    .insert({
      canteen_id: input.canteen_id,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      category: input.category,
      price: Number(input.price),
      available_quantity: Math.max(0, Math.round(Number(input.available_quantity))),
      image_url: input.image_url?.trim() || null,
      is_available: input.is_available ?? true,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message || 'Failed to add menu item.');
  return data as Item;
};

export const updateShopItem = async (
  itemId: string,
  input: Partial<UpsertShopItemInput>
): Promise<Item> => {
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.description !== undefined) payload.description = input.description.trim() || null;
  if (input.category !== undefined) payload.category = input.category;
  if (input.price !== undefined) payload.price = Number(input.price);
  if (input.available_quantity !== undefined) {
    payload.available_quantity = Math.max(0, Math.round(Number(input.available_quantity)));
  }
  if (input.image_url !== undefined) payload.image_url = input.image_url?.trim() || null;
  if (input.is_available !== undefined) payload.is_available = input.is_available;

  const { data, error } = await supabase
    .from('items')
    .update(payload)
    .eq('id', itemId)
    .select('*')
    .single();

  if (error) throw new Error(error.message || 'Failed to update menu item.');
  return data as Item;
};

export const deleteShopItem = async (itemId: string): Promise<void> => {
  const { error } = await supabase.from('items').delete().eq('id', itemId);
  if (error) throw new Error(error.message || 'Failed to delete menu item.');
};

/**
 * Upload a product image to the Supabase Storage `product-images` bucket.
 * Requires the `product-images` bucket to exist (created by phase9 migration/dashboard).
 */
export const uploadProductImage = async (file: File, shopId: string): Promise<string> => {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${shopId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(filePath, file, { cacheControl: '3600', upsert: true });

  if (uploadError) {
    throw new Error(uploadError.message || 'Failed to upload image.');
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
  return data.publicUrl;
};

export const getReservationByCode = async (code: string): Promise<QRReservationResult> => {
  const { data, error } = await supabase.rpc('get_reservation_by_code', {
    p_reservation_code: code,
  });

  if (error) {
    throw new Error(error.message || 'Order not found.');
  }

  return data as QRReservationResult;
};
