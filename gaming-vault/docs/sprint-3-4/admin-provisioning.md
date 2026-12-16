# GameVault 2.0 — Secure Initial Admin Provisioning

## Security Model

GameVault 2.0 enforces **fail-closed, server-verified role-based access control (RBAC)**:

- **No auto-promotion**: Admin privileges are **never** granted automatically based on email address, email domain, OAuth claims, `user_metadata`, or client-side state.
- **Database trigger default**: `public.handle_new_user()` (in `supabase/migrations/20261215_sprint1_security_rls.sql`) always inserts new signups into `public.user_profiles` with `role = 'user'`.
- **RLS anti-escalation**: The `user_profiles` `UPDATE` policy for `authenticated` users requires `role` to remain unchanged. Only `service_role` (or a privileged SQL Editor session) can change `public.user_profiles.role`.

## Defense-in-Depth Enforcement Layers

1. **Edge Middleware (`src/lib/supabase/middleware.ts`)**
   - Protects `/account`, `/wishlist`, `/library`, and `/admin` prefixes.
   - Fails closed when Supabase environment variables are missing or `supabase.auth.getUser()` throws, redirecting to `/login?error=auth_unavailable` instead of returning a `500`.
2. **Server Guard (`src/lib/auth/admin.ts`)**
   - `requireAdminUser(redirectTo)` verifies the session via `supabase.auth.getUser()` and queries `public.user_profiles.role === 'admin'` on the server.
   - Redirects unauthenticated users to `/login` and authenticated non-admins to `/account?error=forbidden`.
   - `getAdminUserOptional()` is available for Route Handlers / API endpoints that need to return `403 Forbidden` JSON responses.
3. **Database RLS (`public.is_admin()`)**
   - `public.is_admin()` is a `SECURITY DEFINER` SQL helper checking `public.user_profiles` for `id = auth.uid() AND role = 'admin'`.
   - Admin tables and privileged policies enforce `public.is_admin()` directly in PostgreSQL.

---

## Provisioning the First Admin User

### Prerequisites

1. Sprint 1–4 SQL migrations have been applied to your Supabase project.
2. The target administrator has already signed up and verified their email via `/register` (or been created in **Supabase Dashboard → Authentication → Users**), so a row exists in both `auth.users` and `public.user_profiles`.

### Step 1: Locate the User in Supabase

Run this read-only query in **Supabase Dashboard → SQL Editor**:

```sql
SELECT id, email, display_name, role, created_at
FROM public.user_profiles
WHERE email = 'admin@example.com';
```

Confirm that the `id` and `email` match the intended administrator.

### Step 2: Promote the User to `admin`

Execute the promotion inside an explicit transaction in **Supabase Dashboard → SQL Editor** (which runs with privileged database permissions):

```sql
BEGIN;

UPDATE public.user_profiles
SET role = 'admin'
WHERE email = 'admin@example.com';

-- Verify exactly 1 row was updated before committing
SELECT id, email, role
FROM public.user_profiles
WHERE email = 'admin@example.com';

COMMIT;
```

> **Note:** If the user was created before `handle_new_user()` was installed and has no `user_profiles` row yet, insert the profile explicitly by `auth.users.id`:
>
> ```sql
> INSERT INTO public.user_profiles (id, email, display_name, role)
> SELECT id, email, split_part(email, '@', 1), 'admin'
> FROM auth.users
> WHERE email = 'admin@example.com'
> ON CONFLICT (id) DO UPDATE SET role = 'admin';
> ```

### Step 3: Verify Access

1. Sign in as the promoted user at `/login`.
2. Visit `/account` — an **Admin** badge and **Admin Console** quick link should appear.
3. Visit `/admin` — `requireAdminUser()` should allow access.
4. Sign in as a standard (`role = 'user'`) account and visit `/admin` — verify it redirects to `/account?error=forbidden`.

---

## Revoking Admin Access

To demote an administrator back to a standard user:

```sql
UPDATE public.user_profiles
SET role = 'user'
WHERE email = 'admin@example.com';
```

The change takes effect immediately on the user's next server request because `requireAdminUser()` and `public.is_admin()` query `public.user_profiles` on every check rather than trusting cached JWT claims.
