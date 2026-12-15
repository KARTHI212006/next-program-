# GameVault 2.0 — Sprint 2 Architecture Decisions (Phase 2 Grill Me)

**Branch:** `feat/sprint-2-auth-storefront-discovery`  
**Scope:** Next.js 15 App Router storefront, Supabase SSR authentication & wishlist RLS, INR-normalized catalog discovery, game details & media honesty, and iGPU-conscious motion/performance discipline.  
**Legacy Isolation:** Root Vite application (`src/`, `index.html`, `package.json`) and `main` branch remain untouched.

---

## 1. App Router Route Group Architecture

- **Decision:** Keep `src/app/layout.tsx` (`RootLayout`) strictly for `<html>`, `Inter` font (`next/font/google`), `globals.css`, and global metadata. Split routes into two route groups:
  - `src/app/(storefront)/layout.tsx`: Wraps `/`, `/explore`, `/games/[id]`, `/account`, and `/wishlist` in `AppShell` (`Navbar` + `<main>` + `Footer`).
  - `src/app/(auth)/layout.tsx`: Wraps `/login` and `/register` in a clean, distraction-free centered shell with a minimal header and `<main>` landmark.
  - `src/app/auth/callback/route.ts`: Route Handler outside both groups.
  - `src/app/not-found.tsx` and `src/app/error.tsx`: Root error and 404 boundaries.
- **Trade-off:** Using Route Groups avoids turning `AppShell` into a Client Component with `usePathname()` conditional chrome, keeping `AppShell` a pure Server Component.

## 2. Server vs. Client Component Boundaries

- **Decision:** Default all route pages, layouts, and catalog cards (`AppShell`, `Footer`, `GameCard`, `/`, `/explore`, `/games/[id]`, `/account`, `/wishlist`) to React Server Components. Isolate `"use client"` strictly to interactive leaves:
  - `Navbar`: Mobile drawer toggle, `Escape` dismissal, and auth state menu, hydrated with `user: { id: string; email: string | null } | null` from `AppShell`.
  - `ExploreFilters`: Syncs search, genre, INR price filter, and sort controls with URL `searchParams`.
  - `WishlistButton`: Optimistic toggle invoking Server Actions.
  - `AuthForm`: Form validation, pending state, and error feedback.
  - `ScreenshotGallery`: Thumbnail selector and keyboard navigation.
  - `RevealSection`: Lightweight `IntersectionObserver` reveal wrapper.
- **Trade-off:** Keeps First Load JS well below the `180 kB` iGPU budget and prevents server-only secrets or full catalog JSON from leaking into unnecessary client bundles.

## 3. `next.config.ts` Image Allowlist & Build Root

- **Decision:**
  - Added `shared.akamai.steamstatic.com` and `store.akamai.steamstatic.com` to `images.remotePatterns` alongside `cdn.akamai.steamstatic.com` (covering all 3 hosts verified in `src/data/games.normalized.json`).
  - Configured `images.formats: ["image/avif", "image/webp"]`.
  - Added `outputFileTracingRoot: path.join(__dirname)` to silence the Sprint 1 multi-lockfile warning (`D:\NXT PROG\package-lock.json` vs `next-app\package-lock.json`).
- **Trade-off:** Safe because `next-app/` has zero imports outside its directory; third-party Steam CDN URLs remain a Sprint 2+ migration target to Supabase Storage per `docs/sprint-1/asset-licensing-audit.md`.

## 4. Phase 4 Design Tokens & Reduced Motion (`globals.css`)

- **Decision:** Updated `@theme` tokens from Sprint 1 (`#0f1014`, `#161820`, `#00f0ff`, `#dc2626`) to the Phase 4 spec:
  - `--color-vault-bg: #08090d`
  - `--color-vault-surface: #14151b`
  - `--color-vault-elevated: #1c1e26`
  - `--color-vault-border: #262936`
  - `--color-electric-blue: #547cff`
  - `--color-crimson: #e63946`
  - `--color-vault-text: #f5f5f5`
- **Accessibility:** Added a global `@media (prefers-reduced-motion: reduce)` rule in `globals.css` collapsing animation/transition durations and disabling smooth scroll. High-contrast dark text (`text-vault-bg`) is used on solid `#547CFF` buttons to maintain WCAG AA contrast.

## 5. Supabase SSR Auth & Middleware Strategy

