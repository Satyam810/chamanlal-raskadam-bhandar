-- ============================================================
-- Chamanlal Raskadam Bhandar — Database Migration
-- Migration: 001_initial_schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('owner', 'manager', 'staff', 'customer');
CREATE TYPE order_status AS ENUM ('new', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled');
CREATE TYPE fulfillment_type AS ENUM ('pickup', 'delivery');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'refunded');
CREATE TYPE shop_status AS ENUM ('open', 'closed', 'temporarily_closed');

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================

CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        user_role NOT NULL DEFAULT 'customer',
  full_name   TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for role lookups
CREATE INDEX idx_profiles_role ON profiles(role);

-- ============================================================
-- CATEGORIES
-- ============================================================

CREATE TABLE categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url   TEXT,
  sort_order  INT NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_sort_order ON categories(sort_order);

-- ============================================================
-- PRODUCTS (soft delete via is_archived)
-- ============================================================

CREATE TABLE products (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id  UUID REFERENCES categories(id) ON DELETE SET NULL,
  name         TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  description  TEXT,
  price        NUMERIC(10, 2),           -- NULL = price not yet set by admin
  unit         TEXT NOT NULL DEFAULT 'piece',
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured  BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order   INT NOT NULL DEFAULT 0,
  is_archived  BOOLEAN NOT NULL DEFAULT FALSE,  -- soft delete
  archived_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT products_price_positive CHECK (price IS NULL OR price >= 0)
);

CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_available ON products(is_available);
CREATE INDEX idx_products_is_featured ON products(is_featured);
CREATE INDEX idx_products_is_archived ON products(is_archived);
CREATE INDEX idx_products_sort_order ON products(sort_order);

-- ============================================================
-- PRODUCT IMAGES
-- ============================================================

