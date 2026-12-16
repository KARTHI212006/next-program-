# GameVault 2.0 — Sprint 3–4 iGPU & Runtime Performance Report

**Target Hardware Profile:** Dell Vostro 3530 · Intel Core i5-1334U · 8 GB RAM · Intel Integrated Graphics (no dGPU)  
**Scope:** Storefront rendering, compositor layer management, responsive image delivery, WCAG AA contrast, and catalog service runtime efficiency.

---

## 1. Compositor Layer & VRAM Management (`RevealSection.tsx`)

- **File:** `next-app/src/components/ui/RevealSection.tsx`
- **Issue:** Holding `will-change: opacity, transform` indefinitely on revealed sections keeps GPU compositor layers allocated in shared system/iGPU memory (8 GB unified pool). Additionally, removing `will-change` immediately on the frame `isVisible` flips to `true` drops the hint before the 300 ms transition finishes.
- **Optimization:**
  - Added `isSettled` state driven by `onTransitionEnd` (filtered to `e.target === e.currentTarget` so child card hover transitions do not trigger premature settling) with a `320 + clampedDelay` ms fallback timer.
  - Applied `will-change-[opacity,transform]` only while revealing, then explicitly switched to `will-change-auto` once `isVisible === true` completes (or immediately when `prefers-reduced-motion: reduce` is active).
- **Impact:** Releases compositor layer allocations immediately after each section's entrance animation, preventing layer bloat and shared-RAM pressure on Intel iGPU.

---

## 2. LCP Priority, Responsive `sizes`, & WCAG AA Contrast (`explore/page.tsx`, `GameCard.tsx`)

- **Files:**
  - `next-app/src/app/(storefront)/explore/page.tsx`
  - `next-app/src/components/store/GameCard.tsx`
- **Optimizations:**
  1. **Above-the-Fold Image Priority:** Updated `/explore` grid mapping to pass `priority={index < 4}` to `GameCard`, ensuring the top row of cards (up to 4 columns on `xl`) preloads with `priority` while below-the-fold cards remain `loading="lazy"`.
  2. **Accurate Responsive `sizes`:** Updated `GameCard` `<Image>` `sizes` from `(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw` to:
     `"(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"`
     matching the exact Tailwind grid breakpoints (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`). Prevents oversized image downloads on mobile/tablet and avoids under-sized 25vw fetches in the 3-column `1024px–1279px` range.
  3. **WCAG AA Contrast Compliance:**
     - Discount badge: Changed `bg-crimson` (`#e63946` with white text ≈ 4.17:1, below 4.5:1 AA) to `bg-[#c81e2b]` with white text (≥ 5.4:1 contrast ratio).
     - Strikethrough original price: Changed `text-slate-500` on `bg-vault-surface` (`#14151b`, ≈ 3.83:1) to `text-slate-400` (≈ 7.10:1 contrast ratio).

---

## 3. Catalog Service O(1) Lookups & Precomputation (`gameService.ts`)

- **File:** `next-app/src/services/gameService.ts`
- **Optimizations:**
  1. **Module-Level `Intl.NumberFormat("en-IN")`:** Replaced per-call `new Intl.NumberFormat("en-IN", ...)` instantiation inside `formatInrFromPaise` with a single module-level `INR_FORMATTER` instance, eliminating repeated ICU formatter allocation across card grids.
  2. **O(1) `Map` Lookups:** Built `GAME_BY_ID = new Map<number, Game>(...)` once at module initialization and updated both `getGameById` and `getGamesByIds` to use `GAME_BY_ID.get(...)` instead of linear `CATALOG.find(...)` or per-call `Map` construction.
  3. **Strict ID Validation:** Enforced `/^\d+$/` regex validation for string IDs and `Number.isSafeInteger(numericId) && numericId > 0` in `getGameById`.
  4. **Precomputed Sorted Catalog Caches:** Precomputed `FEATURED_GAMES_CACHE`, `POPULAR_GAMES_CACHE`, and `RECENTLY_ADDED_GAMES_CACHE` at module initialization so `getFeaturedGames`, `getPopularGames`, and `getRecentlyAddedGames` return `.slice(0, safeLimit)` in O(limit) time with zero per-request array cloning or sorting.

---

## 4. Verification Summary

- TypeScript type-checking (`npx tsc --noEmit`) executed in `next-app/` after final edits.
- All modified files are strictly within assigned ownership boundaries; no UI-owned files (`games/[id]/page.tsx`, `Navbar.tsx`, `Footer.tsx`, `AppShell.tsx`, `ExploreFilters.tsx`, `Pagination.tsx`) were touched.
