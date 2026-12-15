-- ============================================================================
-- GameVault 2.0 - Sprint 1 Security & RLS Hardening Migration
-- File: supabase/migrations/20261215_sprint1_security_rls.sql
-- Branch: feat/sprint-1-nextjs-foundation
--
-- DESIGN PRINCIPLES:
--   1. Non-destructive: No tables dropped, no user data deleted.
--   2. Idempotent: Safe to re-run (IF NOT EXISTS / DROP POLICY IF EXISTS / OR REPLACE).
--   3. Least-privilege: Client writes to entitlement/payment tables are blocked;
--      fulfillment and order writes require server-side service_role.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. USER PROFILES & ADMIN ROLE INFRASTRUCTURE
--    Addresses Known Issue #4 (/admin lacked DB-backed role verification)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON public.user_profiles (role);

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
DROP POLICY IF EXISTS "Users can view their own profile" ON public.user_profiles;
CREATE POLICY "Users can view their own profile"
  ON public.user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Users can update their own profile metadata, but CANNOT escalate their own role
DROP POLICY IF EXISTS "Users can update their own profile without role change" ON public.user_profiles;
CREATE POLICY "Users can update their own profile without role change"
  ON public.user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (
      SELECT up.role
      FROM public.user_profiles up
      WHERE up.id = auth.uid()
    )
  );

-- Only service_role can insert/delete profiles directly or change roles
DROP POLICY IF EXISTS "Service role can manage user profiles" ON public.user_profiles;
CREATE POLICY "Service role can manage user profiles"
  ON public.user_profiles FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Auto-create user_profiles row on new auth.users signup (defaults to 'user')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, display_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.raw_user_meta_data ->> 'full_name', split_part(COALESCE(NEW.email, ''), '@', 1)),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Idempotent backfill for existing auth.users rows
INSERT INTO public.user_profiles (id, email, role)
SELECT id, email, 'user'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- Helper function to check admin role without exposing user_profiles to public
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 2. GAMES TABLE: ADMIN-ONLY WRITE POLICIES (SELECT remains public)
-- ----------------------------------------------------------------------------
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can insert games" ON public.games;
CREATE POLICY "Admins can insert games"
  ON public.games FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update games" ON public.games;
CREATE POLICY "Admins can update games"
  ON public.games FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete games" ON public.games;
CREATE POLICY "Admins can delete games"
  ON public.games FOR DELETE
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Service role can manage games" ON public.games;
CREATE POLICY "Service role can manage games"
  ON public.games FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 3. LIBRARY_ITEMS: RESTRICT CLIENT INSERT (SERVER-SIDE FULFILLMENT ONLY)
--    Addresses Known Issue #13 (users could insert free games via client SDK)
-- ----------------------------------------------------------------------------
ALTER TABLE public.library_items ENABLE ROW LEVEL SECURITY;

-- Remove permissive client-side INSERT policy from DATABASE_SETUP.sql
DROP POLICY IF EXISTS "Users can add to their own library" ON public.library_items;

-- Keep ownership SELECT policy (idempotent refresh)
DROP POLICY IF EXISTS "Users can view their own library" ON public.library_items;
CREATE POLICY "Users can view their own library"
  ON public.library_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Only server-side service_role (e.g., verified Razorpay webhook/fulfillment)