- **Decision:**
  - Wire `src/middleware.ts` to `updateSession()` (`src/lib/supabase/middleware.ts`) using `supabase.auth.getUser()` (never `getSession()` alone) to refresh cookies and redirect unauthenticated `/account` and `/wishlist` requests to `/login?redirectTo=...` when `hasPublicSupabaseEnv()` is true.
  - Add `src/app/auth/callback/route.ts` using PKCE `exchangeCodeForSession(code)` with strict open-redirect sanitization (`next` must start with `/` and not `//`).
- **Trade-off:** Middleware is skipped when `hasPublicSupabaseEnv()` is false (local/CI static builds without `.env`), so defense-in-depth server guards are mandatory.

## 6. Defense-in-Depth Server Guards (`/account`, `/wishlist`, Actions)

- **Decision:** Provide `getCurrentUserOptional()` and `requireAuthenticatedUser(redirectTo)` in `src/lib/auth/server.ts`. `requireAuthenticatedUser()` fails closed to `/login` if `!hasPublicSupabaseEnv()` or if `getUser()` returns no user. Every protected Server Component and Wishlist Server Action calls it independently.
- **Trade-off:** Guarantees protected routes never render sensitive user data even if middleware is bypassed or env vars are absent.

## 7. Wishlist RLS & `games` Foreign Key Integrity

- **Decision:** Add non-destructive, idempotent SQL migration `supabase/migrations/20261215_sprint2_wishlist_rls_and_seed.sql`:
  - Scopes `wishlists` `SELECT`, `INSERT` (`WITH CHECK`), and `DELETE` policies to `TO authenticated` where `auth.uid() = user_id` (plus `service_role`).
  - Seeds all 59 canonical games into `public.games` using `OVERRIDING SYSTEM VALUE ... ON CONFLICT (id) DO NOTHING` and advances the ID sequence so `wishlists.game_id` FK references succeed without overwriting existing rows.
- **Trade-off:** Migration is committed as SQL for review and not executed against a live/shared database without explicit approval.

## 8. INR Paise Pricing Discipline

- **Decision:** All pricing comparisons, filters, and sorting in `gameService.ts` operate exclusively on integer `price.amountPaise` (`0` for free, `100000` for ₹1,000, `250000` for ₹2,500, `500000` for ₹5,000). Display formatting uses `formatInrFromPaise(amountPaise)` once at render time.
- **Trade-off:** Eliminates floating-point rounding bugs and prevents double-conversion of already-normalized INR paise values.

## 9. URL-Driven Discovery & Pagination (`/explore`)

- **Decision:** `/explore` reads `?q=&genre=&price=&sort=&page=` in the Server Component (`searchParams`) and passes normalized options to `queryCatalogGames()`. Invalid/out-of-range params clamp gracefully without throwing.
- **Trade-off:** Server-side URL state enables shareable links, browser back/forward navigation, and zero client-side catalog hydration overhead.

## 10. Honest Media, Metadata & External Store Links (`/games/[id]`)

- **Decision:** Never fabricate missing data:
  - Missing/null `coverImage` or `backgroundImage` (e.g., IDs 16 and 32) render clean local fallback states.
  - `longDescription` HTML is stripped/sanitized before rendering.
  - Missing `minRequirements`, `releaseDate`, or `screenshots` display explicit `"unavailable"` / `"Not specified"` states; no fake video embeds are rendered since `videos[]` has 0 playable streams.
  - Outbound links to Steam, Epic Games, and GOG use `target="_blank" rel="noopener noreferrer"` and are clearly framed as external stores.

## 11. iGPU & Mobile Performance Budget

- **Decision:** Zero external motion libraries (no GSAP, Lenis, or Framer Motion). Use compositor-only CSS transitions (`transform`, `opacity`) and a lightweight `IntersectionObserver` (`RevealSection`). Avoid `backdrop-blur` on scrolling `GameCard` grids, use `priority` strictly on the above-the-fold Hero image, and lazy-load below-the-fold images with accurate `sizes`.

## 12. Independent Verification & Rollback Readiness

- **Decision:** All Sprint 2 work is isolated on `feat/sprint-2-auth-storefront-discovery`. Independent QA (`@qa-reviewer`) verifies `tsc --noEmit`, `next build`, root Vite `npm run build`, secret boundary checks, and real Playwright browser tests across desktop (`1280x720`) and mobile (`390x844`) viewports.
