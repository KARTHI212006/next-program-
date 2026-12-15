/**
 * GameVault 2.0 — Server-Only Razorpay Integration Contract & Readiness Guard
 *
 * SPRINT 1 BOUNDARY:
 * - Contracts, types, and environment guards ONLY.
 * - Live Razorpay SDK calls and checkout routes are deferred to Sprint 3.
 * - Never import this module from Client Components ("use client").
 */

if (typeof window !== "undefined") {
  throw new Error(
    "[Security] src/lib/payments/razorpay.ts is server-only and cannot be imported in a client/browser bundle."
  );
}

/**
 * Ensures the caller is executing in a server runtime (Node.js / Edge server),
 * never in a browser context.
 */
export function assertRazorpayServerOnly(): void {
  if (typeof window !== "undefined") {
    throw new Error(
      "[Security] Razorpay server module accessed from client runtime."
    );
  }
}

/** Canonical store currency for GameVault 2.0 (INR only). */
export type RazorpayCurrency = "INR";

/**
 * Integer amount in INR paise (1 INR = 100 paise).
 * Example: INR 2,999.00 = 299900 paise. Free = 0.
 */
export type AmountInPaise = number;

export interface RazorpayServerEnv {
  readonly keyId: string;
  readonly keySecret: string;
  readonly webhookSecret: string;
}

/**
 * Validates that required server-only Razorpay environment variables are present.
 * Never logs or exposes secret values in thrown errors.
 */
export function getRazorpayServerEnv(
  env: Record<string, string | undefined> = process.env
): RazorpayServerEnv {
  assertRazorpayServerOnly();

  const requiredKeys = [
    "RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET",
    "RAZORPAY_WEBHOOK_SECRET",
  ] as const;

  const missing = requiredKeys.filter((key) => {
    const val = env[key];
    return typeof val !== "string" || val.trim().length === 0;
  });

  if (missing.length > 0) {
    throw new Error(
      `[RazorpayConfig] Missing required server-only environment variable(s): ${missing.join(", ")}`
    );
  }

  return {
    keyId: env.RAZORPAY_KEY_ID!.trim(),
    keySecret: env.RAZORPAY_KEY_SECRET!.trim(),
    webhookSecret: env.RAZORPAY_WEBHOOK_SECRET!.trim(),
  };
}

/**
 * Input for creating a server-side Razorpay order.
 * Prices MUST be resolved server-side from canonical game records in INR paise;
 * never trust client-submitted totals.
 */
export interface CreateRazorpayOrderInput {
  readonly userId: string;
  readonly gameIds: readonly number[];
  readonly amountPaise: AmountInPaise;
  readonly currency: RazorpayCurrency;
  readonly receipt: string;
  readonly notes?: Readonly<Record<string, string>>;
}

export type RazorpayOrderStatus = "created" | "attempted" | "paid";

export interface RazorpayOrderRecord {
  readonly id: string;
  readonly entity: "order";
  readonly amount: AmountInPaise;
  readonly amount_paid: AmountInPaise;
  readonly amount_due: AmountInPaise;
  readonly currency: RazorpayCurrency;
  readonly receipt: string;
  readonly status: RazorpayOrderStatus;
  readonly created_at: number;
}

/**
 * Payload returned by Razorpay Checkout handler and verified server-side
 * using HMAC-SHA256 over `${razorpay_order_id}|${razorpay_payment_id}` with `RAZORPAY_KEY_SECRET`.
 */
export interface VerifyPaymentSignatureInput {
  readonly razorpay_order_id: string;
  readonly razorpay_payment_id: string;
  readonly razorpay_signature: string;
}

export interface PaymentSignatureVerificationResult {
  readonly valid: boolean;
  readonly orderId: string;
  readonly paymentId: string;
}

/**
 * Supported Razorpay webhook event names for GameVault 2.0 order fulfillment.
 * Webhook verification MUST use the raw request body (`request.text()`) and the
 * `x-razorpay-signature` header with `RAZORPAY_WEBHOOK_SECRET`.
 */
export type RazorpayWebhookEventType =
  | "payment.captured"
  | "payment.failed"
  | "order.paid"
  | "refund.created";

export interface VerifyWebhookSignatureInput {
  readonly rawBody: string;
  readonly signatureHeader: string;
}

export interface RazorpayWebhookPayload<TPayload = unknown> {
  readonly entity: "event";
  readonly account_id: string;
  readonly event: RazorpayWebhookEventType;
  readonly contains: readonly string[];
  readonly payload: TPayload;
  readonly created_at: number;
}

/**
 * Input for idempotent payment-to-library fulfillment using Supabase `service_role`.
 * Fulfillment transitions:
 *   1. Verify order exists & is not already fulfilled (`orders.status`).
 *   2. Record/confirm `orders` + `order_items` rows.
 *   3. Upsert `library_items` for `(user_id, game_id)` with `ON CONFLICT DO NOTHING`.
 */
export interface FulfillPaidOrderInput {
  readonly internalOrderId: string;
  readonly razorpayOrderId: string;
  readonly razorpayPaymentId: string;
  readonly userId: string;
  readonly items: readonly {
    readonly gameId: number;
    readonly pricePaidPaise: AmountInPaise;
  }[];
  readonly totalAmountPaise: AmountInPaise;
}

export interface FulfillPaidOrderResult {
  readonly status: "fulfilled" | "already_fulfilled";
  readonly internalOrderId: string;
  readonly grantedGameIds: readonly number[];
}

/**
 * Server-side payment gateway contract to be implemented in Sprint 3.
 */
export interface RazorpayGatewayContract {
  createOrder(input: CreateRazorpayOrderInput): Promise<RazorpayOrderRecord>;
  verifyPaymentSignature(
    input: VerifyPaymentSignatureInput
  ): Promise<PaymentSignatureVerificationResult>;
  verifyWebhookSignature(input: VerifyWebhookSignatureInput): Promise<boolean>;
  fulfillPaidOrder(
    input: FulfillPaidOrderInput
  ): Promise<FulfillPaidOrderResult>;
}
