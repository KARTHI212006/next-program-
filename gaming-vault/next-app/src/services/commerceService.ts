import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient, hasServiceRoleEnv } from "@/lib/supabase/admin";
import {
  type AmountInPaise,
  type FulfillPaidOrderInput,
  type FulfillPaidOrderResult,
  type PaymentSignatureVerificationResult,
  type RazorpayOrderRecord,
  type RazorpayWebhookPayload,
  type VerifyPaymentSignatureInput,
  type VerifyWebhookSignatureInput,
} from "@/lib/payments/razorpay";
import { getGamesByIds } from "@/services/gameService";
import type {
  CouponSummary,
  RazorpayOrderPayload,
  VerifyCheckoutPaymentRequest,
} from "@/types/commerce";
import type { Game } from "@/types/game";

if (typeof window !== "undefined") {
  throw new Error(
    "[Security] src/services/commerceService.ts is server-only and cannot be imported in a client/browser bundle."
  );
}

const MAX_ITEMS_PER_ORDER = 25;
const DUPLICATE_ORDER_WINDOW_MS = 30 * 60 * 1000;
const RAZORPAY_ORDERS_API_URL = "https://api.razorpay.com/v1/orders";

export class CommerceError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(
    code: string,
    message: string,
    status = 400,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "CommerceError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export interface RazorpayReadiness {
  checkoutConfigured: boolean;
  webhookConfigured: boolean;
  databaseConfigured: boolean;
}

export interface CheckoutQuoteResult {
  games: Game[];
  ownedGameIds: number[];
  subtotalAmountPaise: AmountInPaise;
  discountAmountPaise: AmountInPaise;
  totalAmountPaise: AmountInPaise;
  coupon: CouponSummary | null;
  couponError: string | null;
}

export type CreateCheckoutOrderResult =
  | {
      mode: "free_claimed";
      internalOrderId: string;
      grantedGameIds: number[];
    }
  | {
      mode: "razorpay";
      payload: RazorpayOrderPayload;
    };

export interface WebhookProcessResult {
  deduplicated: boolean;
  eventId: string;
  eventType: string;
  status: "processed" | "ignored" | "already_processed";
  internalOrderId?: string;
}

interface CouponRow {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed_paise";
  discount_value: number;
  max_discount_paise: number | null;
  min_order_paise: number;
  max_uses: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

interface DbGameRow {
  id: number;
  title: string;
  price: number;
  original_price: number | null;
  discount: number | null;
  image: string | null;
  background: string | null;
  description: string | null;
  rating: number | null;
  rating_count: number | null;
  genre: string[] | null;
  developer: string | null;
  publisher: string | null;
  release_date: string | null;
  tags: string[] | null;
}

interface ExistingOrderCandidate {
  id: string;
  razorpay_order_id: string | null;
  receipt: string | null;
  subtotal_amount_paise: number;
  discount_amount_paise: number;
  total_amount_paise: number;
  coupon_code: string | null;
  created_at: string;
}

/**
 * Checks whether Razorpay checkout keys, webhook secret, and service-role DB
 * are configured without throwing or leaking secret values.
 */
export function getRazorpayReadiness(): RazorpayReadiness {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();

  return {
    checkoutConfigured: Boolean(keyId && keySecret),
    webhookConfigured: Boolean(webhookSecret),
    databaseConfigured: hasServiceRoleEnv(),
  };
}

function getRazorpayCheckoutCredentials(): { keyId: string; keySecret: string } {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) {
    throw new CommerceError(
      "RAZORPAY_UNAVAILABLE",
      "Razorpay test keys (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured on the server.",
      503
    );
  }

  return { keyId, keySecret };
}

function getRazorpayWebhookSecret(): string {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    throw new CommerceError(
      "WEBHOOK_UNAVAILABLE",
      "RAZORPAY_WEBHOOK_SECRET is not configured on the server.",
      503
    );
  }
  return webhookSecret;
}

function normalizeGameIds(rawIds: unknown): number[] {
  if (!Array.isArray(rawIds)) {
    throw new CommerceError(
      "INVALID_GAME_IDS",
      "gameIds must be a non-empty array of positive integers.",
      400
    );
  }

  const uniqueIds: number[] = [];
  const seen = new Set<number>();

  for (const value of rawIds) {
    const id = typeof value === "number" ? value : Number(value);
    if (!Number.isInteger(id) || id <= 0) {
      throw new CommerceError(
        "INVALID_GAME_IDS",
        "Every gameId must be a positive integer.",
        400
      );
    }
    if (!seen.has(id)) {
      seen.add(id);
      uniqueIds.push(id);
    }
  }

  if (uniqueIds.length === 0) {
    throw new CommerceError(
      "EMPTY_CART",
      "Select at least one game to proceed to checkout.",
      400
    );
  }

  if (uniqueIds.length > MAX_ITEMS_PER_ORDER) {
    throw new CommerceError(
      "TOO_MANY_ITEMS",
      `You can checkout at most ${MAX_ITEMS_PER_ORDER} games per order.`,
      400
    );
  }

  return uniqueIds;
}

