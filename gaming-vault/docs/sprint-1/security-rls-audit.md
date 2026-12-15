# GameVault 2.0 — Sprint 1 Security & RLS Audit

**Branch:** `feat/sprint-1-nextjs-foundation`  
**Owner:** Agent 3 (Supabase Security Engineer)  
**Migration File:** `supabase/migrations/20261215_sprint1_security_rls.sql`  
**Baseline Reviewed:** `DATABASE_SETUP.sql`, `src/services/gameService.js`, `src/lib/supabase.js`, `.gitignore`

---

## 1. `.env` Git Tracking Incident & Key Rotation Procedure

### Finding
- Commit `e946131` (`first commit`, `2026-02-19`) committed `gaming-vault/.env` (3 lines) into Git history.
- `git ls-files ".env*"` confirms `.env`, `.env.example`, and `.env.local.example` are currently tracked in Git.
- `gaming-vault/.gitignore` previously ignored `*.local` (covering `.env.local`) but did **not** ignore `.env`, `.env*.local`, or `next-app/.next`.

### Actions Taken in Sprint 1
- Updated `gaming-vault/.gitignore` to explicitly ignore:
  - `.env`
  - `.env.local`
  - `.env.*.local`
  - `.env*.local`
  - `next-app/.next` and `next-app/out`
- Left `.env` untouched on disk per Sprint 1 non-destructive rules.

### Required Manual Remediation & Key Rotation Steps
> **Important:** Adding `.env` to `.gitignore` does **not** untrack an already-committed file, and does not remove it from commit `e946131`.

1. **Untrack `.env` from the Git index (keep local file on disk):**
   ```bash
   git rm --cached gaming-vault/.env
   git commit -m "chore(security): untrack .env from git index"
   ```
