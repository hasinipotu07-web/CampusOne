-- =============================================================================
-- CAMPUSONE — Phase 9 Migration
-- File: 20261221_phase9_daily_menu_payments_qr.sql
-- Purpose: Safely extend existing CampusOne schema with:
--   - reservations.estimated_pickup_minutes & reservations.payment_status
--   - daily_menus & menu_items (dynamic Today's Menu publishing)
--   - payments (server-verified Razorpay transaction tracking)
--   - pickup_tokens (SHA-256 hashed single-use QR tokens)
--   - Row Level Security policies
--   - Public `product-images` storage bucket hint
--
-- SAFE & IDEMPOTENT: Does NOT drop or duplicate existing tables or data.
-- =============================================================================

-- 1. Extend existing reservations table safely
ALTER TABLE reservations
  ADD COLUMN IF NOT EXISTS estimated_pickup_minutes INTEGER
    CHECK (estimated_pickup_minutes IS NULL OR (estimated_pickup_minutes >= 1 AND estimated_pickup_minutes <= 180));

ALTER TABLE reservations
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'failed', 'refunded'));

-- 2. Daily menus (reusable catalogue stays in `items`; daily publishing lives here)
CREATE TABLE IF NOT EXISTS daily_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canteen_id UUID NOT NULL REFERENCES canteens(id) ON DELETE CASCADE,
  menu_date DATE NOT NULL DEFAULT CURRENT_DATE,
  title TEXT NOT NULL DEFAULT 'Today''s Menu',
  is_published BOOLEAN NOT NULL DEFAULT false,
  published_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (canteen_id, menu_date)
);

CREATE TABLE IF NOT EXISTS menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_menu_id UUID NOT NULL REFERENCES daily_menus(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  custom_price NUMERIC(10, 2) CHECK (custom_price IS NULL OR custom_price > 0),
  is_available BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (daily_menu_id, item_id)
);

-- 3. Payments table (never trust client-side payment success flags)
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'razorpay',
  provider_order_id TEXT UNIQUE,
  provider_payment_id TEXT UNIQUE,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Hashed single-use QR pickup tokens (zero student PII in QR payload)
CREATE TABLE IF NOT EXISTS pickup_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  redeemed_at TIMESTAMPTZ,
  redeemed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_daily_menus_date ON daily_menus(menu_date);
CREATE INDEX IF NOT EXISTS idx_menu_items_menu_id ON menu_items(daily_menu_id);
CREATE INDEX IF NOT EXISTS idx_payments_reservation_id ON payments(reservation_id);
CREATE INDEX IF NOT EXISTS idx_pickup_tokens_reservation_id ON pickup_tokens(reservation_id);

-- 5. Enable Row Level Security
ALTER TABLE daily_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE pickup_tokens ENABLE ROW LEVEL SECURITY;

-- Public/authenticated read for published daily menus
DROP POLICY IF EXISTS "Read published daily menus" ON daily_menus;
CREATE POLICY "Read published daily menus"
  ON daily_menus FOR SELECT
  USING (is_published = true OR auth.uid() IN (
    SELECT user_id FROM staff_profiles WHERE shop_id = daily_menus.canteen_id
  ));

DROP POLICY IF EXISTS "Staff manage own daily menus" ON daily_menus;
CREATE POLICY "Staff manage own daily menus"
  ON daily_menus FOR ALL
  USING (auth.uid() IN (
    SELECT user_id FROM staff_profiles WHERE shop_id = daily_menus.canteen_id
  ))
  WITH CHECK (auth.uid() IN (
    SELECT user_id FROM staff_profiles WHERE shop_id = daily_menus.canteen_id
  ));

DROP POLICY IF EXISTS "Read menu items" ON menu_items;
CREATE POLICY "Read menu items"
  ON menu_items FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Staff manage own menu items" ON menu_items;
CREATE POLICY "Staff manage own menu items"
  ON menu_items FOR ALL
  USING (EXISTS (
    SELECT 1 FROM daily_menus dm
    JOIN staff_profiles sp ON sp.shop_id = dm.canteen_id
    WHERE dm.id = menu_items.daily_menu_id AND sp.user_id = auth.uid()
  ));

-- Students read only their own payments; staff read payments for their shop
DROP POLICY IF EXISTS "Read own or shop payments" ON payments;
CREATE POLICY "Read own or shop payments"
  ON payments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM reservations r
    WHERE r.id = payments.reservation_id
      AND (r.student_id = auth.uid() OR r.canteen_id IN (
        SELECT shop_id FROM staff_profiles WHERE user_id = auth.uid()
      ))
  ));

-- Pickup tokens are server-managed via service_role / backend; deny direct client writes
DROP POLICY IF EXISTS "Deny direct pickup token access" ON pickup_tokens;
CREATE POLICY "Deny direct pickup token access"
  ON pickup_tokens FOR SELECT
  USING (false);

-- 6. Storage bucket reminder:
-- Create a public bucket named `product-images` in Supabase Dashboard -> Storage
-- for staff product image uploads.
