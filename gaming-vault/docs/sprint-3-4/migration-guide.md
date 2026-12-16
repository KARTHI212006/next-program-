# GameVault 2.0 — Sprint 3 & 4 Database Migration Guide

> **Safety Rule:** Never run migrations blindly against production without a snapshot/backup. All Sprint 1–4 migrations are wrapped in `BEGIN; ... COMMIT;` and written to be idempotent (`IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `DROP POLICY IF EXISTS`, `CREATE OR REPLACE`).

---

## 1. Exact Execution Order

Run the SQL files in the Supabase SQL Editor (or `supabase db push` / `psql`) in this exact order:

| Step | File | Purpose |
| --- | --- | --- |
| 1 | `DATABASE_SETUP.sql` | Base schema (`games`, `library_items`, `wishlists`, `reviews`, `cart_items`, `orders`, `order_items`) |
| 2 | `supabase/migrations/20261215_sprint1_security_rls.sql` | `user_profiles`, `is_admin()`, `user_library` view, least-privilege RLS hardening |
| 3 | `supabase/migrations/20261215_sprint2_wishlist_rls_and_seed.sql` | `wishlists` RLS + 59-game catalog seed + sequence sync |
| 4 | `supabase/migrations/20261215_sprint3_commerce_library_admin.sql` | `coupons`, `payments`, `webhook_events`, `orders`/`order_items`/`library_items` extensions, `user_library` view refresh, admin RLS |
| 5 | `supabase/migrations/20261215_sprint4_reviews_community_notifications.sql` | `game_reviews`, `community_posts`, `community_comments`, `community_reactions`, `content_reports`, `notifications`, triggers, RLS |

---

## 2. Dependency Graph

- **Sprint 3 (`20261215_sprint3_commerce_library_admin.sql`)** depends on:
  - `DATABASE_SETUP.sql`: `public.games`, `public.orders`, `public.order_items`, `public.library_items`
  - `20261215_sprint1_security_rls.sql`: `public.user_profiles`, `public.is_admin()`, `public.user_library` view
  - Note: `public.user_library` is maintained as a `security_invoker = true` **VIEW** over `public.library_items` (canonical table) so both legacy/view reads and canonical `library_items` writes stay consistent.
- **Sprint 4 (`20261215_sprint4_reviews_community_notifications.sql`)** depends on:
  - `DATABASE_SETUP.sql`: `public.games`, `public.library_items` (used by `sync_game_review_verified_purchase()` trigger)
  - `20261215_sprint1_security_rls.sql`: `public.is_admin()` (used by moderation RLS policies)
  - `20261215_sprint3_commerce_library_admin.sql`: `public.set_updated_at()` (also defined defensively with `CREATE OR REPLACE` in Sprint 4)

---

## 3. Post-Migration Verification Queries

Run these read-only checks in Supabase SQL Editor after applying Sprint 3 and Sprint 4:

```sql
-- 1. Confirm all Sprint 3 & 4 tables and views exist
SELECT table_name, table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'user_profiles', 'games', 'library_items', 'user_library',
    'orders', 'order_items', 'payments', 'webhook_events', 'coupons',
    'game_reviews', 'community_posts', 'community_comments',
    'community_reactions', 'content_reports', 'notifications'
  )
ORDER BY table_name;

-- 2. Confirm RLS is enabled on all protected tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'user_profiles', 'games', 'library_items', 'wishlists',
    'orders', 'order_items', 'payments', 'webhook_events', 'coupons',
    'game_reviews', 'community_posts', 'community_comments',
    'community_reactions', 'content_reports', 'notifications'
  )
ORDER BY tablename;
```

---

## 4. Manual Admin Provisioning SQL

Admin access is **never** auto-granted by email domain, signup metadata, or client state. An admin must be promoted manually by an operator with `service_role` / Supabase SQL Editor access.

### Step A: Find the user's UUID
```sql
SELECT id, email, role, created_at
FROM public.user_profiles
WHERE email = 'admin@example.com';
```

### Step B: Promote the user to `admin`
```sql
BEGIN;

UPDATE public.user_profiles
SET role = 'admin',
    updated_at = NOW()
