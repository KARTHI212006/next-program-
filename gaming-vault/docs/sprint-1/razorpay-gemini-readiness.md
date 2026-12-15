# GameVault 2.0 — Razorpay & Gemini Readiness Architecture (Sprint 1)

> **Status:** Sprint 1 Readiness & Contracts Only  
> **Scope:** Server-only TypeScript contracts, environment guards, security boundaries, and integration architecture.  
> **Non-Goals for Sprint 1:** No live Razorpay SDK calls, no live checkout UI, no live Gemini API calls, and no AI assistant UI.

---

## 1. Legacy State & Why Server-Only Boundaries Are Required

In the legacy Vite application (`src/`):
- **Checkout (`src/components/CheckoutModal.jsx`):** Simulates payment with `setTimeout`, computes totals using a hardcoded `* 80` USD-to-INR multiplier, and directly calls `addToLibrary(game)` from the browser. Combined with the permissive `library_items` `INSERT` RLS policy in `DATABASE_SETUP.sql`, a client could grant itself games without verified payment.
- **AI Assistant (`src/components/AIChatbot.jsx`):** Uses client-side keyword matching (`generateAIAnswer`) with no LLM API integration.

GameVault 2.0 replaces both with strict **server-only Next.js App Router boundaries**:
- [`next-app/src/lib/payments/razorpay.ts`](../../next-app/src/lib/payments/razorpay.ts)
- [`next-app/src/lib/ai/gemini.ts`](../../next-app/src/lib/ai/gemini.ts)

Both modules include a top-level `typeof window !== "undefined"` guard that throws immediately if accidentally imported into a Client Component.

---

## 2. Razorpay Readiness Architecture (Target: Sprint 3)

### 2.1 Server-Only Environment Variables

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `RAZORPAY_KEY_ID` | Server-only | Razorpay Key ID used by server Route Handlers (and passed to checkout options only as public key ID when needed in Sprint 3). |
| `RAZORPAY_KEY_SECRET` | **Strict server-only** | Used to authenticate Razorpay Orders API requests and compute `HMAC-SHA256` payment signatures. |
| `RAZORPAY_WEBHOOK_SECRET` | **Strict server-only** | Used to verify `x-razorpay-signature` on incoming Razorpay webhook requests. |

- **Rule:** Never prefix `RAZORPAY_KEY_SECRET` or `RAZORPAY_WEBHOOK_SECRET` with `NEXT_PUBLIC_`.
- **Guard:** `getRazorpayServerEnv()` in `next-app/src/lib/payments/razorpay.ts` validates all three variables on the server without ever printing secret values in errors or logs.

### 2.2 Server-Side Order Creation (`amount` in INR Paise)

1. Client submits `gameIds` to `POST /api/payments/create-order` (authenticated Supabase user required).
2. Server fetches canonical game prices from the `games` table / normalized catalog in **INR paise** (integer, e.g., `₹2,999` = `299900`, Free = `0`). Client-submitted totals are **ignored**.
3. Server creates a `pending` row in `orders` (and `order_items`) via Supabase `service_role`.
4. Server calls Razorpay Orders API with:
   - `amount`: integer in **INR paise**
   - `currency`: `"INR"`
   - `receipt`: internal `orders.id`
5. Server returns `{ razorpayOrderId, amountPaise, currency: "INR", keyId }` to the client to open Razorpay Checkout.

### 2.3 Payment Signature Verification (`HMAC-SHA256`)

When Razorpay Checkout completes on the client, the client posts `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` to `POST /api/payments/verify`:

1. Server computes expected signature:
   ```text
   expected = HMAC_SHA256(
     key = RAZORPAY_KEY_SECRET,
     message = `${razorpay_order_id}|${razorpay_payment_id}`
   )
   ```
2. Server compares `expected` against `razorpay_signature` using constant-time comparison (`crypto.timingSafeEqual`).
3. If valid, server triggers **idempotent fulfillment** (Section 2.5). If invalid, return `400 Bad Request` and do not grant library access.

### 2.4 Webhook Signature Verification (`x-razorpay-signature` + Raw Body)

Browser redirects/callbacks can fail or be closed mid-flight, so Razorpay webhooks (`POST /api/webhooks/razorpay`) are the authoritative asynchronous backup:

