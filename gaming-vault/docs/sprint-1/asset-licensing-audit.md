# GameVault 2.0 — Sprint 1 Game Asset & Licensing Audit

**Branch:** `feat/sprint-1-nextjs-foundation`  
**Scope:** Read-only audit of all cover images, backgrounds, screenshots, trailers/videos, UI/avatar images, and external media domains across `src/data/gameData.js`, `src/`, and `index.html`.  
**Policy:** External image/video URLs **never** imply commercial usage rights. All third-party hotlinks must be treated as unlicensed until verified or replaced with licensed/first-party assets in Sprint 2+.

---

## 1. Executive Summary & Domain Counts

Across active source files (`src/**/*.{js,jsx,css}` excluding `*.bak*`, plus `index.html`), **841 external URLs** were identified across **17 domains** (excluding XML/SVG namespace declarations in `src/assets/react.svg`).

### 1.1 External Domain Inventory & Classification

| Domain Group | Exact Hostname | Total Occurrences | Primary Locations | Classification |
| :--- | :--- | ---: | :--- | :--- |
| **Steam CDN** | `shared.akamai.steamstatic.com` | 704 | `src/data/gameData.js` (42 `image`, 171 `screenshots`, 261 `videos`, 230 `longDescription` HTML) | **Needs review** (hotlinking / commercial rights unverified) |
| **Steam CDN** | `store.akamai.steamstatic.com` | 42 | `src/data/gameData.js` (42 `background`) | **Needs review** (hotlinking / commercial rights unverified) |
| **Steam CDN** | `cdn.akamai.steamstatic.com` | 38 | `src/data/gameData.js` (15 `image`, 15 `background`), `src/components/Hero.jsx` (6), `index.html` (2) | **Needs review** (hotlinking / commercial rights unverified) |
| **Steam CDN** | `cdn.cloudflare.steamstatic.com` | 4 | `src/data/games.js` (legacy helper template literals, lines 392, 401–403) | **Remove** (legacy duplicate dataset `games.js`) |
| **Unsplash** | `images.unsplash.com` | 18 | `StoreSection.jsx` (8), `Store.jsx` (3), `Friends.jsx` (3), `Login.jsx` (1), `Register.jsx` (1), `ProfileDashboard.jsx` (1), `rewardService.js` (1) | **Needs review** (Unsplash License allows commercial use, but hotlinking without local hosting/attribution & mock data should be replaced) |
| **Picsum** | `picsum.photos` | 10 | `gameData.js` (4), `Cart.jsx` (1), `GameCard.jsx` (1), `GameModal.jsx` (1), `HotDeals.jsx` (1), `Library.jsx` (1), `Wishlist.jsx` (1) | **Replace** (random placeholder service; unreliable & non-brand) |
| **YouTube** | `www.youtube.com` | 6 | `MediaCenter.jsx` (3), `Hero.jsx` (1), `GameDetails.jsx` (1), `LiveStreaming.jsx` (1) | **Replace** / **Needs review** (4 embed sites use `dQw4w9WgXcQ` or demo IDs; `MediaCenter.jsx` dynamic embeds depend on official channel verification) |
| **YouTube** | `img.youtube.com` | 1 | `MediaCenter.jsx:174` (dynamic `hqdefault.jpg` thumbnail) | **Needs review** (valid for YouTube-embedded videos only; replace if moving to self-hosted trailers) |
| **YouTube API** | `www.googleapis.com` | 1 | `src/services/youtubeService.js:53` (`youtube/v3/search`) | **Needs review** (client-side `VITE_YOUTUBE_API_KEY` exposure; move server-side in Sprint 2+) |
| **UI Avatars** | `ui-avatars.com` | 3 | `Navbar.jsx` (2: lines 206, 232), `authService.js` (1: line 54) | **Approved for reuse** (or replace with local SVG initials generator to remove external dependency) |
| **Store Outbound Links** | `store.steampowered.com`, `store.epicgames.com`, `www.gog.com` | 3 | `GameDetails.jsx:80–82` (outbound search links, not media assets) | **Approved for reuse** (outbound reference links only) |
| **Fonts / Meta** | `fonts.googleapis.com` (2), `fonts.gstatic.com` (1), `schema.org` (1), `next-program-two.vercel.app` (1) | 5 | `index.html` | **Approved for reuse** (use `next/font/google` in Next.js; update canonical URL on deploy) |

> **Local Static Assets:** `public/vite.svg` (`index.html:5`) and `src/assets/react.svg` are Vite/React template icons — **Replace** with GameVault brand favicon/logo in Sprint 2.

---

## 2. Detailed Audit of `src/data/gameData.js` (59 `REAL_GAMES` Records)

