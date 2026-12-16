# GameVault 2.0 — Sprint 3 & 4 Architecture Contracts

**Scope:** Shared TypeScript contracts, App Router pages, API Route Handlers, and environment variable boundaries for Wave 2 engineering (Commerce, Library, Admin, Reviews, Community, Notifications, and Gemini AI).  
**Aligned Migrations:**
- `supabase/migrations/20261215_sprint1_security_rls.sql`
- `supabase/migrations/20261215_sprint2_wishlist_rls_and_seed.sql`
- `supabase/migrations/20261215_sprint3_commerce_library_admin.sql`
- `supabase/migrations/20261215_sprint4_reviews_community_notifications.sql`

---

## 1. Shared TypeScript Contract Files

All Wave 2 engineers MUST import shared domain types from these canonical modules rather than redefining local copies:

| File | Exported Contracts | Notes |
| --- | --- | --- |
| `src/types/game.ts` | `CurrencyCode`, `PriceINR`, `SystemRequirements`, `MediaAssets`, `Game`, `GameReview` (seed) | Canonical `PriceINR.amountPaise` is integer INR paise. |
| `src/types/commerce.ts` | `OrderStatus`, `PaymentStatus`, `LibrarySource`, `CartItem`, `CouponSummary`, `OrderItem`, `Order`, `Payment`, `LibraryEntry`, `RazorpayOrderPayload`, `CreateCheckoutOrderRequest`, `VerifyCheckoutPaymentRequest` | `Order.id` & `Payment.id` are `string` (UUID); `OrderItem.id` & `LibraryEntry.id` are `number` (BIGINT). |
| `src/types/community.ts` | `CommunityPostCategory`, `CommunityTargetType`, `CommunityReactionType`, `ReportReason`, `ReportStatus`, `NotificationType`, `GameReview` (DB), `CommunityPost`, `CommunityComment`, `NotificationItem`, `ReportPayload`, `ContentReport` | `GameReview.id`, `CommunityPost.id`, `CommunityComment.id`, `NotificationItem.id`, `ContentReport.id` are `string` (UUID). Import `GameReview` from `@/types/community` for DB-backed reviews. |
| `src/types/admin.ts` | `AdminUserRole`, `AdminOverviewStats`, `AdminGameInput`, `AdminOrderSummary`, `AdminUserSummary`, `AdminReportSummary` | `AdminGameInput` accepts integer INR paise (`pricePaise`) and converts to DB `DECIMAL` INR at persistence. |

### Currency & Precision Rule
- **TypeScript / API / UI:** All monetary values use integer **INR paise** (`1 INR = 100 paise`, `currency: "INR"`).
- **Database:** `orders`, `order_items`, `payments`, `coupons`, and `library_items` store explicit `*_paise` (`INT`) columns alongside legacy `DECIMAL` columns (`total_amount`, `price_paid`, `purchase_price`). Server fulfillment writes both consistently.

---

## 2. App Router Page Routes

### Public & Storefront Routes (`src/app/(storefront)/...`)
| Path | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Storefront home & featured catalog |
| `/explore` | Public | Filterable catalog (`?q=&genre=&price=&sort=&page=`) |
| `/games/[id]` | Public | Game details, screenshots, system requirements, and DB-backed reviews |
| `/community` | Public (read), Auth (post/react) | Community hub feed (`discussion`, `guide`, `showcase`, `question`, `news`) |
| `/community/[id]` | Public (read), Auth (comment/react/report) | Community post detail & threaded comments |

### Auth Routes (`src/app/(auth)/...` & `/auth/callback`)
| Path | Access | Purpose |
| --- | --- | --- |
| `/login` | Public | Email/password sign-in |
| `/register` | Public | Account registration |
| `/forgot-password` | Public | Request password reset email |
| `/reset-password` | Auth / Recovery session | Set new password after recovery link |
| `/auth/callback` | Public Route Handler | Supabase PKCE code exchange (`?code=&next=`) |

