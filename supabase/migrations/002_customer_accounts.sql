-- ============================================================
-- Chamanlal Raskadam Bhandar — Migration 002: Customer Accounts
-- ============================================================

-- 1. Add optional phone and address to profiles for customer convenience
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT;

-- 2. Add optional customer_id to orders (nullable to preserve guest checkout)
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);

-- 3. Update RLS policies for orders
-- Staff can read all orders; authenticated customers can read only their own orders
DROP POLICY IF EXISTS "orders_select_staff" ON orders;
DROP POLICY IF EXISTS "orders_select_staff_or_customer" ON orders;

CREATE POLICY "orders_select_staff_or_customer" ON orders
  FOR SELECT TO authenticated
  USING (is_staff() OR customer_id = auth.uid());

-- 4. Update RLS policies for order_items
-- Staff can read all order items; authenticated customers can read items from their own orders
DROP POLICY IF EXISTS "order_items_select_staff" ON order_items;
DROP POLICY IF EXISTS "order_items_select_staff_or_customer" ON order_items;

CREATE POLICY "order_items_select_staff_or_customer" ON order_items
  FOR SELECT TO authenticated
  USING (
    is_staff() OR
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id
      AND o.customer_id = auth.uid()
    )
  );

-- 5. Profiles self-update policy (users can update own profile, role changes prevented by trigger)
DROP POLICY IF EXISTS "profiles_update_self" ON profiles;

CREATE POLICY "profiles_update_self" ON profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());