| Field | Total Entries | Domain Breakdown | Anomalies & Flags | Classification |
| :--- | ---: | :--- | :--- | :--- |
| `image` (cover) | 59 / 59 | `shared.akamai.steamstatic.com`: 42<br>`cdn.akamai.steamstatic.com`: 15<br>`picsum.photos`: 2 | **ID 16** (*Counter-Strike: Global Offensive*, line 769) and **ID 32** (*Rocket League*, line 1572) use `picsum.photos` placeholders. Remaining 57 hotlink Steam CDN. | **Replace** (2 Picsum)<br>**Needs review** (57 Steam CDN) |
| `background` | 59 / 59 | `store.akamai.steamstatic.com`: 42<br>`cdn.akamai.steamstatic.com`: 15<br>`picsum.photos`: 2 | **ID 16** (line 770) and **ID 32** (line 1573) use `picsum.photos` placeholders. Remaining 57 hotlink Steam CDN. | **Replace** (2 Picsum)<br>**Needs review** (57 Steam CDN) |
| `screenshots[]` | 171 (across 57 games) | `shared.akamai.steamstatic.com`: 171 | **2 games have empty `[]`**: ID 16 (*CS:GO*) and ID 32 (*Rocket League*). | **Needs review** (171 Steam CDN) |
| `videos[]` | 261 (across 42 games) | `shared.akamai.steamstatic.com`: 261 | **CRITICAL DATA BUG:** **261 of 261** entries in `videos[]` are `.jpg` thumbnail images (`movie.293x165.jpg`), **0** are playable `.mp4`/`.webm` video URLs. 17 games have empty `videos: []`. | **Remove / Replace** (`.jpg` thumbnails misfiled in `videos[]`) |
| `longDescription` (embedded HTML) | 230 URLs | `shared.akamai.steamstatic.com`: 230 | Raw HTML snippets (e.g., line 2996) embed `.mp4`, `.webm`, `.avif`, and `.gif`/`.jpg` assets from Steam CDN. | **Remove / Sanitize** (strip raw HTML & hotlinked media; render structured text) |

---

## 3. File-by-File Audit Across `src/`

### 3.1 Store & Catalog Components
- **`src/components/StoreSection.jsx` (lines 7–14):** Hardcodes 8 mock games (*Neon Racer*, *Space Warriors*, etc.) using 8 `images.unsplash.com` URLs. **Classification: Remove** (unused/demo catalog; replace with canonical Supabase/Next.js catalog).
- **`src/pages/Store.jsx` (lines 52–54):** Hardcodes 3 "Coming Soon" titles (*GTA VI*, *The Witcher 4: Polaris*, *Elder Scrolls VI*) using 3 `images.unsplash.com` URLs. **Classification: Replace** (use verified press-kit art or remove mock upcoming cards).
- **`src/components/GameCard.jsx` (line 40), `src/components/GameModal.jsx` (line 16), `src/components/Cart.jsx` (line 47), `src/pages/HotDeals.jsx` (line 68), `src/pages/Library.jsx` (line 104), `src/pages/Wishlist.jsx` (line 88):** All 6 files use `https://picsum.photos/seed/...` inside `onError` image fallback handlers. **Classification: Replace** with a local SVG/CSS fallback placeholder (e.g., `/images/game-placeholder.svg` served from `public/` or Supabase Storage).
- **`src/data/games.js` (lines 392, 401–403):** Legacy alternate dataset with 4 `cdn.cloudflare.steamstatic.com` template URLs. **Classification: Remove** (deprecated in favor of canonical `games.normalized.json` / Supabase `games` table).