### Protected User Routes (`requireAuthenticatedUser()` + Middleware)
| Path | Access | Purpose |
| --- | --- | --- |
| `/account` | Authenticated | Profile (`display_name`, `handle`, `bio`), preferences, password update |
| `/wishlist` | Authenticated | Saved wishlist items |
| `/checkout` | Authenticated | Cart review, coupon validation, Razorpay Checkout launch & free-game claim |
| `/library` | Authenticated | Owned games (`library_items` / `user_library`) |
| `/orders` | Authenticated | Order history & payment receipts |

### Admin Routes (`requireAdminUser()` + Middleware)
| Path | Access | Purpose |
| --- | --- | --- |
| `/admin` | Admin (`user_profiles.role === 'admin'`) | Overview KPIs (`AdminOverviewStats`) |
| `/admin/games` | Admin | Create, edit, and delete catalog games (`AdminGameInput`) |
| `/admin/orders` | Admin | Inspect orders & payment statuses (`AdminOrderSummary`) |
| `/admin/users` | Admin | Inspect users & manage roles (`AdminUserSummary`) |
| `/admin/reports` | Admin | Review & resolve `content_reports` (`AdminReportSummary`) |

---

## 3. API Route Handler Contracts

### Commerce & Razorpay (`src/app/api/checkout/...`, `src/app/api/webhooks/razorpay/route.ts`)
| Endpoint | Method | Auth | Request / Response Contract |
| --- | --- | --- | --- |
| `/api/checkout/create-order` | `POST` | Authenticated | Body: `CreateCheckoutOrderRequest` (`{ gameIds, couponCode? }`). Server resolves canonical INR paise prices, rejects already-owned games, handles `0` paise free claims directly or creates Razorpay order + `orders`/`order_items`/`payments` rows via `service_role`. Returns `RazorpayOrderPayload` (or `{ freeClaimed: true, grantedGameIds }`). |
| `/api/checkout/verify` | `POST` | Authenticated | Body: `VerifyCheckoutPaymentRequest`. Verifies HMAC-SHA256 `${razorpay_order_id}|${razorpay_payment_id}` with `RAZORPAY_KEY_SECRET`, then calls `fulfillPaidOrder()` (`service_role`) idempotently. Returns `FulfillPaidOrderResult`. |
| `/api/checkout/coupon` | `POST` | Authenticated | Body: `{ code: string, gameIds: number[] }`. Validates active coupon window, usage limits, and `min_order_paise`; returns `CouponSummary`. |
| `/api/webhooks/razorpay` | `POST` | Razorpay Signature | Reads raw body (`await request.text()`) and `x-razorpay-signature` header; verifies with `RAZORPAY_WEBHOOK_SECRET`. Deduplicates via `webhook_events (provider, event_id)` and fulfills paid orders idempotently. |

### Gemini AI Assistant (`src/app/api/ai/route.ts`)
| Endpoint | Method | Auth | Request / Response Contract |
| --- | --- | --- | --- |
| `/api/ai` | `POST` | Optional (rate-limited by `user:${userId}` or `ip:${ip}`) | Body: `AiAssistantRequest` validated via `validateAiAssistantRequest()` in `src/lib/ai/gemini.ts`. Enforces `DEFAULT_AI_RATE_LIMIT_POLICY` (15 req / 60s). Returns `AiAssistantResponse` (`{ reply, recommendedGameIds?, model, rateLimit }`). |

