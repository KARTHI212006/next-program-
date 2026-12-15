# GameVault 2.0 Sprint 1 — Data Audit & Normalization Report

**Branch:** `feat/sprint-1-nextjs-foundation`  
**Owner:** Agent 4 (`@game-data`)  
**Source Audited:** `src/data/gameData.js` (`REAL_GAMES`) and `src/data/games.js` (read-only; untouched)  
**Deliverables:**
- `next-app/src/types/game.ts`
- `next-app/src/data/games.normalized.json`
- `docs/sprint-1/data-migration-report.md`

---

## 1. Catalog Audit & Cross-File Duplicates

| Metric | Count | Notes |
| --- | ---: | --- |
| `REAL_GAMES` records (`src/data/gameData.js`) | 59 | Unique integer IDs `1`–`59` |
| `GAMES` records (`src/data/games.js`) | 54 | Unused by `src/`; contains syntax error (`\`\``) at lines 392 & 401–403 |
| Cross-file duplicates (normalized title) | 19 | 17 exact case-insensitive matches + 2 trademark/punctuation variants (`DARK SOULS™ III` [ID 30], `The Sims™ 4` [ID 59]) |

**Duplicate IDs in `REAL_GAMES` also present in `games.js`:**  
`1` (Red Dead Redemption 2), `3` (Cyberpunk 2077), `7` (Baldur's Gate 3), `8` (The Last of Us Part I), `9` (Palworld), `11` (Elden Ring), `14` (Apex Legends), `17` (Dota 2), `22` (Stardew Valley), `23` (Among Us), `28` (Monster Hunter: World), `30` (DARK SOULS™ III), `32` (Rocket League), `39` (No Man's Sky), `45` (Hollow Knight), `48` (Terraria), `56` (Valheim), `57` (Phasmophobia), `59` (The Sims™ 4).

---

## 2. Currency & Price Normalization (`INR` Paise Only)

### Problem in Legacy Vite App
1. **Mixed source currencies in `REAL_GAMES`**:
   - **IDs `1`–`13`, `15`** (14 records) and **ID `31`** (*Borderlands 3*, `4.99` / `49.99`): Stored as USD decimals.
   - **IDs `18`–`27`, `29`–`30`, `35`–`37`, `39`, `41`–`46`, `48`–`58`** (33 records): Stored as integer INR rupees (fetched via `scripts/fetch50.mjs` without `cc=us`).
   - **ID `28`** (*Monster Hunter: World*, `price: 204500`, `originalPrice: 620000`): Already stored in INR paise (₹2,045.00 / ₹6,200.00).
   - **IDs `14`, `16`, `17`, `32`, `33`, `34`, `38`, `40`, `47`, `59`** (10 records): Free (`0`).
   - **IDs `18`–`31`, `35`–`37`, `39`, `41`–`46`, `48`–`58`**: `discount` was `undefined` even when `price < originalPrice`.
2. **Inconsistent runtime `*80` and `*83` multipliers in `src/`**:
   23 occurrences across 11 files (`AIChatbot.jsx:69,259`, `Cart.jsx:67,81,130,135`, `CheckoutModal.jsx:14,82,143`, `GameCard.jsx:19,20`, `GameModal.jsx:25`, `Hero.jsx:206`, `AdminDashboard.jsx:117`, `Friends.jsx:111`, `GameCompare.jsx:92,93`, `GameDetails.jsx:228,275`, `HotDeals.jsx:114,123`, `Store.jsx:192`, `Wishlist.jsx:98`).

### Canonical Normalization Rule (`PriceINR`)
All prices in `next-app/src/data/games.normalized.json` use `currency: "INR"` with integer paise (`amountPaise`, `originalAmountPaise`) and zero runtime conversion:
- **`free`** (`10` records): `price === 0 && originalPrice === 0` -> `amountPaise: 0`, `originalAmountPaise: 0`, `isFree: true`.
- **`usd-to-inr-83`** (`15` records — IDs `1`–`13`, `15`, `31`): Non-integer decimal values converted at `1 USD = ₹83` via `Math.round(usd * 83) * 100` paise (e.g., `$59.99` -> `497900` paise = ₹4,979).
- **`inr-rupees`** (`33` records): Integer rupee values multiplied by `100` (e.g., `₹2,999` -> `299900` paise).
- **`inr-paise-already`** (`1` record — ID `28`): Values `>= 100000` retained as paise (`204500` / `620000`).
- **`discountPercent`**: Recomputed deterministically as `Math.round(((originalAmountPaise - amountPaise) / originalAmountPaise) * 100)` when discounted, else `0`.