-- may insert into library_items
DROP POLICY IF EXISTS "Service role can insert library items" ON public.library_items;
CREATE POLICY "Service role can insert library items"
  ON public.library_items FOR INSERT
  TO service_role
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can update library items" ON public.library_items;
CREATE POLICY "Service role can update library items"
  ON public.library_items FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 4. USER_LIBRARY COMPATIBILITY VIEW (Addresses Known Issue #3)
--    DATABASE_SETUP.sql defines `library_items` (canonical for GameVault 2.0),
--    while legacy Vite src/services/gameService.js queries `user_library`.
--    This read-only view uses security_invoker = true (Postgres 15+) so RLS
--    on `library_items` is strictly enforced for the calling user.
--    Client INSERT/DELETE against `user_library` remain blocked.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.user_library
WITH (security_invoker = true) AS
SELECT
  id,
  user_id,
  game_id,
  purchased_at,
  purchase_price
FROM public.library_items;

REVOKE ALL ON public.user_library FROM anon, PUBLIC;
GRANT SELECT ON public.user_library TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 5. ORDERS & ORDER_ITEMS: ENABLE RLS ON ORDER_ITEMS & ENFORCE SERVER-ONLY WRITES
-- ----------------------------------------------------------------------------
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_game_id ON public.order_items (game_id);

-- Orders: users can only read their own orders
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
CREATE POLICY "Users can view their own orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Orders: writes are strictly server-only (service_role)
DROP POLICY IF EXISTS "Service role can manage orders" ON public.orders;
CREATE POLICY "Service role can manage orders"
  ON public.orders FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Order items: users can only read items belonging to their own orders
DROP POLICY IF EXISTS "Users can view their own order items" ON public.order_items;
CREATE POLICY "Users can view their own order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id = order_items.order_id
        AND o.user_id = auth.uid()
    )
  );

-- Order items: writes are strictly server-only (service_role)
DROP POLICY IF EXISTS "Service role can manage order items" ON public.order_items;
CREATE POLICY "Service role can manage order items"
  ON public.order_items FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 6. REVIEWS: ADD MISSING WITH CHECK ON UPDATE POLICY
-- ----------------------------------------------------------------------------
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can update their own reviews" ON public.reviews;
CREATE POLICY "Users can update their own reviews"
  ON public.reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

COMMIT;

-- ============================================================================
-- ROLLBACK SQL (Run manually ONLY if reverting this migration)
-- ============================================================================
-- BEGIN;
--
-- -- Restore original reviews UPDATE policy (without WITH CHECK)
-- DROP POLICY IF EXISTS "Users can update their own reviews" ON public.reviews;
-- CREATE POLICY "Users can update their own reviews"
--   ON public.reviews FOR UPDATE
--   USING (auth.uid() = user_id);
--
-- -- Remove order_items policies and disable RLS (restores pre-migration state)
-- DROP POLICY IF EXISTS "Service role can manage order items" ON public.order_items;
-- DROP POLICY IF EXISTS "Users can view their own order items" ON public.order_items;
-- ALTER TABLE public.order_items DISABLE ROW LEVEL SECURITY;
-- DROP INDEX IF EXISTS idx_order_items_game_id;
-- DROP INDEX IF EXISTS idx_order_items_order_id;
--
-- -- Remove service_role write policy on orders
-- DROP POLICY IF EXISTS "Service role can manage orders" ON public.orders;
--
-- -- Drop user_library compatibility view
-- DROP VIEW IF EXISTS public.user_library;
--
-- -- Restore original permissive library_items INSERT policy (NOT RECOMMENDED)
-- DROP POLICY IF EXISTS "Service role can update library items" ON public.library_items;
-- DROP POLICY IF EXISTS "Service role can insert library items" ON public.library_items;
-- CREATE POLICY "Users can add to their own library"
--   ON public.library_items FOR INSERT
--   WITH CHECK (auth.uid() = user_id);
--
-- -- Remove admin policies on games
-- DROP POLICY IF EXISTS "Service role can manage games" ON public.games;
-- DROP POLICY IF EXISTS "Admins can delete games" ON public.games;
-- DROP POLICY IF EXISTS "Admins can update games" ON public.games;
-- DROP POLICY IF EXISTS "Admins can insert games" ON public.games;
--
-- -- Remove admin helper, trigger, and user_profiles table
-- DROP FUNCTION IF EXISTS public.is_admin();
-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- DROP FUNCTION IF EXISTS public.handle_new_user();
-- DROP TABLE IF EXISTS public.user_profiles;
--
-- COMMIT;