function mapDbGameToCanonical(row: DbGameRow): Game {
  const amountPaise = Math.max(0, Math.round(Number(row.price ?? 0) * 100));
  const originalAmountPaise = Math.max(
    amountPaise,
    Math.round(Number(row.original_price ?? row.price ?? 0) * 100)
  );
  const discountPercent =
    typeof row.discount === "number" && row.discount >= 0
      ? Math.round(row.discount)
      : originalAmountPaise > amountPaise && originalAmountPaise > 0
      ? Math.round(((originalAmountPaise - amountPaise) / originalAmountPaise) * 100)
      : 0;
  const slug =
    row.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `game-${row.id}`;
  return {
    id: row.id,
    slug,
    title: row.title,
    price: {
      currency: "INR",
      amountPaise,
      originalAmountPaise,
      discountPercent,
      isFree: amountPaise === 0,
      normalizationSource: "inr-rupees",
    },
    media: {
      coverImage: row.image,
      backgroundImage: row.background,
      screenshots: [],
      videos: [],
      videoThumbnails: [],
      flags: [],
      hasPlaceholderOrMissing: !row.image,
    },
    description: row.description ?? "",
    longDescription: row.description ?? "",
    rating: Number(row.rating ?? 0),
    ratingCount: Number(row.rating_count ?? 0),
    genre: Array.isArray(row.genre) ? row.genre : [],
    developer: row.developer,
    publisher: row.publisher,
    releaseDate: row.release_date,
    releaseDateRaw: null,
    minRequirements: null,
    tags: Array.isArray(row.tags) ? row.tags : [],
    reviews: [],
  };
}

/**
 * Resolves canonical game records and authoritative INR paise prices from the
 * server catalog (and `public.games` fallback for admin-added titles).
 */
export async function resolveCheckoutGames(rawGameIds: unknown): Promise<Game[]> {
  const gameIds = normalizeGameIds(rawGameIds);
  const catalogGames = await getGamesByIds(gameIds);
  const byId = new Map<number, Game>(catalogGames.map((g) => [g.id, g]));

  const missingIds = gameIds.filter((id) => !byId.has(id));
  if (missingIds.length > 0 && hasServiceRoleEnv()) {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("games")
      .select(
        "id, title, price, original_price, discount, image, background, description, rating, rating_count, genre, developer, publisher, release_date, tags"
      )
      .in("id", missingIds);

    if (!error && Array.isArray(data)) {
      for (const row of data as DbGameRow[]) {
        byId.set(row.id, mapDbGameToCanonical(row));
      }
    }
  }

  const resolved: Game[] = [];
  const unresolvedIds: number[] = [];

  for (const id of gameIds) {
    const game = byId.get(id);
    if (game) {
      resolved.push(game);
    } else {
      unresolvedIds.push(id);
    }
  }

  if (unresolvedIds.length > 0) {
    throw new CommerceError(
      "GAME_NOT_FOUND",
      `Game(s) not found in catalog: ${unresolvedIds.join(", ")}.`,
      404,
      { unresolvedIds }
    );
  }

  return resolved;
}

/**
 * Returns the subset of `gameIds` already owned by `userId` in `public.library_items`.
 */
export async function getOwnedGameIds(
  userId: string,
  gameIds: number[]
): Promise<Set<number>> {
  if (!hasServiceRoleEnv() || gameIds.length === 0) {
    return new Set();
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("library_items")
    .select("game_id")
    .eq("user_id", userId)
    .in("game_id", gameIds);

  if (error || !Array.isArray(data)) {
    return new Set();
  }

  return new Set(
    data
      .map((row) => Number((row as { game_id: number }).game_id))
      .filter((id) => Number.isInteger(id) && id > 0)
  );
}

/**
 * Validates a coupon code against `public.coupons` and computes discount in INR paise.
 */
export async function validateCouponCode(params: {
  code: string;
  subtotalAmountPaise: AmountInPaise;
  adminClient?: SupabaseClient;
}): Promise<CouponSummary> {
  const normalizedCode = params.code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{2,32}$/.test(normalizedCode)) {
    throw new CommerceError(
      "INVALID_COUPON",
      "Coupon code format is invalid.",
      400
    );
  }

  if (!hasServiceRoleEnv() && !params.adminClient) {
    throw new CommerceError(
      "DB_UNAVAILABLE",
      "Coupon validation requires server database configuration.",
      503
    );
  }

  const admin = params.adminClient ?? createAdminClient();
  const { data, error } = await admin
    .from("coupons")
    .select(
      "id, code, discount_type, discount_value, max_discount_paise, min_order_paise, max_uses, used_count, starts_at, expires_at, is_active"
    )
    .ilike("code", normalizedCode)
    .maybeSingle();

  if (error || !data) {
    throw new CommerceError("INVALID_COUPON", "Coupon code not found.", 404);
  }

  const coupon = data as CouponRow;
  if (!coupon.is_active) {
    throw new CommerceError(
      "COUPON_INACTIVE",
      "This coupon is no longer active.",
      400
    );
  }

  const now = Date.now();
  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) {
    throw new CommerceError(
      "COUPON_NOT_STARTED",
      "This coupon is not active yet.",
      400
    );
  }

  if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= now) {
    throw new CommerceError(
      "COUPON_EXPIRED",
      "This coupon has expired.",
      400
    );
  }

  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
    throw new CommerceError(
      "COUPON_EXHAUSTED",
      "This coupon has reached its maximum usage limit.",
      400
    );
  }

  if (params.subtotalAmountPaise < coupon.min_order_paise) {
    const minInr = Math.ceil(coupon.min_order_paise / 100);
    throw new CommerceError(
      "COUPON_MIN_ORDER",
      `Minimum order of ₹${minInr.toLocaleString("en-IN")} required for this coupon.`,
      400
    );
  }

  let discountAmountPaise =
    coupon.discount_type === "percentage"
      ? Math.floor((params.subtotalAmountPaise * coupon.discount_value) / 100)
      : coupon.discount_value;

  if (coupon.max_discount_paise !== null) {
    discountAmountPaise = Math.min(
      discountAmountPaise,
      coupon.max_discount_paise
    );
  }

  discountAmountPaise = Math.max(
    0,
    Math.min(discountAmountPaise, params.subtotalAmountPaise)
  );

  return {
    id: coupon.id,
    code: coupon.code.toUpperCase(),
    discountType: coupon.discount_type,
    discountValue: coupon.discount_value,
    discountAmountPaise,
  };
}