### Reviews, Community & Notifications (`src/app/api/...`)
| Endpoint | Method | Auth | Request / Response Contract |
| --- | --- | --- | --- |
| `/api/reviews` | `GET`, `POST`, `DELETE` | `GET` public; `POST`/`DELETE` Authenticated | `GET ?gameId=<id>` returns `GameReview[]`. `POST` upserts `(user_id, game_id)` review; `verified_purchase` is computed by DB trigger. |
| `/api/community/posts` | `GET`, `POST` | `GET` public; `POST` Authenticated | Lists or creates `CommunityPost`. |
| `/api/community/posts/[id]/comments` | `GET`, `POST` | `GET` public; `POST` Authenticated | Lists or creates `CommunityComment` (supports `parentCommentId`). |
| `/api/community/reactions` | `POST` | Authenticated | Toggles `CommunityReactionType` on `CommunityTargetType` (`post`, `comment`, `review`). |
| `/api/community/reports` | `POST` | Authenticated | Body: `ReportPayload`. Inserts into `content_reports` (1 report per user per target). |
| `/api/notifications` | `GET`, `PATCH` | Authenticated | `GET` returns `NotificationItem[]` + unread count; `PATCH` marks `{ ids?: string[], markAll?: boolean }` as read. |

### Admin APIs (`src/app/api/admin/...`)
| Endpoint | Method | Auth | Request / Response Contract |
| --- | --- | --- | --- |
| `/api/admin/games` | `POST`, `PATCH`, `DELETE` | Admin (`requireAdminUser()`) | Manages `public.games` using `AdminGameInput`. |
| `/api/admin/reports` | `PATCH` | Admin (`requireAdminUser()`) | Updates `content_reports.status` (`reviewing`, `resolved`, `dismissed`) and optional `is_hidden` on target content. |
| `/api/admin/users` | `PATCH` | Admin (`requireAdminUser()`) | Updates `user_profiles.role` (`user` / `admin`) via `service_role` (cannot demote self). |

---

## 4. Environment Variables Contract

All env access MUST go through `src/lib/env.ts`, `src/lib/payments/razorpay.ts`, or `src/lib/ai/gemini.ts`.

| Variable | Scope | Required | Consumer |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (Client + Server) | Yes (for DB/Auth) | `src/lib/env.ts`, Supabase SSR clients |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (Client + Server) | Yes (for DB/Auth) | `src/lib/env.ts`, Supabase SSR clients |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Yes (for fulfillment & admin writes) | `src/lib/env.ts`, `service_role` Supabase client |
| `RAZORPAY_KEY_ID` | **Server-Only** (returned to Checkout modal via `RazorpayOrderPayload.keyId`) | Yes (for Razorpay) | `src/lib/payments/razorpay.ts`, `/api/checkout/create-order` |
| `RAZORPAY_KEY_SECRET` | **Server-Only** | Yes (for Razorpay) | `src/lib/payments/razorpay.ts`, `/api/checkout/verify` |
| `RAZORPAY_WEBHOOK_SECRET` | **Server-Only** | Yes (for Webhooks) | `src/lib/payments/razorpay.ts`, `/api/webhooks/razorpay` |
| `GEMINI_API_KEY` | **Server-Only** | Yes (for `/api/ai`) | `src/lib/ai/gemini.ts`, `/api/ai` |
| `GEMINI_MODEL` | **Server-Only** (optional) | No (defaults to `gemini-2.5-flash`) | `src/lib/ai/gemini.ts` |

### Security Invariants
1. **Never** prefix `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, or `GEMINI_API_KEY` with `NEXT_PUBLIC_`.
2. **Never** import `src/lib/ai/gemini.ts`, `src/lib/payments/razorpay.ts`, or `getServerEnv()` in `"use client"` components.
3. **Never** trust client-submitted cart totals or prices; `/api/checkout/create-order` MUST compute `subtotalAmountPaise`, `discountAmountPaise`, and `totalAmountPaise` server-side from canonical catalog records.
4. **Never** grant `library_items` from client SDK calls; all entitlements MUST be written server-side via `service_role` after Razorpay signature/webhook verification or server-verified free-game claim.
5. **Never** auto-grant `admin` role based on email allowlists or client flags; `requireAdminUser()` MUST verify `supabase.auth.getUser()` and `user_profiles.role === 'admin'` on the server.
