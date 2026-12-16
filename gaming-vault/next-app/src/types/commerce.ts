import type { CurrencyCode, Game } from "@/types/game";

/** Canonical order lifecycle statuses aligned with `public.orders.status`. */
export type OrderStatus =
  | "pending"
  | "created"
  | "paid"
  | "completed"
  | "failed"
  | "refunded"
  | "cancelled";

/** Canonical payment statuses aligned with `public.payments.status`. */
export type PaymentStatus =
  | "created"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded";

/** Provenance of a game entitlement in `public.library_items`. */
export type LibrarySource = "purchase" | "free_claim" | "admin_grant";

/**
 * Client & cart-drawer representation of a game queued for checkout.
 * Prices are stored strictly in integer INR paise (1 INR = 100 paise);
 * server-side checkout MUST re-resolve canonical prices from the catalog.
 */
export interface CartItem {
  gameId: number;
  slug: string;
  title: string;
  coverImage: string | null;
  pricePaise: number;
  originalPricePaise: number;
  discountPercent: number;
  isFree: boolean;
  addedAt: string;
}

/** Applied coupon/discount summary returned during checkout quote or order view. */
export interface CouponSummary {
  id: string;
  code: string;
  discountType: "percentage" | "fixed_paise";
  discountValue: number;
  discountAmountPaise: number;
}

/** Line item belonging to an `Order`, aligned with `public.order_items`. */
export interface OrderItem {
  id: number;
  orderId: string;
  gameId: number;
  gameTitle: string;
  pricePaidPaise: number;
  discountAmountPaise: number;
  createdAt: string;
  game?: Pick<Game, "id" | "slug" | "title" | "media">;
}

/** Purchase order record aligned with `public.orders`. */
export interface Order {
  id: string;
  userId: string;
  currency: CurrencyCode;
  subtotalAmountPaise: number;
  discountAmountPaise: number;
  totalAmountPaise: number;
  couponId: string | null;
  couponCode: string | null;
  status: OrderStatus;
  paymentMethod: string | null;
  razorpayOrderId: string | null;
  receipt: string | null;
  notes: Record<string, string> | null;
  createdAt: string;
  completedAt: string | null;
  updatedAt: string;
  items?: OrderItem[];
}

/** Payment transaction record aligned with `public.payments`. */
export interface Payment {
  id: string;
  orderId: string;
  userId: string;
  provider: "razorpay";
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  amountPaise: number;
  currency: CurrencyCode;
  status: PaymentStatus;
  method: string | null;
  errorCode: string | null;
  errorDescription: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Owned game entitlement aligned with `public.library_items` / `public.user_library`. */
export interface LibraryEntry {
  id: number;
  userId: string;
  gameId: number;
  orderId: string | null;
  purchasedAt: string;
  purchasePricePaise: number;
  source: LibrarySource;
  game?: Game;
}

/**
 * Safe, client-facing payload returned by `POST /api/checkout/create-order`
 * to open the Razorpay Checkout modal. Never includes `RAZORPAY_KEY_SECRET`.
 */
export interface RazorpayOrderPayload {
  internalOrderId: string;
  razorpayOrderId: string;
  amountPaise: number;
  subtotalAmountPaise: number;
  discountAmountPaise: number;
  currency: CurrencyCode;
  keyId: string;
  receipt: string;
  couponCode: string | null;
  prefill?: {
    name?: string;
    email?: string;
  };
  notes?: Record<string, string>;
}

/** Request body for `POST /api/checkout/create-order`. */
export interface CreateCheckoutOrderRequest {
  gameIds: number[];
  couponCode?: string;
}

/** Request body for `POST /api/checkout/verify`. */
export interface VerifyCheckoutPaymentRequest {
  internalOrderId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