/**
 * Computes an authoritative server-side checkout quote for the given user & games.
 */
export async function quoteCheckout(params: {
  userId?: string | null;
  gameIds: number[];
  couponCode?: string;
}): Promise<CheckoutQuoteResult> {
  const games = await resolveCheckoutGames(params.gameIds);
  const resolvedIds = games.map((g) => g.id);

  const ownedSet = params.userId
    ? await getOwnedGameIds(params.userId, resolvedIds)
    : new Set<number>();

  const subtotalAmountPaise = games.reduce(
    (sum, game) => sum + Math.max(0, game.price.amountPaise),
    0
  );

  let coupon: CouponSummary | null = null;
  let couponError: string | null = null;

  if (params.couponCode && params.couponCode.trim().length > 0) {
    try {
      coupon = await validateCouponCode({
        code: params.couponCode,
        subtotalAmountPaise,
      });
    } catch (err) {
      couponError =
        err instanceof CommerceError
          ? err.message
          : "Unable to validate coupon right now.";
    }
  }

  const discountAmountPaise = coupon ? coupon.discountAmountPaise : 0;
  const totalAmountPaise = Math.max(0, subtotalAmountPaise - discountAmountPaise);

  return {
    games,
    ownedGameIds: Array.from(ownedSet),
    subtotalAmountPaise,
    discountAmountPaise,
    totalAmountPaise,
    coupon,
    couponError,
  };
}

function allocateItemAmounts(
  games: Game[],
  subtotalAmountPaise: number,
  discountAmountPaise: number
): { game: Game; pricePaidPaise: number; discountPaise: number }[] {
  if (discountAmountPaise <= 0 || subtotalAmountPaise <= 0) {
    return games.map((game) => ({
      game,
      pricePaidPaise: Math.max(0, game.price.amountPaise),
      discountPaise: 0,
    }));
  }

  let remainingDiscount = discountAmountPaise;
  const allocated = games.map((game, index) => {
    const base = Math.max(0, game.price.amountPaise);
    if (base === 0) {
      return { game, pricePaidPaise: 0, discountPaise: 0 };
    }

    const isLast = index === games.length - 1;
    const itemDiscount = isLast
      ? Math.min(base, remainingDiscount)
      : Math.min(
          base,
          Math.floor((base * discountAmountPaise) / subtotalAmountPaise)
        );
    remainingDiscount -= itemDiscount;

    return {
      game,
      pricePaidPaise: Math.max(0, base - itemDiscount),
      discountPaise: itemDiscount,
    };
  });

  // Distribute any rounding remainder across items that still have room
  let idx = 0;
  while (remainingDiscount > 0 && idx < allocated.length) {
    const item = allocated[idx];
    if (item.pricePaidPaise > 0) {
      const extra = Math.min(item.pricePaidPaise, remainingDiscount);
      item.pricePaidPaise -= extra;
      item.discountPaise += extra;
      remainingDiscount -= extra;
    }
    idx += 1;
  }

  return allocated;
}

async function findReusablePendingOrder(params: {
  admin: SupabaseClient;
  userId: string;
  gameIds: number[];
  totalAmountPaise: number;
  couponCode: string | null;
}): Promise<ExistingOrderCandidate | null> {
  const cutoffIso = new Date(
    Date.now() - DUPLICATE_ORDER_WINDOW_MS
  ).toISOString();

  const { data: candidates, error } = await params.admin
    .from("orders")
    .select(
      "id, razorpay_order_id, receipt, subtotal_amount_paise, discount_amount_paise, total_amount_paise, coupon_code, created_at"
    )
    .eq("user_id", params.userId)
    .in("status", ["pending", "created"])
    .eq("total_amount_paise", params.totalAmountPaise)
    .gte("created_at", cutoffIso)
    .not("razorpay_order_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error || !Array.isArray(candidates) || candidates.length === 0) {
    return null;
  }

  const targetSorted = [...params.gameIds].sort((a, b) => a - b);

  for (const candidate of candidates as ExistingOrderCandidate[]) {
    const candidateCoupon = candidate.coupon_code
      ? candidate.coupon_code.toUpperCase()
      : null;
    if (candidateCoupon !== params.couponCode) {
      continue;
    }

    const { data: items, error: itemsError } = await params.admin
      .from("order_items")
      .select("game_id")
      .eq("order_id", candidate.id);

    if (itemsError || !Array.isArray(items)) {
      continue;
    }

    const itemIds = items
      .map((row) => Number((row as { game_id: number }).game_id))
      .sort((a, b) => a - b);

    if (
      itemIds.length === targetSorted.length &&
      itemIds.every((id, index) => id === targetSorted[index])
    ) {
      return candidate;
    }
  }

  return null;
}