### 3.2 Hero, Game Details, Media Center & Live Streaming
- **`src/components/Hero.jsx` (lines 15–17, 373):**
  - Lines 15–17: Hardcoded fallback array with 6 `cdn.akamai.steamstatic.com` URLs (`header.jpg`, `page_bg_generated_v6b.jpg`). **Classification: Needs review**.
  - Line 373: Hardcoded trailer modal `iframe` pointing to `https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1` (**Rickroll placeholder**). **Classification: Replace** (wire to selected game's verified trailer ID).
- **`src/pages/GameDetails.jsx` (lines 80–82, 285):**
  - Lines 80–82: Outbound store search links (`store.steampowered.com`, `store.epicgames.com`, `www.gog.com`). **Classification: Approved for reuse**.
  - Line 285: Hardcoded trailer `iframe` pointing to `https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1` (**placeholder**). **Classification: Replace**.
- **`src/pages/LiveStreaming.jsx` (lines 6–8, 41):**
  - Lines 6–8: Three hardcoded demo streams (*Shroud*, *Ninja*, *Pokimane*) all set `embedId: 'dQw4w9WgXcQ'`, rendered at line 41. **Classification: Remove / Replace** (demo content; either defer feature or integrate Twitch/YouTube official embeds).
- **`src/services/youtubeService.js` (lines 6–31, 53):**
  - Lines 9–23: 9 curated YouTube IDs for IDs 1–3 (*RDR2*, *Cyberpunk 2077*, *GTA V*). **Classification: Needs review** (verify official publisher channels).
  - Line 29: `DEFAULT_FALLBACK` uses `youtubeId: 'dQw4w9WgXcQ'` for all other 56 games. **Classification: Replace**.
  - Line 53: Client-side fetch to `www.googleapis.com/youtube/v3/search` using `VITE_YOUTUBE_API_KEY`. **Classification: Needs review** (proxy via Next.js Route Handler if retained).
- **`src/components/MediaCenter.jsx` (lines 33, 119, 142, 174):**
  - Dynamically embeds `youtube.com/embed/${currentVid.youtubeId}` and `img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg` from `youtubeService.js` (inheriting `dQw4w9WgXcQ` for unmapped games). **Classification: Needs review** (player component is reusable once fed verified trailer IDs).

### 3.3 Auth, Navigation, Profile, Friends & Rewards
- **`src/pages/Login.jsx` (line 37) & `src/pages/Register.jsx` (line 37):** Full-screen background images from `images.unsplash.com`. **Classification: Replace** with locally hosted/self-bundled dark gaming backdrop or CSS/Three.js gradient so auth pages have zero external image dependencies.
- **`src/pages/Friends.jsx` (lines 7–9):** 3 hardcoded demo friend avatars from `images.unsplash.com`. **Classification: Remove** (replace with real user profile avatars from Supabase).
- **`src/pages/ProfileDashboard.jsx` (line 22) & `src/services/rewardService.js` (line 95):** Hardcoded fallback avatar URL from `images.unsplash.com` (`photo-1566492031773-4f4e44671857`). **Classification: Replace** with `ui-avatars` / local SVG initials or user-uploaded Supabase Storage avatar.
- **`src/components/Navbar.jsx` (lines 206, 232) & `src/services/authService.js` (line 54):** Fallback avatar URLs using `https://ui-avatars.com/api/?name=...`. **Classification: Approved for reuse** (low-risk utility; optionally replace with an inline SVG initials component for offline/zero-external-request resilience).

---

## 4. Flagged Critical Issues Summary

1. **`dQw4w9WgXcQ` (Rickroll) Placeholders (6 occurrences across 4 files):**
   - `Hero.jsx:373`, `GameDetails.jsx:285`, `LiveStreaming.jsx:6–8`, `youtubeService.js:29`.
2. **`picsum.photos` Placeholders (10 occurrences across 7 files):**
   - `gameData.js:769–770` (ID 16), `gameData.js:1572–1573` (ID 32), plus `onError` fallbacks in `Cart.jsx`, `GameCard.jsx`, `GameModal.jsx`, `HotDeals.jsx`, `Library.jsx`, `Wishlist.jsx`.
3. **`.jpg` Thumbnails Stored in `videos[]` (261 / 261 entries):**
   - Every single entry in `REAL_GAMES[*].videos` in `gameData.js` is a `movie.293x165.jpg` thumbnail, not a video stream.

---

## 5. Safe Sprint 2+ Asset Sourcing Strategy

1. **First-Party / Self-Hosted Media (Supabase Storage):**
   - Create public/signed Supabase Storage buckets (`game-covers`, `game-backgrounds`, `game-screenshots`, `user-avatars`) behind Next.js Image Optimization (`next/config.ts` `remotePatterns` restricted strictly to your Supabase project domain).
   - Store local UI fallbacks (`/images/game-placeholder.svg`, `/images/avatar-default.svg`) in `next-app/public/` — zero `picsum.photos` or external fallback dependencies.
2. **Licensed APIs & Official Press Kits:**
   - **Game Metadata & Media:** Migrate away from raw Steam CDN hotlinking. Use **IGDB API** (Twitch-authenticated, server-side cached in Supabase) or **RAWG API** (with commercial tier if monetized) and/or official publisher press kits uploaded to Supabase Storage with documented license provenance per title.
   - **Trailers:** Store verified official YouTube video IDs per game in Supabase (`games.trailer_youtube_id`), or fetch server-side via a cached Next.js Route Handler — never fall back to `dQw4w9WgXcQ`.
   - **Auth & Marketing Backdrops:** Replace `images.unsplash.com` hotlinks with locally bundled/optimized WebP/AVIF assets or procedural CSS/WebGL backgrounds.