2. **Rotate all exposed credentials immediately:**
   - **Supabase Project Keys:** In Supabase Dashboard → *Project Settings* → *API* (and *JWT Settings* if applicable), rotate the project's **anon/public key**, **service_role key** (if ever stored), and/or **JWT secret**.
   - **Third-Party API Keys:** If any third-party keys (such as `VITE_YOUTUBE_API_KEY` introduced in `c3876fc`) were placed in `.env` or any committed file, revoke and regenerate them in Google Cloud Console with HTTP referrer / API restrictions.
   - **Next.js 2.0 Server-Only Secrets:** Never prefix `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, or `GEMINI_API_KEY` with `NEXT_PUBLIC_` or `VITE_`. Store them only in untracked `.env.local` and Vercel/hosting encrypted environment settings.
3. **Purge Git history (if the repository is public or shared outside trusted maintainers):**
   - Use `git filter-repo --path gaming-vault/.env --invert-paths` (or BFG Repo-Cleaner), force-push rewritten branches, and instruct collaborators to re-clone.

---

## 2. `user_library` vs `library_items` Mismatch (Known Issue #3)

### Finding
- `DATABASE_SETUP.sql` (lines 54–61) defines the canonical ownership table as **`public.library_items`** (`id`, `user_id`, `game_id`, `purchased_at`, `purchase_price`).
- `src/services/gameService.js` (lines 66, 107, 139) queries **`user_library`** for `SELECT`, `INSERT`, and `DELETE`, which does not exist in `DATABASE_SETUP.sql` and silently falls back to `localStorage`.

### Resolution
- **`public.library_items` remains the canonical table** for GameVault 2.0 (`next-app`).
- `20261215_sprint1_security_rls.sql` adds a **read-only compatibility view** `public.user_library` with `WITH (security_invoker = true)` (Postgres 15+):
  - Grants `SELECT` to `authenticated` and `service_role` only (`anon` revoked).
  - Because `security_invoker = true` is set, Postgres enforces the caller's RLS policies on `public.library_items` (`auth.uid() = user_id`), preventing cross-user data leaks.
  - Client `INSERT` and `DELETE` against `user_library` remain blocked; legacy Vite `getLibrary()` reads work without breaking the Vite app.
  - In Sprint 2+, Next.js services must query `library_items` directly and fulfill purchases server-side via `service_role`.

---

## 3. RLS Policy Audit & Sprint 1 Hardening Summary

| Table | Before (`DATABASE_SETUP.sql`) | Vulnerability / Gap | Sprint 1 Migration (`20261215_sprint1_security_rls.sql`) |
| :--- | :--- | :--- | :--- |
| `user_profiles` | *Did not exist* | No DB-backed role model for `/admin` (Known Issue #4). | Created `public.user_profiles` (`role IN ('user', 'admin')`, default `'user'`), RLS `SELECT` own row, `UPDATE` own row with `WITH CHECK` blocking self-role escalation, `auth.users` signup trigger + backfill, and `public.is_admin()` helper. |
| `games` | RLS enabled; `SELECT` (`true`) only | No admin `INSERT`/`UPDATE`/`DELETE` policies. | Added `INSERT`, `UPDATE`, `DELETE` policies for `authenticated` gated by `public.is_admin()`, plus `service_role` `ALL`. |
| `library_items` | RLS enabled; `SELECT`, `INSERT`, `DELETE` (`auth.uid() = user_id`) | **Critical (Known Issue #13):** Any authenticated user could `INSERT` any `game_id` via client SDK without payment. | Dropped `"Users can add to their own library"`. Restricted `INSERT` and `UPDATE` to `service_role` only (server-side Razorpay fulfillment). Kept `SELECT` for `auth.uid() = user_id`. |
| `user_library` | *Did not exist* | Mismatch with `gameService.js` (Known Issue #3). | Added read-only `security_invoker = true` view over `library_items` (`SELECT` for `authenticated`/`service_role`). |
| `orders` | RLS enabled; `SELECT` (`auth.uid() = user_id`) | No explicit server-only write policy documented. | Kept `SELECT` for `authenticated` (`auth.uid() = user_id`); added explicit `ALL` policy for `service_role` so all order creation/status updates happen server-side. |
| `order_items` | **RLS NOT enabled** | **High:** Table exposed without RLS in `DATABASE_SETUP.sql`. | Enabled RLS; added indexes on `order_id` and `game_id`; added `SELECT` policy via `EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND o.user_id = auth.uid())`; restricted `ALL` writes to `service_role`. |
| `reviews` | RLS enabled; `UPDATE` had `USING (auth.uid() = user_id)` only | Missing `WITH CHECK` on `UPDATE` allows potential `user_id` reassignment. | Recreated `"Users can update their own reviews"` with `TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`. |
| `wishlists` | RLS enabled; `SELECT`/`INSERT`/`DELETE` (`auth.uid() = user_id`) | Adequate for user-owned wishlist items. | Preserved unchanged (non-destructive). |
| `cart_items` | RLS enabled; `SELECT`/`INSERT`/`DELETE` (`auth.uid() = user_id`) | Adequate for user-owned cart items. | Preserved unchanged (non-destructive). |

---

## 4. Additional Observations for Sprint 2+
1. **`library_items` `DELETE` Policy:** `DATABASE_SETUP.sql` includes `"Users can delete from their own library"` (`auth.uid() = user_id`). Before launch, confirm whether users should be able to permanently delete purchased entitlements or if library hiding/archiving should be used instead.
2. **Promoting an Initial Admin:** After running the migration in Supabase, promote an admin account via the Supabase SQL Editor (using `service_role` / postgres):
   ```sql
   UPDATE public.user_profiles
   SET role = 'admin'
   WHERE email = 'admin@example.com';
   ```
3. **Verification Query (run after applying migration):**
   ```sql
   SELECT schemaname, tablename, policyname, roles, cmd
   FROM pg_policies
   WHERE schemaname = 'public'
   ORDER BY tablename, cmd, policyname;
   ```

---

## 5. Rollback
A complete, commented-out rollback script is included at the bottom of `supabase/migrations/20261215_sprint1_security_rls.sql`.