async function createRazorpayRemoteOrder(params: {
  keyId: string;
  keySecret: string;
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<RazorpayOrderRecord> {
  const authToken = Buffer.from(
    `${params.keyId}:${params.keySecret}`,
    "utf8"
  ).toString("base64");

  const response = await fetch(RAZORPAY_ORDERS_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new CommerceError(
      "RAZORPAY_ORDER_FAILED",
      `Failed to initialize Razorpay order (HTTP ${response.status}).`,
      502,
      { detail: errorBody.slice(0, 200) }
    );
  }

  return (await response.json()) as RazorpayOrderRecord;
}

async function incrementCouponUsage(
  admin: SupabaseClient,
  couponId: string | null
): Promise<void> {
  if (!couponId) return;

  const { data } = await admin
    .from("coupons")
    .select("used_count")
    .eq("id", couponId)
    .maybeSingle();

  if (!data) return;
  const nextCount = Number((data as { used_count: number }).used_count ?? 0) + 1;
  await admin
    .from("coupons")
    .update({ used_count: nextCount })
    .eq("id", couponId);
}

async function createPurchaseNotification(params: {
  admin: SupabaseClient;
  userId: string;
  type: "order_paid" | "library_grant";
  title: string;
  body: string;
  orderId: string;
  gameIds: number[];
}): Promise<void> {
  await params.admin.from("notifications").insert({
    user_id: params.userId,
    type: params.type,
    title: params.title,
    body: params.body,
    link: "/library",
    metadata: {
      orderId: params.orderId,
      gameIds: params.gameIds,
    },
  });
}

/**
 * Creates a server-verified checkout order (or fulfills a 0-paise free claim directly).
 * Never trusts client-submitted totals or prices.
 */
export async function createCheckoutOrder(params: {
  userId: string;
  userEmail?: string | null;
  userName?: string | null;
  gameIds: number[];
  couponCode?: string;
}): Promise<CreateCheckoutOrderResult> {
  if (!hasServiceRoleEnv()) {
    throw new CommerceError(
      "DB_UNAVAILABLE",
      "Server database credentials (SUPABASE_SERVICE_ROLE_KEY) are not configured.",
      503
    );
  }

  const admin = createAdminClient();
  const games = await resolveCheckoutGames(params.gameIds);
  const gameIds = games.map((g) => g.id);

  const ownedSet = await getOwnedGameIds(params.userId, gameIds);
  if (ownedSet.size > 0) {
    const ownedIds = Array.from(ownedSet);
    throw new CommerceError(
      "ALREADY_OWNED",
      "One or more selected games are already in your library.",
      409,
      { ownedGameIds: ownedIds }
    );
  }

  const subtotalAmountPaise = games.reduce(
    (sum, game) => sum + Math.max(0, game.price.amountPaise),
    0
  );

  let coupon: CouponSummary | null = null;
  if (params.couponCode && params.couponCode.trim().length > 0) {
    coupon = await validateCouponCode({
      code: params.couponCode,
      subtotalAmountPaise,
      adminClient: admin,
    });
  }

  const discountAmountPaise = coupon ? coupon.discountAmountPaise : 0;
  const totalAmountPaise = Math.max(0, subtotalAmountPaise - discountAmountPaise);
  const allocatedItems = allocateItemAmounts(
    games,
    subtotalAmountPaise,
    discountAmountPaise
  );

  // Free claim or 100% coupon discount
  if (totalAmountPaise === 0) {
    const nowIso = new Date().toISOString();
    const receipt = `gv_free_${Date.now().toString(36)}_${crypto
      .randomBytes(3)
      .toString("hex")}`;

    const { data: orderRow, error: orderError } = await admin
      .from("orders")
      .insert({
        user_id: params.userId,
        currency: "INR",
        total_amount: 0,
        subtotal_amount_paise: subtotalAmountPaise,
        discount_amount_paise: discountAmountPaise,
        total_amount_paise: 0,
        coupon_id: coupon?.id ?? null,
        coupon_code: coupon?.code ?? null,
        status: "completed",
        payment_method: "free_claim",
        receipt,
        notes: {
          source: "free_claim",
          gameIds: gameIds.join(","),
        },
        completed_at: nowIso,
      })
      .select("id")
      .single();

    if (orderError || !orderRow) {
      throw new CommerceError(
        "ORDER_CREATE_FAILED",
        "Failed to record free claim order.",
        500
      );
    }

    const internalOrderId = (orderRow as { id: string }).id;

    const { error: itemsError } = await admin.from("order_items").insert(
      allocatedItems.map((item) => ({
        order_id: internalOrderId,
        game_id: item.game.id,
        game_title: item.game.title,
        price_paid: 0,
        price_paid_paise: 0,
        discount_amount_paise: item.discountPaise,
      }))
    );

    if (itemsError) {
      throw new CommerceError(
        "ORDER_ITEMS_FAILED",
        "Failed to record free claim order items.",
        500
      );
    }

    const librarySource =
      subtotalAmountPaise === 0 ? "free_claim" : "purchase";

    const { error: libraryError } = await admin.from("library_items").upsert(
      allocatedItems.map((item) => ({
        user_id: params.userId,
        game_id: item.game.id,
        order_id: internalOrderId,
        purchase_price: 0,
        purchase_price_paise: 0,
        source: librarySource,
      })),
      { onConflict: "user_id,game_id", ignoreDuplicates: true }
    );

    if (libraryError) {
      throw new CommerceError(
        "LIBRARY_GRANT_FAILED",
        "Failed to add claimed game(s) to your library.",
        500
      );
    }

    await incrementCouponUsage(admin, coupon?.id ?? null);
    await createPurchaseNotification({
      admin,
      userId: params.userId,
      type: "library_grant",
      title: "Games added to your Vault Library",
      body: `${games.map((g) => g.title).join(", ")} unlocked and ready to play.`,
      orderId: internalOrderId,
      gameIds,
    });

    return {
      mode: "free_claimed",
      internalOrderId,
      grantedGameIds: gameIds,
    };
  }

  // Paid order via Razorpay
  const { keyId, keySecret } = getRazorpayCheckoutCredentials();

  // Prevent duplicate Razorpay orders on rapid retries / double clicks
  const existingOrder = await findReusablePendingOrder({
    admin,
    userId: params.userId,
    gameIds,
    totalAmountPaise,
    couponCode: coupon?.code ?? null,
  });

  if (existingOrder && existingOrder.razorpay_order_id) {
    return {
      mode: "razorpay",
      payload: {
        internalOrderId: existingOrder.id,
        razorpayOrderId: existingOrder.razorpay_order_id,
        amountPaise: existingOrder.total_amount_paise,
        subtotalAmountPaise: existingOrder.subtotal_amount_paise,
        discountAmountPaise: existingOrder.discount_amount_paise,
        currency: "INR",
        keyId,
        receipt: existingOrder.receipt ?? `gv_${existingOrder.id.slice(0, 12)}`,
        couponCode: existingOrder.coupon_code,
        prefill: {
          name: params.userName ?? undefined,
          email: params.userEmail ?? undefined,
        },
      },
    };
  }

  const receipt = `gv_${Date.now().toString(36)}_${crypto
    .randomBytes(4)
    .toString("hex")}`;

  const orderNotes: Record<string, string> = {
    userId: params.userId,
    gameIds: gameIds.join(","),
    ...(coupon ? { couponCode: coupon.code } : {}),
  };

  const rzpOrder = await createRazorpayRemoteOrder({
    keyId,
    keySecret,
    amountPaise: totalAmountPaise,
    receipt,
    notes: orderNotes,
  });

  const { data: insertedOrder, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: params.userId,
      currency: "INR",
      total_amount: Number((totalAmountPaise / 100).toFixed(2)),
      subtotal_amount_paise: subtotalAmountPaise,
      discount_amount_paise: discountAmountPaise,
      total_amount_paise: totalAmountPaise,
      coupon_id: coupon?.id ?? null,
      coupon_code: coupon?.code ?? null,
      status: "created",
      payment_method: "razorpay",
      razorpay_order_id: rzpOrder.id,
      receipt,
      notes: orderNotes,
    })
    .select("id")
    .single();

  if (orderError || !insertedOrder) {
    throw new CommerceError(
      "ORDER_CREATE_FAILED",
      "Failed to persist checkout order.",
      500
    );
  }

  const internalOrderId = (insertedOrder as { id: string }).id;

  const { error: itemsError } = await admin.from("order_items").insert(
    allocatedItems.map((item) => ({
      order_id: internalOrderId,
      game_id: item.game.id,
      game_title: item.game.title,
      price_paid: Number((item.pricePaidPaise / 100).toFixed(2)),
      price_paid_paise: item.pricePaidPaise,
      discount_amount_paise: item.discountPaise,
    }))
  );

  if (itemsError) {
    throw new CommerceError(
      "ORDER_ITEMS_FAILED",
      "Failed to persist order items.",
      500
    );
  }

  const { error: paymentError } = await admin.from("payments").insert({
    order_id: internalOrderId,
    user_id: params.userId,
    provider: "razorpay",
    razorpay_order_id: rzpOrder.id,
    amount_paise: totalAmountPaise,
    currency: "INR",
    status: "created",
    metadata: { receipt },
  });

  if (paymentError) {
    throw new CommerceError(
      "PAYMENT_RECORD_FAILED",
      "Failed to initialize payment tracking record.",
      500
    );
  }

  return {
    mode: "razorpay",
    payload: {
      internalOrderId,
      razorpayOrderId: rzpOrder.id,
      amountPaise: totalAmountPaise,
      subtotalAmountPaise,
      discountAmountPaise,
      currency: "INR",
      keyId,
      receipt,
      couponCode: coupon?.code ?? null,
      prefill: {
        name: params.userName ?? undefined,
        email: params.userEmail ?? undefined,
      },
      notes: orderNotes,
    },
  };
}

function timingSafeHexCompare(expectedHex: string, actualHex: string): boolean {
  const normalizedExpected = expectedHex.trim().toLowerCase();
  const normalizedActual = actualHex.trim().toLowerCase();

  if (
    normalizedExpected.length === 0 ||
    normalizedExpected.length !== normalizedActual.length
  ) {
    return false;
  }

  const expectedBuf = Buffer.from(normalizedExpected, "utf8");
  const actualBuf = Buffer.from(normalizedActual, "utf8");
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Verifies Razorpay Checkout payment signature using HMAC-SHA256 over
 * `${razorpay_order_id}|${razorpay_payment_id}` with `RAZORPAY_KEY_SECRET`.
 */
export function verifyRazorpayPaymentSignature(
  input: VerifyPaymentSignatureInput
): PaymentSignatureVerificationResult {
  const { keySecret } = getRazorpayCheckoutCredentials();
  const payload = `${input.razorpay_order_id}|${input.razorpay_payment_id}`;
  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(payload)
    .digest("hex");

  const valid = timingSafeHexCompare(
    expectedSignature,
    input.razorpay_signature
  );

  return {
    valid,
    orderId: input.razorpay_order_id,
    paymentId: input.razorpay_payment_id,
  };
}

/**
 * Verifies Razorpay Webhook signature using HMAC-SHA256 over the raw body
 * with `RAZORPAY_WEBHOOK_SECRET`.
 */
export function verifyRazorpayWebhookSignature(
  input: VerifyWebhookSignatureInput
): boolean {
  const webhookSecret = getRazorpayWebhookSecret();
  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(input.rawBody)
    .digest("hex");

  return timingSafeHexCompare(expectedSignature, input.signatureHeader);
}

/**
 * Idempotently fulfills a verified paid order: updates `payments`, transitions
 * `orders.status` to `completed`, grants `library_items` with `ON CONFLICT DO NOTHING`,
 * and creates a user notification.
 */
export async function fulfillPaidOrder(
  input: FulfillPaidOrderInput & {
    razorpaySignature?: string;
    paymentMethod?: string | null;
  }
): Promise<FulfillPaidOrderResult> {
  if (!hasServiceRoleEnv()) {
    throw new CommerceError(
      "DB_UNAVAILABLE",
      "Server database credentials are not configured.",
      503
    );
  }

  const admin = createAdminClient();
  const { data: orderRow, error: orderFetchError } = await admin
    .from("orders")
    .select(
      "id, user_id, status, total_amount_paise, razorpay_order_id, coupon_id"
    )
    .eq("id", input.internalOrderId)
    .maybeSingle();

  if (orderFetchError || !orderRow) {
    throw new CommerceError("ORDER_NOT_FOUND", "Order not found.", 404);
  }

  const order = orderRow as {
    id: string;
    user_id: string;
    status: string;
    total_amount_paise: number;
    razorpay_order_id: string | null;
    coupon_id: string | null;
  };

  if (order.status === "completed") {
    return {
      status: "already_fulfilled",
      internalOrderId: order.id,
      grantedGameIds: input.items.map((item) => item.gameId),
    };
  }

  if (order.status !== "created" && order.status !== "pending") {
    throw new CommerceError(
      "ORDER_INVALID_STATE",
      `Order cannot be fulfilled from status '${order.status}'.`,
      409
    );
  }

  const nowIso = new Date().toISOString();

  // Update or insert payment record
  const { data: existingPayment } = await admin
    .from("payments")
    .select("id")
    .eq("razorpay_order_id", input.razorpayOrderId)
    .maybeSingle();

  if (existingPayment) {
    await admin
      .from("payments")
      .update({
        razorpay_payment_id: input.razorpayPaymentId,
        ...(input.razorpaySignature
          ? { razorpay_signature: input.razorpaySignature }
          : {}),
        status: "captured",
        method: input.paymentMethod ?? "razorpay",
        verified_at: nowIso,
      })
      .eq("id", (existingPayment as { id: string }).id);
  } else {
    await admin.from("payments").insert({
      order_id: order.id,
      user_id: order.user_id,
      provider: "razorpay",
      razorpay_order_id: input.razorpayOrderId,
      razorpay_payment_id: input.razorpayPaymentId,
      razorpay_signature: input.razorpaySignature ?? null,
      amount_paise: input.totalAmountPaise,
      currency: "INR",
      status: "captured",
      method: input.paymentMethod ?? "razorpay",
      verified_at: nowIso,
    });
  }

  // Transition order to completed atomically (prevents concurrent double-fulfillment)
  const { data: transitionedOrder, error: orderUpdateError } = await admin
    .from("orders")
    .update({
      status: "completed",
      payment_method: input.paymentMethod ?? "razorpay",
      completed_at: nowIso,
    })
    .eq("id", order.id)
    .in("status", ["created", "pending"])
    .select("id")
    .maybeSingle();

  if (orderUpdateError) {
    throw new CommerceError(
      "ORDER_UPDATE_FAILED",
      "Failed to mark order as completed.",
      500
    );
  }

  if (!transitionedOrder) {
    return {
      status: "already_fulfilled",
      internalOrderId: order.id,
      grantedGameIds: input.items.map((item) => item.gameId),
    };
  }

  // Grant library entitlements idempotently
  const grantedGameIds = input.items.map((item) => item.gameId);
  const { error: libraryError } = await admin.from("library_items").upsert(
    input.items.map((item) => ({
      user_id: order.user_id,
      game_id: item.gameId,
      order_id: order.id,
      purchase_price: Number((item.pricePaidPaise / 100).toFixed(2)),
      purchase_price_paise: item.pricePaidPaise,
      source: "purchase",
    })),
    { onConflict: "user_id,game_id", ignoreDuplicates: true }
  );

  if (libraryError) {
    throw new CommerceError(
      "LIBRARY_GRANT_FAILED",
      "Payment verified, but library grant failed.",
      500
    );
  }

  await incrementCouponUsage(admin, order.coupon_id);
  await createPurchaseNotification({
    admin,
    userId: order.user_id,
    type: "order_paid",
    title: "Payment verified & games unlocked",
    body: `Your order is complete and ${grantedGameIds.length} game(s) are now in your Vault Library.`,
    orderId: order.id,
    gameIds: grantedGameIds,
  });

  return {
    status: "fulfilled",
    internalOrderId: order.id,
    grantedGameIds,
  };
}

/**
 * Verifies a client-submitted Razorpay payment response on the server and fulfills
 * the order if the HMAC-SHA256 signature is valid and the order belongs to `userId`.
 */
export async function verifyCheckoutPayment(params: {
  userId: string;
  input: VerifyCheckoutPaymentRequest;
}): Promise<FulfillPaidOrderResult> {
  if (!hasServiceRoleEnv()) {
    throw new CommerceError(
      "DB_UNAVAILABLE",
      "Server database credentials are not configured.",
      503
    );
  }

  const admin = createAdminClient();
  const { data: orderRow, error: orderError } = await admin
    .from("orders")
    .select("id, user_id, razorpay_order_id, total_amount_paise, status")
    .eq("id", params.input.internalOrderId)
    .maybeSingle();

  if (orderError || !orderRow) {
    throw new CommerceError("ORDER_NOT_FOUND", "Order not found.", 404);
  }

  const order = orderRow as {
    id: string;
    user_id: string;
    razorpay_order_id: string | null;
    total_amount_paise: number;
    status: string;
  };

  if (order.user_id !== params.userId) {
    throw new CommerceError(
      "FORBIDDEN",
      "You do not have permission to verify this order.",
      403
    );
  }

  if (order.razorpay_order_id !== params.input.razorpay_order_id) {
    throw new CommerceError(
      "ORDER_MISMATCH",
      "Razorpay order ID does not match the internal order.",
      400
    );
  }

  if (order.status === "completed") {
    const { data: orderItems } = await admin
      .from("order_items")
      .select("game_id")
      .eq("order_id", order.id);
    return {
      status: "already_fulfilled",
      internalOrderId: order.id,
      grantedGameIds: Array.isArray(orderItems)
        ? orderItems.map((item) => Number((item as { game_id: number }).game_id))
        : [],
    };
  }

  if (order.status !== "created" && order.status !== "pending") {
    throw new CommerceError(
      "ORDER_INVALID_STATE",
      `Order cannot be verified from status '${order.status}'.`,
      409
    );
  }

  const verification = verifyRazorpayPaymentSignature({
    razorpay_order_id: params.input.razorpay_order_id,
    razorpay_payment_id: params.input.razorpay_payment_id,
    razorpay_signature: params.input.razorpay_signature,
  });

  if (!verification.valid) {
    await admin
      .from("payments")
      .update({
        status: "failed",
        error_code: "SIGNATURE_MISMATCH",
        error_description: "HMAC-SHA256 verification failed.",
      })
      .eq("razorpay_order_id", params.input.razorpay_order_id);

    throw new CommerceError(
      "INVALID_SIGNATURE",
      "Payment signature verification failed.",
      400
    );
  }

  const { data: orderItems, error: itemsError } = await admin
    .from("order_items")
    .select("game_id, price_paid_paise")
    .eq("order_id", order.id);

  if (itemsError || !Array.isArray(orderItems) || orderItems.length === 0) {
    throw new CommerceError(
      "ORDER_ITEMS_MISSING",
      "Order items could not be loaded for fulfillment.",
      500
    );
  }

  return fulfillPaidOrder({
    internalOrderId: order.id,
    razorpayOrderId: params.input.razorpay_order_id,
    razorpayPaymentId: params.input.razorpay_payment_id,
    razorpaySignature: params.input.razorpay_signature,
    userId: order.user_id,
    items: orderItems.map((item) => ({
      gameId: Number((item as { game_id: number }).game_id),
      pricePaidPaise: Number(
        (item as { price_paid_paise: number }).price_paid_paise
      ),
    })),
    totalAmountPaise: order.total_amount_paise,
  });
}

interface RazorpayWebhookEntity {
  payment?: {
    entity?: {
      id?: string;
      order_id?: string;
      amount?: number;
      currency?: string;
      method?: string;
      error_code?: string;
      error_description?: string;
    };
  };
  order?: {
    entity?: {
      id?: string;
      amount?: number;
      currency?: string;
    };
  };
}

/**
 * Verifies and processes Razorpay webhooks idempotently using `public.webhook_events`.
 */
export async function processRazorpayWebhook(params: {
  rawBody: string;
  signatureHeader: string;
  eventIdHeader?: string | null;
}): Promise<WebhookProcessResult> {
  if (!hasServiceRoleEnv()) {
    throw new CommerceError(
      "DB_UNAVAILABLE",
      "Server database credentials are not configured.",
      503
    );
  }

  const isSignatureValid = verifyRazorpayWebhookSignature({
    rawBody: params.rawBody,
    signatureHeader: params.signatureHeader,
  });

  if (!isSignatureValid) {
    throw new CommerceError(
      "INVALID_WEBHOOK_SIGNATURE",
      "Razorpay webhook signature verification failed.",
      401
    );
  }

  let parsed: RazorpayWebhookPayload<RazorpayWebhookEntity>;
  try {
    parsed = JSON.parse(
      params.rawBody
    ) as RazorpayWebhookPayload<RazorpayWebhookEntity>;
  } catch {
    throw new CommerceError(
      "INVALID_JSON",
      "Webhook body is not valid JSON.",
      400
    );
  }

  const paymentEntity = parsed.payload?.payment?.entity;
  const orderEntity = parsed.payload?.order?.entity;
  const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id ?? null;
  const razorpayPaymentId = paymentEntity?.id ?? null;
  const eventType = String(parsed.event ?? "unknown");

  const eventId =
    params.eventIdHeader?.trim() ||
    `${eventType}:${razorpayPaymentId ?? razorpayOrderId ?? parsed.created_at}`;

  const admin = createAdminClient();

  // Deduplicate via unique constraint on (provider, event_id)
  const { error: insertEventError } = await admin.from("webhook_events").insert({
    provider: "razorpay",
    event_id: eventId,
    event_type: eventType,
    razorpay_order_id: razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    payload: parsed,
    signature_verified: true,
    status: "received",
  });

  if (insertEventError) {
    if (insertEventError.code === "23505") {
      return {
        deduplicated: true,
        eventId,
        eventType,
        status: "already_processed",
      };
    }
    throw new CommerceError(
      "WEBHOOK_LOG_FAILED",
      "Failed to record webhook event.",
      500
    );
  }

  try {
    if (
      (eventType === "payment.captured" || eventType === "order.paid") &&
      razorpayOrderId &&
      razorpayPaymentId
    ) {
      const { data: orderRow } = await admin
        .from("orders")
        .select("id, user_id, total_amount_paise")
        .eq("razorpay_order_id", razorpayOrderId)
        .maybeSingle();

      if (!orderRow) {
        await admin
          .from("webhook_events")
          .update({ status: "ignored", processed_at: new Date().toISOString() })
          .eq("provider", "razorpay")
          .eq("event_id", eventId);

        return {
          deduplicated: false,
          eventId,
          eventType,
          status: "ignored",
        };
      }

      const order = orderRow as {
        id: string;
        user_id: string;
        total_amount_paise: number;
      };

      const capturedAmount = paymentEntity?.amount ?? orderEntity?.amount;
      if (
        typeof capturedAmount === "number" &&
        capturedAmount !== order.total_amount_paise
      ) {
        throw new CommerceError(
          "AMOUNT_MISMATCH",
          `Captured amount (${capturedAmount}) does not match order total (${order.total_amount_paise}).`,
          400
        );
      }

      const { data: orderItems } = await admin
        .from("order_items")
        .select("game_id, price_paid_paise")
        .eq("order_id", order.id);

      await fulfillPaidOrder({
        internalOrderId: order.id,
        razorpayOrderId,
        razorpayPaymentId,
        userId: order.user_id,
        paymentMethod: paymentEntity?.method ?? "razorpay",
        items: (orderItems ?? []).map((item) => ({
          gameId: Number((item as { game_id: number }).game_id),
          pricePaidPaise: Number(
            (item as { price_paid_paise: number }).price_paid_paise
          ),
        })),
        totalAmountPaise: order.total_amount_paise,
      });

      await admin
        .from("webhook_events")
        .update({
          status: "processed",
          processed_at: new Date().toISOString(),
        })
        .eq("provider", "razorpay")
        .eq("event_id", eventId);

      return {
        deduplicated: false,
        eventId,
        eventType,
        status: "processed",
        internalOrderId: order.id,
      };
    }

    if (eventType === "payment.failed" && razorpayOrderId) {
      await admin
        .from("payments")
        .update({
          razorpay_payment_id: razorpayPaymentId,
          status: "failed",
          error_code: paymentEntity?.error_code ?? null,
          error_description: paymentEntity?.error_description ?? null,
        })
        .eq("razorpay_order_id", razorpayOrderId);

      await admin
        .from("orders")
        .update({ status: "failed" })
        .eq("razorpay_order_id", razorpayOrderId)
        .in("status", ["pending", "created"]);

      await admin
        .from("webhook_events")
        .update({
          status: "processed",
          processed_at: new Date().toISOString(),
        })
        .eq("provider", "razorpay")
        .eq("event_id", eventId);

      return {
        deduplicated: false,
        eventId,
        eventType,
        status: "processed",
      };
    }

    if (eventType === "refund.created" && razorpayOrderId) {
      await admin
        .from("payments")
        .update({ status: "refunded" })
        .eq("razorpay_order_id", razorpayOrderId);

      await admin
        .from("orders")
        .update({ status: "refunded" })
        .eq("razorpay_order_id", razorpayOrderId);

      await admin
        .from("webhook_events")
        .update({
          status: "processed",
          processed_at: new Date().toISOString(),
        })
        .eq("provider", "razorpay")
        .eq("event_id", eventId);

      return {
        deduplicated: false,
        eventId,
        eventType,
        status: "processed",
      };
    }

    await admin
      .from("webhook_events")
      .update({
        status: "ignored",
        processed_at: new Date().toISOString(),
      })
      .eq("provider", "razorpay")
      .eq("event_id", eventId);

    return {
      deduplicated: false,
      eventId,
      eventType,
      status: "ignored",
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Webhook processing error";
    await admin
      .from("webhook_events")
      .update({
        status: "failed",
        error_message: message.slice(0, 500),
      })
      .eq("provider", "razorpay")
      .eq("event_id", eventId);
    throw err;
  }
}