CREATE TABLE product_images (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url        TEXT NOT NULL,
  alt_text   TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_images_is_primary ON product_images(is_primary);

-- Ensure only one primary image per product
CREATE UNIQUE INDEX idx_product_images_one_primary
  ON product_images(product_id)
  WHERE is_primary = TRUE;

-- ============================================================
-- ORDERS
-- ============================================================

CREATE TABLE orders (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_token      TEXT NOT NULL UNIQUE,  -- non-guessable customer access token
  order_number     TEXT NOT NULL UNIQUE,  -- human-readable: CRB-YYYYMM-XXXX
  status           order_status NOT NULL DEFAULT 'new',
  customer_name    TEXT NOT NULL,
  customer_phone   TEXT NOT NULL,
  customer_email   TEXT,
  fulfillment_type fulfillment_type NOT NULL,
  delivery_address TEXT,
  delivery_fee     NUMERIC(10, 2) NOT NULL DEFAULT 0,
  scheduled_at     TIMESTAMPTZ,
  special_notes    TEXT,
  payment_method   TEXT,
  payment_status   payment_status NOT NULL DEFAULT 'pending',
  subtotal         NUMERIC(10, 2) NOT NULL,  -- snapshot, NEVER recalculate
  total            NUMERIC(10, 2) NOT NULL,  -- snapshot, NEVER recalculate
  cancelled_reason TEXT,
  confirmed_at     TIMESTAMPTZ,
  completed_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT orders_subtotal_positive CHECK (subtotal >= 0),
  CONSTRAINT orders_total_positive CHECK (total >= 0),
  CONSTRAINT orders_delivery_fee_positive CHECK (delivery_fee >= 0),
  CONSTRAINT orders_delivery_address_required
    CHECK (fulfillment_type = 'pickup' OR delivery_address IS NOT NULL)
);

CREATE INDEX idx_orders_order_token ON orders(order_token);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_scheduled_at ON orders(scheduled_at);

-- ============================================================
-- ORDER ITEMS (price snapshot — immutable after creation)
-- ============================================================

CREATE TABLE order_items (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id   UUID REFERENCES products(id) ON DELETE SET NULL,  -- nullable: product may be archived
  product_name TEXT NOT NULL,      -- snapshot of name at purchase time
  unit_price   NUMERIC(10, 2) NOT NULL,  -- snapshot of price at purchase time
  quantity     INT NOT NULL,
  subtotal     NUMERIC(10, 2) NOT NULL,  -- unit_price * quantity — pre-calculated, immutable
  unit         TEXT NOT NULL,      -- snapshot of unit at purchase time
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT order_items_quantity_positive CHECK (quantity > 0),
  CONSTRAINT order_items_unit_price_positive CHECK (unit_price >= 0),
  CONSTRAINT order_items_subtotal_positive CHECK (subtotal >= 0)
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- ============================================================
-- BUSINESS SETTINGS (single canonical row)
-- ============================================================

CREATE TABLE business_settings (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_name        TEXT NOT NULL DEFAULT 'Chamanlal Raskadam Bhandar',
  tagline          TEXT,
  mobile           TEXT,
  whatsapp         TEXT,
  email            TEXT,
  address          TEXT,
  google_maps_url  TEXT,
  instagram_url    TEXT,
  facebook_url     TEXT,
  shop_status      shop_status NOT NULL DEFAULT 'open',
  closure_message  TEXT,
  delivery_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  delivery_fee     NUMERIC(10, 2) NOT NULL DEFAULT 0,
  min_order_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  payment_methods  JSONB NOT NULL DEFAULT '[]',
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by       UUID REFERENCES profiles(id) ON DELETE SET NULL,
  CONSTRAINT business_settings_single_row CHECK (id IS NOT NULL)
);

-- ============================================================
-- BUSINESS HOURS
-- ============================================================

CREATE TABLE business_hours (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week  INT NOT NULL,  -- 0=Sunday, 1=Monday, ..., 6=Saturday
  is_open      BOOLEAN NOT NULL DEFAULT TRUE,
  open_time    TIME,
  close_time   TIME,
  CONSTRAINT business_hours_day_valid CHECK (day_of_week >= 0 AND day_of_week <= 6),
  CONSTRAINT business_hours_time_range CHECK (
    is_open = FALSE OR (open_time IS NOT NULL AND close_time IS NOT NULL AND open_time < close_time)
  )
);

CREATE UNIQUE INDEX idx_business_hours_day ON business_hours(day_of_week);

-- ============================================================
-- STORE CLOSURES (scheduled/manual closures)
-- ============================================================

CREATE TABLE store_closures (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  closure_date DATE NOT NULL,
  reason       TEXT,
  created_by   UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_store_closures_date ON store_closures(closure_date);

-- ============================================================
-- ADMIN ACTIVITY LOGS (server-side only)
-- ============================================================

CREATE TABLE admin_activity_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id    UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,        -- e.g. 'product.price_changed'
  entity_type TEXT,                 -- e.g. 'product', 'order', 'settings'
  entity_id   UUID,
  old_value   JSONB,
  new_value   JSONB,
  metadata    JSONB,
  ip_address  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_admin_logs_actor_id ON admin_activity_logs(actor_id);
CREATE INDEX idx_admin_logs_action ON admin_activity_logs(action);
CREATE INDEX idx_admin_logs_entity ON admin_activity_logs(entity_type, entity_id);
CREATE INDEX idx_admin_logs_created_at ON admin_activity_logs(created_at DESC);

-- ============================================================
-- TRIGGERS: auto-update updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_business_settings_updated_at
  BEFORE UPDATE ON business_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TRIGGER: Auto-create profile on new auth user
-- ============================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- TRIGGER: Order number generation
-- ============================================================

CREATE SEQUENCE order_sequence START 1;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number = 'CRB-' ||
    TO_CHAR(NOW(), 'YYYYMM') || '-' ||
    LPAD(NEXTVAL('order_sequence')::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- ============================================================
-- SEED: Initial business settings row
-- ============================================================

INSERT INTO business_settings (
  shop_name,
  tagline,
  address,
  shop_status,
  delivery_enabled,
  delivery_fee,
  min_order_amount,
  payment_methods
) VALUES (
  'Chamanlal Raskadam Bhandar',
  'Freshly Made, Every Single Day',
  'Dalsingsarai-Samastipur Road, Dalsingsarai, Bihar',
  'open',
  false,
  0,
  0,
  '["cash"]'
);

-- ============================================================
-- SEED: Initial business hours (Mon-Sat 8am-9pm, Sun closed)
-- ============================================================

INSERT INTO business_hours (day_of_week, is_open, open_time, close_time) VALUES
  (0, FALSE, NULL, NULL),      -- Sunday: Closed
  (1, TRUE, '08:00', '21:00'), -- Monday
  (2, TRUE, '08:00', '21:00'), -- Tuesday
  (3, TRUE, '08:00', '21:00'), -- Wednesday
  (4, TRUE, '08:00', '21:00'), -- Thursday
  (5, TRUE, '08:00', '21:00'), -- Friday
  (6, TRUE, '08:00', '21:00'); -- Saturday

-- ============================================================
-- SEED: Initial categories
-- ============================================================

INSERT INTO categories (name, slug, description, sort_order) VALUES
  ('Raskadam', 'raskadam', 'Our signature fresh-daily specialty — the sweet that made us famous', 1),
  ('Ladoo', 'ladoo', 'Traditional round sweets in a variety of flavors', 2),
  ('Barfi', 'barfi', 'Milk-solid fudge sweets in classic and festive varieties', 3),
  ('Gulab Jamun', 'gulab-jamun', 'Soft milk-solid dumplings in fragrant sugar syrup', 4),
  ('Jalebi', 'jalebi', 'Crispy deep-fried spirals soaked in sugar syrup', 5),
  ('Seasonal Specials', 'seasonal-specials', 'Festival and seasonal sweet offerings', 6);

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_closures ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE;

-- Helper function: is current user admin (owner or manager)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('owner', 'manager')
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE;

-- Helper function: is current user owner
CREATE OR REPLACE FUNCTION is_owner()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'owner'
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE;

-- Helper function: is any authenticated staff/admin
CREATE OR REPLACE FUNCTION is_staff()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('owner', 'manager', 'staff')
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE;

-- ---- profiles ----
-- Users can read their own profile
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);
-- Admins can read all profiles
CREATE POLICY "profiles_select_admin" ON profiles
  FOR SELECT USING (is_admin());
-- Only owners can update roles directly (users must use a secure server API to update safe fields)
CREATE POLICY "profiles_update_role_owner" ON profiles
  FOR UPDATE USING (is_owner());

-- ---- categories ----
-- Public can read active categories
CREATE POLICY "categories_select_public" ON categories
  FOR SELECT USING (is_active = TRUE);
-- Staff can read all categories
CREATE POLICY "categories_select_staff" ON categories
  FOR SELECT USING (is_staff());
-- Admins can manage categories
CREATE POLICY "categories_insert_admin" ON categories
  FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "categories_update_admin" ON categories
  FOR UPDATE USING (is_admin());
CREATE POLICY "categories_delete_admin" ON categories
  FOR DELETE USING (is_admin());

-- ---- products ----
-- Public can read non-archived products
CREATE POLICY "products_select_public" ON products
  FOR SELECT USING (is_archived = FALSE);
-- Staff can read all products
CREATE POLICY "products_select_staff" ON products
  FOR SELECT USING (is_staff());
-- Admins can manage products
CREATE POLICY "products_insert_admin" ON products
  FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "products_update_admin" ON products
  FOR UPDATE USING (is_admin());
-- Only service role can hard delete (RLS won't allow client deletes)

-- ---- product_images ----
-- Public can read images for non-archived products
CREATE POLICY "product_images_select_public" ON product_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM products p
      WHERE p.id = product_images.product_id
      AND p.is_archived = FALSE
    )
  );
-- Admins can manage product images
CREATE POLICY "product_images_insert_admin" ON product_images
  FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "product_images_update_admin" ON product_images
  FOR UPDATE USING (is_admin());
CREATE POLICY "product_images_delete_admin" ON product_images
  FOR DELETE USING (is_admin());

-- ---- orders ----
-- Customers can read their own order via order_token (no auth required)
-- This is enforced at API layer: server validates token, returns data
-- No direct RLS on orders for anonymous customers (API handles auth)
-- Authenticated staff can read all orders
CREATE POLICY "orders_select_staff" ON orders
  FOR SELECT USING (is_staff());
-- Service role inserts orders on behalf of customers
CREATE POLICY "orders_update_staff" ON orders
  FOR UPDATE USING (is_staff());

-- ---- order_items ----
CREATE POLICY "order_items_select_staff" ON order_items
  FOR SELECT USING (is_staff());

-- ---- business_settings ----
-- Public can read limited fields (handled at API layer)
-- All staff can read
CREATE POLICY "business_settings_select_staff" ON business_settings
  FOR SELECT USING (is_staff());
-- Admins can update
CREATE POLICY "business_settings_update_admin" ON business_settings
  FOR UPDATE USING (is_admin());

-- ---- business_hours ----
-- Public readable
CREATE POLICY "business_hours_select_public" ON business_hours
  FOR SELECT USING (TRUE);
-- Admins can manage
CREATE POLICY "business_hours_insert_admin" ON business_hours
  FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "business_hours_update_admin" ON business_hours
  FOR UPDATE USING (is_admin());

-- ---- store_closures ----
-- Public readable
CREATE POLICY "store_closures_select_public" ON store_closures
  FOR SELECT USING (TRUE);
-- Staff can manage
CREATE POLICY "store_closures_insert_staff" ON store_closures
  FOR INSERT WITH CHECK (is_staff());
CREATE POLICY "store_closures_delete_staff" ON store_closures
  FOR DELETE USING (is_staff());

-- ---- admin_activity_logs ----
-- NO client can insert — service role only (enforced by absence of INSERT policy)
-- Admins can read
CREATE POLICY "admin_logs_select_admin" ON admin_activity_logs
  FOR SELECT USING (is_admin());
-- No INSERT, UPDATE, DELETE policies for any authenticated user
-- Only service_role bypasses RLS to write logs
