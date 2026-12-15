# GameVault 2.0 — Sprint 1 QA & Performance Report

- **Branch:** `feat/sprint-1-nextjs-foundation` (`main` untouched at commit `d4242cf`)
- **Scope:** Next.js 15 App Router foundation (`next-app/`), legacy Vite app preservation (root), `.env` & RLS policy assumptions, Playwright smoke scaffold, responsive/a11y constraints, iGPU performance budget, and rollback verification.

---

## 1. Build & TypeScript Verification

### 1.1 Next.js TypeScript Check (`next-app/`)
- **Command:** `npx tsc --noEmit` (in `d:\NXT PROG\gaming-vault\next-app`)
- **Result:** **PASS** (exit code `0`, 0 errors) — verified after installing `@playwright/test` and adding `playwright.config.ts` and `tests/e2e/smoke.spec.ts`.

### 1.2 Next.js Production Build (`next-app/`)
- **Command:** `npm run build` (`next build`, Next.js `15.5.29`, in `d:\NXT PROG\gaming-vault\next-app`)
- **Result:** **PASS** (exit code `0`, compiled in `2.0s`, 4/4 static pages generated)
- **Bundle Output:**
  - `/` (Static): `123 B` route size, `103 kB` First Load JS
  - `/_not-found` (Static): `992 B` route size, `104 kB` First Load JS
  - First Load JS shared by all: `103 kB` (`chunks/255-73938ce8a8eac1ad.js` `46.6 kB`, `chunks/4bd1b696-c023c6e3521b1417.js` `54.2 kB`, other shared chunks `1.97 kB`)
- **Non-blocking Warnings Observed:**
  - Multiple lockfiles detected (`D:\NXT PROG\package-lock.json` and `D:\NXT PROG\gaming-vault\next-app\package-lock.json`); `outputFileTracingRoot` can be set in `next.config.ts` if needed in Sprint 2.
  - ESLint Next.js plugin not detected in ESLint config during `next build` lint step.

### 1.3 Original Vite Production Build (Root `d:\NXT PROG\gaming-vault`)
- **Command:** `npm run build` (`vite build`, Vite `v7.3.1`, in `d:\NXT PROG\gaming-vault`)
- **Result:** **PASS** (exit code `0`, `2192 modules transformed`, built in `5.38s`)
- **Cleanup:** Generated `dist/` directory was removed after verification (`Remove-Item -Recurse -Force dist`) so no untracked build artifacts remain in the working tree. Root `package.json` was not modified.

---

## 2. `.env` Handling & Secret Boundary Verification

Audited `next-app/.env.example`, `next-app/src/lib/env.ts`, `next-app/src/lib/payments/razorpay.ts`, `next-app/src/lib/ai/gemini.ts`, `next-app/src/lib/supabase/*.ts`, `.gitignore`, and `next-app/.gitignore`:

- **Public vs. Private Prefixing:**
  - `NEXT_PUBLIC_` is used **exclusively** for `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  - All private/server-only keys (`SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `GEMINI_API_KEY`) have **no** `NEXT_PUBLIC_` prefix.
- **Runtime Client-Side Guards:**
  - `getServerEnv()` (`next-app/src/lib/env.ts`), `getRazorpayServerEnv()` (`next-app/src/lib/payments/razorpay.ts`), and `getGeminiServerEnv()` (`next-app/src/lib/ai/gemini.ts`) all check `typeof window !== "undefined"` and throw immediately if invoked in a browser context.
- **Git Ignore Rules:**
  - Root `.gitignore` ignores `.env`, `.env.local`, `.env.*.local`, `.env*.local`, `next-app/.next`, and `next-app/out`.
  - `next-app/.gitignore` ignores `/.next/`, `/out/`, `.env`, `.env*.local`, `/test-results/`, `/playwright-report/`, `/blob-report/`, and `/playwright/.cache/`.
- **Legacy Tracking Caveat:**
  - `git ls-files .env` confirms root `.env` is still tracked in Git history (committed in `e946131`). As documented in `docs/sprint-1/security-rls-audit.md`, `git rm --cached .env` and full key rotation must be executed before production cutover.

---

## 3. Database Policy Assumptions Verification

Reviewed `supabase/migrations/20261215_sprint1_security_rls.sql` (not executed against live DB in Sprint 1):