1. Read the **exact raw request body** via `const rawBody = await request.text()` **before** any JSON parsing (`request.json()` alters whitespace/key ordering and breaks HMAC verification).
2. Read the `x-razorpay-signature` header.
3. Verify `HMAC_SHA256(RAZORPAY_WEBHOOK_SECRET, rawBody)` equals `x-razorpay-signature` using `crypto.timingSafeEqual`.
4. Handle `payment.captured` / `order.paid` events by invoking the same idempotent fulfillment function.
5. Return `200 OK` only after durable handling (or `400`/`401` on invalid signature).

### 2.5 Idempotent Payment-to-Library Fulfillment (`service_role`)

Both `/api/payments/verify` and `/api/webhooks/razorpay` may fire for the same payment. Fulfillment MUST be **idempotent**:

```text
orders (status: pending -> completed)
  -> order_items (game_id, price_paid)
    -> library_items (user_id, game_id, purchase_price)
```

1. Use the Supabase **`service_role`** client (server-only) because Sprint 1 RLS hardening restricts `orders`, `order_items`, and `library_items` writes from anon/authenticated clients.
2. Check if the target order is already `completed`. If so, return `{ status: "already_fulfilled" }` without duplicating rows or rewards.
3. Update `orders.status = 'completed'` and `completed_at = now()` atomically (guarding with `WHERE status != 'completed'`).
4. Insert `library_items` with `UNIQUE(user_id, game_id)` conflict handling (`ON CONFLICT (user_id, game_id) DO NOTHING`) so concurrent callback + webhook deliveries cannot fail or duplicate ownership.

---

## 3. Gemini AI Readiness Architecture (Target: Sprint 4)

### 3.1 Server-Only `/api/ai` Route Handler Boundary

- All Gemini model calls MUST execute exclusively inside a Next.js App Router Route Handler (`POST /api/ai`) importing [`next-app/src/lib/ai/gemini.ts`](../../next-app/src/lib/ai/gemini.ts).
- Client components only send `{ messages, intent, contextGameId }` to `/api/ai` and receive sanitized assistant text and optional `recommendedGameIds`.
- **Actual AI assistant UI and live Gemini SDK calls are explicitly deferred to Sprint 4.**

### 3.2 Environment Variable Boundary (`GEMINI_API_KEY`)

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | **Strict server-only** | Google Gemini API credential read exclusively by `getGeminiServerEnv()`. |
| `GEMINI_MODEL` | Optional server-only | Defaults to `gemini-2.5-flash` if unset. |

- **Rule:** Never define `NEXT_PUBLIC_GEMINI_API_KEY`. Any `NEXT_PUBLIC_` variable is embedded in client JS bundles and publicly readable.

### 3.3 Per-User / IP Rate-Limiting Strategy

To prevent quota exhaustion and abuse on `/api/ai`:
- **Primary key (authenticated):** `user:${user.id}` from verified Supabase session.
- **Fallback key (if anonymous preview is ever allowed):** `ip:${clientIp}` from trusted proxy headers (`x-forwarded-for`).
- **Default Sprint 4 policy (`DEFAULT_AI_RATE_LIMIT_POLICY`):** `15` requests per `60,000 ms` (1 minute) window per key.
- **Response on limit exceeded:** `429 Too Many Requests` with `Retry-After` header and `resetAtIso`.
- The `AiRateLimiter` interface in `next-app/src/lib/ai/gemini.ts` decouples the Route Handler from the backing store (e.g., Upstash Redis or Supabase rate-limit table in Sprint 4).

### 3.4 Input Validation & Prompt Safety

`validateAiAssistantRequest()` in `next-app/src/lib/ai/gemini.ts` enforces:
- **Message array bounds:** Non-empty array, max `12` messages per request.
- **Role allowlist:** Only `"user"` and `"assistant"` roles accepted from client; `"system"` instructions are injected **only** on the server so users cannot override system prompts.
- **Content bounds:** `1` to `1,000` characters per message (trimmed).
- **Optional fields:** `contextGameId` must be a positive integer; `intent` must be one of `"recommend" | "hardware_check" | "deals" | "general"`.

---

## 4. Verification Checklist (Sprint 1)

- [x] `next-app/src/lib/payments/razorpay.ts` defines server-only types, INR paise contracts, webhook/signature/fulfillment interfaces, env guard, and throws if imported client-side.
- [x] `next-app/src/lib/ai/gemini.ts` defines server-only types, `/api/ai` validation, `AiRateLimiter` interface, env guard, and throws if imported client-side.
- [x] No live Razorpay or Gemini API calls implemented in Sprint 1.
- [x] No real secrets or `NEXT_PUBLIC_` private keys added or printed.