WHERE email = 'admin@example.com';

-- Verify exactly 1 row updated
SELECT id, email, role FROM public.user_profiles WHERE email = 'admin@example.com';

COMMIT;
```

### Step C: Revoke admin access (if needed)
```sql
UPDATE public.user_profiles
SET role = 'user',
    updated_at = NOW()
WHERE email = 'admin@example.com';
```

---

## 5. Rollback Guidance

> **Warning:** Rolling back drops tables and data created in Sprint 3 / Sprint 4. Back up data before running rollback SQL. Roll back in reverse order: Sprint 4 first, then Sprint 3.

### Rollback Sprint 4 (`20261215_sprint4_reviews_community_notifications.sql`)
```sql
BEGIN;

DROP TABLE IF EXISTS public.notifications;
DROP TABLE IF EXISTS public.content_reports;
DROP TRIGGER IF EXISTS trg_community_reactions_counter ON public.community_reactions;
DROP FUNCTION IF EXISTS public.sync_reaction_counters();
DROP TABLE IF EXISTS public.community_reactions;
DROP TRIGGER IF EXISTS trg_community_comments_count ON public.community_comments;
DROP FUNCTION IF EXISTS public.sync_post_comment_count();
DROP TABLE IF EXISTS public.community_comments;
DROP TABLE IF EXISTS public.community_posts;
DROP TRIGGER IF EXISTS trg_game_reviews_verified_purchase ON public.game_reviews;
DROP FUNCTION IF EXISTS public.sync_game_review_verified_purchase();
DROP TABLE IF EXISTS public.game_reviews;

COMMIT;
```

### Rollback Sprint 3 (`20261215_sprint3_commerce_library_admin.sql`)
```sql
BEGIN;

-- Restore Sprint 1 user_library view definition
CREATE OR REPLACE VIEW public.user_library
WITH (security_invoker = true) AS
SELECT id, user_id, game_id, purchased_at, purchase_price
FROM public.library_items;

DROP POLICY IF EXISTS "Admins can delete library items" ON public.library_items;
DROP POLICY IF EXISTS "Admins can grant library items" ON public.library_items;
DROP POLICY IF EXISTS "Admins can view all library items" ON public.library_items;
ALTER TABLE public.library_items
  DROP CONSTRAINT IF EXISTS library_items_source_check,
  DROP COLUMN IF EXISTS source,
  DROP COLUMN IF EXISTS purchase_price_paise,
  DROP COLUMN IF EXISTS order_id;

DROP TABLE IF EXISTS public.webhook_events;
DROP TABLE IF EXISTS public.payments;

DROP POLICY IF EXISTS "Admins can view all order items" ON public.order_items;
ALTER TABLE public.order_items
  DROP CONSTRAINT IF EXISTS order_items_amounts_non_negative,
  DROP COLUMN IF EXISTS discount_amount_paise,
  DROP COLUMN IF EXISTS price_paid_paise,
  DROP COLUMN IF EXISTS game_title;

DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_amounts_non_negative,
  DROP CONSTRAINT IF EXISTS orders_status_check,
  DROP COLUMN IF EXISTS updated_at,
  DROP COLUMN IF EXISTS notes,
  DROP COLUMN IF EXISTS receipt,
  DROP COLUMN IF EXISTS razorpay_order_id,
  DROP COLUMN IF EXISTS coupon_code,
  DROP COLUMN IF EXISTS coupon_id,
  DROP COLUMN IF EXISTS total_amount_paise,
  DROP COLUMN IF EXISTS discount_amount_paise,
  DROP COLUMN IF EXISTS subtotal_amount_paise,
  DROP COLUMN IF EXISTS currency;

DROP TABLE IF EXISTS public.coupons;

DROP POLICY IF EXISTS "Admins can view all user profiles" ON public.user_profiles;
DROP TRIGGER IF EXISTS trg_user_profiles_updated_at ON public.user_profiles;
ALTER TABLE public.user_profiles
  DROP COLUMN IF EXISTS preferences,
  DROP COLUMN IF EXISTS bio,
  DROP COLUMN IF EXISTS avatar_url,
  DROP COLUMN IF EXISTS handle;

COMMIT;
```