- **Non-destructive & Idempotent:** Uses `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `DROP POLICY IF EXISTS` + `CREATE POLICY`, and `CREATE OR REPLACE FUNCTION`.
- **`user_profiles` & Admin Role:** Adds `public.user_profiles` (`role IN ('user', 'admin')`, default `'user'`), self-update RLS preventing role escalation, `on_auth_user_created` trigger + backfill, `public.is_admin()` helper, and admin-only `INSERT`/`UPDATE`/`DELETE` policies on `public.games`.
- **Entitlement & Order Hardening:**
  - `public.library_items`: Drops permissive client `INSERT` policy; restricts `INSERT`/`UPDATE` to `service_role`.
  - `public.user_library`: Created as read-only compatibility view (`WITH (security_invoker = true)`, `SELECT` granted to `authenticated` and `service_role` only).
  - `public.orders` & `public.order_items`: RLS enabled on both; authenticated users can `SELECT` only their own orders/items; all writes restricted to `service_role`.
- **`reviews` Policy:** `UPDATE` policy includes both `USING (auth.uid() = user_id)` and `WITH CHECK (auth.uid() = user_id)`.
- **Assumption for Sprint 2+:** Server-side order fulfillment (Razorpay webhook/verification) and `/api/ai` persistence will use `SUPABASE_SERVICE_ROLE_KEY` exclusively in Next.js Route Handlers/Server Actions, never in client components.

---

## 4. Playwright E2E Smoke Scaffold

- **Config:** `next-app/playwright.config.ts`
  - Projects: `desktop-chromium` (`1280x720`) and `mobile-chromium` (`390x844`).
  - `webServer`: Uses `npm run start -- -p 3000` in CI and `npm run dev -- -p 3000` locally (`reuseExistingServer: !process.env.CI`).
- **Smoke Suite:** `next-app/tests/e2e/smoke.spec.ts`
  - Verifies HTTP 200 and zero `pageerror` / `console.error` events on `/`.
  - Verifies `<main>`, `<footer>`, `<h1>` (`GameVault 2.0 Foundation`), and all 4 Sprint 1 architecture pillar headings.
  - Verifies responsive layout (`scrollWidth <= innerWidth` on desktop & mobile) and desktop-only primary nav visibility (`md:flex`).
  - Verifies baseline a11y (`<html lang="en" class="dark">`, single `<h1>`, keyboard focus on brand link).
  - Verifies no server-only secret identifier strings (`SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `GEMINI_API_KEY`) appear in rendered HTML.
- **Discovery Verification:** `npx playwright test --list` in `next-app/` succeeded, listing **8 tests in 1 file** (4 specs × 2 viewports). Browser execution requires `npx playwright install chromium` in CI or local environment when running `npx playwright test`.

---

## 5. Responsive & Accessibility (a11y) Constraints

- **Viewport Coverage:** All Sprint 2+ UI components must pass zero horizontal overflow checks at `390px` (mobile) and `1280px` (desktop).
- **Navigation:** Mobile navigation drawer/menu must be implemented in Sprint 2 with keyboard `Escape` dismissal, focus trapping, and `aria-expanded` state (currently `nav[aria-label="Primary navigation"]` is `hidden md:flex` in `AppShell.tsx`).
- **Semantic Landmarks & Headings:** Maintain single `<h1>` per route, ordered `<h2>`/`<h3>` hierarchy, `<header>`, `<nav>`, `<main>`, and `<footer>` landmarks.
- **Contrast & Theme:** Dark surface `#0f1014` (`vault-bg`) and `#161820` (`vault-surface`) with `#f1f5f9` / `#ffffff` text and `#00f0ff` accents must maintain WCAG AA contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text/UI components).
- **Decorative Icons:** All `lucide-react` icons paired with text labels must carry `aria-hidden="true"`; icon-only buttons must include `aria-label`.

---

## 6. Low-End Integrated Graphics (iGPU) Performance Budget

Target hardware baseline: Intel UHD / AMD Vega integrated graphics, 8 GB shared RAM, 60 Hz display.

| Metric / Budget | Sprint 1 Baseline | Sprint 2+ Target Budget | Enforcement Notes |
| --- | --- | --- | --- |
| First Load JS (`/`) | `103 kB` | `<= 180 kB` | Keep catalog/payment/AI logic in Server Components or lazy dynamic imports. |
| CSS Backdrop Blur | 1 sticky header (`backdrop-blur-md`) | `<= 2` active blur layers per viewport | Avoid `backdrop-blur` on scrolling game cards; use solid `#161820` (`vault-surface`) with `1px` borders. |
| Box Shadows & Glows | None on cards | Avoid large multi-layer neon `box-shadow` | Prefer `border-electric-blue/40` color transitions over GPU-heavy blur shadows. |
| Animations | `transition-colors` only | Compositor-only (`transform`, `opacity`) | Honor `@media (prefers-reduced-motion: reduce)`; no continuous background particle/canvas loops. |
| Media & Images | 0 external images on `/` | `next/image` with `sizes`, `loading="lazy"` | Only 1–2 above-the-fold hero images `priority`; strict `remotePatterns` in `next.config.ts`. |
| Frame Pacing | Static SSR | `>= 55 fps` scroll (no >16.6 ms long frames) | Virtualize or paginate catalog grids beyond 24 visible cards. |

---

## 7. Rollback Verification

- **Git Branch Isolation:** All Sprint 1 work is isolated on `feat/sprint-1-nextjs-foundation`. `main` remains untouched at `d4242cf`.
- **Deployment Safety:** `next-app/vercel.json` sets `"git": { "deploymentEnabled": { "main": false } }`. No deployments were triggered.
- **Legacy App Preservation:** Root Vite app (`src/`, `index.html`, `package.json`) is unmodified and builds cleanly (`npm run build` in `5.38s`).
- **Database Rollback:** `supabase/migrations/20261215_sprint1_security_rls.sql` includes a complete commented-out `ROLLBACK SQL` block (lines 256–299) to revert policies, `user_library` view, `is_admin()`, trigger, and `user_profiles` if needed.
- **Code Rollback:** Reverting Sprint 1 requires only switching back to `main` or removing `next-app/`, `supabase/`, `docs/sprint-1/`, and reverting `.gitignore`.