---

## 3. System Requirements (`minRequirements`) Normalization

| Source Format | Count | IDs | Normalized Output |
| --- | ---: | --- | --- |
| Structured `{ os, cpu, ram, gpu }` | 15 | `1`–`15` | `{ os, cpu, ram, gpu, storage: null }` |
| Empty object `{}` | 2 | `16`, `32` | `null` |
| Raw Steam HTML `minimum` string | 42 | `17`–`31`, `33`–`59` | Parsed into `{ os, cpu, ram, gpu, storage }` |

**Partial HTML records:**
- **ID `34` (*Team Fortress 2*)**: Steam HTML omits `Graphics`, yielding `gpu: null`.
- **ID `40` (*CONTROL Resonant*)**: Steam HTML lists `TBD` for `os`, `cpu`, `gpu` and omits `ram` and `storage` (`null`).

---

## 4. Release Date (`releaseDate`) Normalization

| Source Format | Count | IDs | Normalized Output |
| --- | ---: | --- | --- |
| Already ISO `YYYY-MM-DD` | 15 | `1`–`15` | Kept as `YYYY-MM-DD` (`releaseDateRaw: null`) |
| Steam `"D Mon, YYYY"` | 39 | `17`–`31`, `33`–`37`, `39`, `41`–`46`, `48`–`59` | Converted to `YYYY-MM-DD` (`releaseDateRaw: null`) |
| Missing (`""`) | 2 | `16`, `32` | `releaseDate: null`, `releaseDateRaw: null` |
| Partial (`"2026"`, `"March 2026"`) | 3 | `38`, `40`, `47` | `releaseDate: null`, `releaseDateRaw` preserved |

---

## 5. Media & Metadata Anomalies

| Anomaly | Scope | Action Taken in Normalized JSON |
| --- | --- | --- |
| `picsum.photos` placeholders | 2 games (IDs `16`, `32`; 4 URLs) | `coverImage: null`, `backgroundImage: null`, flagged `placeholder-picsum` |
| Empty `screenshots[]` | 2 games (IDs `16`, `32`) | Flagged `empty-screenshots` |
| `.jpg` thumbnails inside `videos[]` | 42 games (261 URLs total; all non-empty `videos[]`) | Stripped from `videos[]`, moved to `videoThumbnails[]`, flagged `image-in-videos` |
| `dQw4w9WgXcQ` YouTube placeholders | 0 in `gameData.js`; 6 in `src/` (`Hero.jsx:373`, `GameDetails.jsx:285`, `LiveStreaming.jsx:6-8`, `youtubeService.js:29`) | Schema supports `placeholder-rickroll` flag; legacy `src/` untouched |
| Missing `rating` / `ratingCount` (`0`) | 44 games (IDs `16`–`59`) | Preserved as `0` |
| Empty `reviews[]` | 49 games (IDs `11`–`59`) | Preserved as `[]` |
| Empty `genre`, `developer`, `publisher`, `tags` | 2 games (IDs `16`, `32`) | `developer: null`, `publisher: null`, `genre: []`, `tags: []` |

**External media domain counts in `REAL_GAMES`:**
- `shared.akamai.steamstatic.com`: 474 URLs
- `store.akamai.steamstatic.com`: 42 URLs
- `cdn.akamai.steamstatic.com`: 30 URLs
- `picsum.photos`: 4 URLs (stripped to `null`)

---

## 6. Validation Summary

All **59** records in `next-app/src/data/games.normalized.json` passed deterministic schema validation:
- Unique `id` (`1`–`59`) and unique URL `slug` (59/59)
- `price.currency === "INR"`, integer `amountPaise >= 0`, `originalAmountPaise >= amountPaise` (59/59)
- `releaseDate` matches `YYYY-MM-DD` or `null` (59/59)
- `minRequirements` is `null` (2/59) or structured `{ os, cpu, ram, gpu, storage }` (57/59)
- `media.videos` contains `0` `.jpg` URLs and `media.coverImage` / `media.backgroundImage` contain `0` `picsum.photos` URLs (59/59)
- Root `src/data/gameData.js`, `src/data/games.js`, and `main` branch remain completely unmodified.
