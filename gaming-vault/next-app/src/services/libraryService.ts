import { getCurrentUserOptional } from "@/lib/auth/server";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getGamesByIds } from "@/services/gameService";
import type {
  LibraryEntry,
  LibrarySource,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  PaymentStatus,
} from "@/types/commerce";
import type { CurrencyCode, Game } from "@/types/game";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VALID_LIBRARY_SOURCES = new Set<LibrarySource>([
  "purchase",
  "free_claim",
  "admin_grant",
]);

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  "pending",
  "created",
  "paid",
  "completed",
  "failed",
  "refunded",
  "cancelled",
]);

const VALID_PAYMENT_STATUSES = new Set<PaymentStatus>([
  "created",
  "authorized",
  "captured",
  "failed",
  "refunded",
]);

function normalizeLibrarySource(value: unknown): LibrarySource {
  if (typeof value === "string" && VALID_LIBRARY_SOURCES.has(value as LibrarySource)) {
    return value as LibrarySource;
  }
  return "purchase";
}

function normalizeOrderStatus(value: unknown): OrderStatus {
  if (typeof value === "string" && VALID_ORDER_STATUSES.has(value as OrderStatus)) {
    return value as OrderStatus;
  }
  return "pending";
}

function normalizePaymentStatus(value: unknown): PaymentStatus {
  if (
    typeof value === "string" &&
    VALID_PAYMENT_STATUSES.has(value as PaymentStatus)
  ) {
    return value as PaymentStatus;
  }
  return "created";
}

function toIntPaise(paiseValue: unknown, decimalFallback?: unknown): number {
  if (typeof paiseValue === "number" && Number.isFinite(paiseValue)) {
    return Math.max(0, Math.round(paiseValue));
  }
  if (typeof decimalFallback === "number" && Number.isFinite(decimalFallback)) {
    return Math.max(0, Math.round(decimalFallback * 100));
  }
  if (typeof decimalFallback === "string") {
    const parsed = Number(decimalFallback);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.round(parsed * 100));
    }
  }
  return 0;
}

function normalizeNotes(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  const entries: [string, string][] = [];
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (typeof val === "string") {
      entries.push([key, val]);
    } else if (val !== null && val !== undefined) {
      entries.push([key, String(val)]);
    }
  }
  return entries.length > 0 ? Object.fromEntries(entries) : null;
}

function mapGamePreview(
  game: Game | undefined
): Pick<Game, "id" | "slug" | "title" | "media"> | undefined {
  if (!game) return undefined;
  return {
    id: game.id,
    slug: game.slug,
    title: game.title,
    media: game.media,
  };
}

/**
 * Checks whether the currently authenticated user owns a given game.
 * Degrades gracefully to `false` when unauthenticated, unconfigured, or on query failure.
 */
export async function isGameOwnedByUser(gameId: number): Promise<boolean> {
  if (!Number.isInteger(gameId) || gameId <= 0) {
    return false;
  }
  if (!hasPublicSupabaseEnv()) {
    return false;
  }

  try {
    const user = await getCurrentUserOptional();
    if (!user) {
      return false;
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("library_items")
      .select("id")
      .eq("user_id", user.id)
      .eq("game_id", gameId)
      .maybeSingle();

    if (error) {
      return false;
    }

    return Boolean(data);
  } catch {
    return false;
  }
}

/**
 * Returns the canonical list of game IDs owned by the currently authenticated user.
 * Degrades gracefully to `[]` when unauthenticated or Supabase env is missing.
 */
export async function getUserOwnedGameIds(): Promise<number[]> {
  if (!hasPublicSupabaseEnv()) {
    return [];
  }

  try {
    const user = await getCurrentUserOptional();
    if (!user) {
      return [];
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("library_items")
      .select("game_id")
      .eq("user_id", user.id)
      .order("purchased_at", { ascending: false });

    if (error || !Array.isArray(data)) {
      return [];
    }

    return data
      .map((row) => Number(row.game_id))
      .filter((id) => Number.isInteger(id) && id > 0);
  } catch {
    return [];
  }
}

/**
 * Fetches the authenticated user's `library_items` joined with canonical catalog metadata.
 * Degrades gracefully to `[]` if Supabase env is missing or the query fails.
 */
export async function getUserLibraryEntries(): Promise<LibraryEntry[]> {
  if (!hasPublicSupabaseEnv()) {
    return [];
  }

  try {
    const user = await getCurrentUserOptional();
    if (!user) {
      return [];
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("library_items")
      .select(
        "id, user_id, game_id, order_id, purchased_at, purchase_price, purchase_price_paise, source"
      )
      .eq("user_id", user.id)
      .order("purchased_at", { ascending: false });

    if (error || !Array.isArray(data) || data.length === 0) {
      return [];
    }

    const gameIds = Array.from(
      new Set(
        data
          .map((row) => Number(row.game_id))
          .filter((id) => Number.isInteger(id) && id > 0)
      )
    );
    const catalogGames = await getGamesByIds(gameIds);
    const gameById = new Map<number, Game>(
      catalogGames.map((game) => [game.id, game])
    );

    return data.map((row) => {
      const gameId = Number(row.game_id);
      return {
        id: Number(row.id),
        userId: String(row.user_id),
        gameId,
        orderId: typeof row.order_id === "string" ? row.order_id : null,
        purchasedAt:
          typeof row.purchased_at === "string"
            ? row.purchased_at
            : new Date().toISOString(),
        purchasePricePaise: toIntPaise(
          row.purchase_price_paise,
          row.purchase_price
        ),
        source: normalizeLibrarySource(row.source),
        game: gameById.get(gameId),
      };
    });
  } catch {
    return [];
  }
}

/**
 * Fetches the authenticated user's orders and their line items, enriched with catalog metadata.
 * Degrades gracefully to `[]` if Supabase env is missing or the query fails.
 */
export async function getUserOrders(): Promise<Order[]> {
  if (!hasPublicSupabaseEnv()) {
    return [];
  }

  try {
    const user = await getCurrentUserOptional();
    if (!user) {
      return [];
    }

    const supabase = await createClient();
    const { data: orderRows, error: ordersError } = await supabase
      .from("orders")
      .select(
        "id, user_id, currency, subtotal_amount_paise, discount_amount_paise, total_amount_paise, total_amount, coupon_id, coupon_code, status, payment_method, razorpay_order_id, receipt, notes, created_at, completed_at, updated_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (ordersError || !Array.isArray(orderRows) || orderRows.length === 0) {
      return [];
    }

    const orderIds = orderRows.map((row) => String(row.id));
    const { data: itemRows } = await supabase
      .from("order_items")
      .select(
        "id, order_id, game_id, game_title, price_paid, price_paid_paise, discount_amount_paise, created_at"
      )
      .in("order_id", orderIds)
      .order("id", { ascending: true });

    const safeItems = Array.isArray(itemRows) ? itemRows : [];
    const gameIds = Array.from(
      new Set(
        safeItems
          .map((item) => Number(item.game_id))
          .filter((id) => Number.isInteger(id) && id > 0)
      )
    );
    const catalogGames = await getGamesByIds(gameIds);
    const gameById = new Map<number, Game>(
      catalogGames.map((game) => [game.id, game])
    );

    const itemsByOrderId = new Map<string, OrderItem[]>();
    for (const row of safeItems) {
      const orderId = String(row.order_id);
      const gameId = Number(row.game_id);
      const catalogGame = gameById.get(gameId);
      const mappedItem: OrderItem = {
        id: Number(row.id),
        orderId,
        gameId,
        gameTitle:
          typeof row.game_title === "string" && row.game_title.trim().length > 0
            ? row.game_title
            : catalogGame?.title ?? `Game #${gameId}`,
        pricePaidPaise: toIntPaise(row.price_paid_paise, row.price_paid),
        discountAmountPaise: toIntPaise(row.discount_amount_paise),
        createdAt:
          typeof row.created_at === "string"
            ? row.created_at
            : new Date().toISOString(),
        game: mapGamePreview(catalogGame),
      };

      const existing = itemsByOrderId.get(orderId);
      if (existing) {
        existing.push(mappedItem);
      } else {
        itemsByOrderId.set(orderId, [mappedItem]);
      }
    }

    return orderRows.map((row) => {
      const id = String(row.id);
      const totalAmountPaise = toIntPaise(row.total_amount_paise, row.total_amount);
      const subtotalAmountPaise =
        typeof row.subtotal_amount_paise === "number" &&
        row.subtotal_amount_paise > 0
          ? row.subtotal_amount_paise
          : totalAmountPaise + toIntPaise(row.discount_amount_paise);

      return {
        id,
        userId: String(row.user_id),
        currency: (row.currency === "INR" ? "INR" : "INR") as CurrencyCode,
        subtotalAmountPaise,
        discountAmountPaise: toIntPaise(row.discount_amount_paise),
        totalAmountPaise,
        couponId: typeof row.coupon_id === "string" ? row.coupon_id : null,
        couponCode: typeof row.coupon_code === "string" ? row.coupon_code : null,
        status: normalizeOrderStatus(row.status),
        paymentMethod:
          typeof row.payment_method === "string" ? row.payment_method : null,
        razorpayOrderId:
          typeof row.razorpay_order_id === "string"
            ? row.razorpay_order_id
            : null,
        receipt: typeof row.receipt === "string" ? row.receipt : null,
        notes: normalizeNotes(row.notes),
        createdAt:
          typeof row.created_at === "string"
            ? row.created_at
            : new Date().toISOString(),
        completedAt:
          typeof row.completed_at === "string" ? row.completed_at : null,
        updatedAt:
          typeof row.updated_at === "string"
            ? row.updated_at
            : typeof row.created_at === "string"
              ? row.created_at
              : new Date().toISOString(),
        items: itemsByOrderId.get(id) ?? [],
      };
    });
  } catch {
    return [];
  }
}

export interface OrderReceiptDetail {
  order: Order;
  payments: Payment[];
}

/**
 * Fetches a single order receipt + payment records strictly scoped to the authenticated user.
 * Returns `null` if the order does not exist, does not belong to the user, or Supabase is unconfigured.
 */
export async function getUserOrderById(
  orderId: string
): Promise<OrderReceiptDetail | null> {
  if (!UUID_REGEX.test(orderId.trim())) {
    return null;
  }
  if (!hasPublicSupabaseEnv()) {
    return null;
  }

  try {
    const user = await getCurrentUserOptional();
    if (!user) {
      return null;
    }

    const supabase = await createClient();
    const { data: orderRow, error: orderError } = await supabase
      .from("orders")
      .select(
        "id, user_id, currency, subtotal_amount_paise, discount_amount_paise, total_amount_paise, total_amount, coupon_id, coupon_code, status, payment_method, razorpay_order_id, receipt, notes, created_at, completed_at, updated_at"
      )
      .eq("id", orderId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (orderError || !orderRow) {
      return null;
    }

    const [{ data: itemRows }, { data: paymentRows }] = await Promise.all([
      supabase
        .from("order_items")
        .select(
          "id, order_id, game_id, game_title, price_paid, price_paid_paise, discount_amount_paise, created_at"
        )
        .eq("order_id", orderRow.id)
        .order("id", { ascending: true }),
      supabase
        .from("payments")
        .select(
          "id, order_id, user_id, provider, razorpay_order_id, razorpay_payment_id, amount_paise, currency, status, method, error_code, error_description, verified_at, created_at, updated_at"
        )
        .eq("order_id", orderRow.id)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    const safeItems = Array.isArray(itemRows) ? itemRows : [];
    const gameIds = Array.from(
      new Set(
        safeItems
          .map((item) => Number(item.game_id))
          .filter((id) => Number.isInteger(id) && id > 0)
      )
    );
    const catalogGames = await getGamesByIds(gameIds);
    const gameById = new Map<number, Game>(
      catalogGames.map((game) => [game.id, game])
    );

    const items: OrderItem[] = safeItems.map((row) => {
      const gameId = Number(row.game_id);
      const catalogGame = gameById.get(gameId);
      return {
        id: Number(row.id),
        orderId: String(row.order_id),
        gameId,
        gameTitle:
          typeof row.game_title === "string" && row.game_title.trim().length > 0
            ? row.game_title
            : catalogGame?.title ?? `Game #${gameId}`,
        pricePaidPaise: toIntPaise(row.price_paid_paise, row.price_paid),
        discountAmountPaise: toIntPaise(row.discount_amount_paise),
        createdAt:
          typeof row.created_at === "string"
            ? row.created_at
            : new Date().toISOString(),
        game: mapGamePreview(catalogGame),
      };
    });

    const totalAmountPaise = toIntPaise(
      orderRow.total_amount_paise,
      orderRow.total_amount
    );
    const subtotalAmountPaise =
      typeof orderRow.subtotal_amount_paise === "number" &&
      orderRow.subtotal_amount_paise > 0
        ? orderRow.subtotal_amount_paise
        : totalAmountPaise + toIntPaise(orderRow.discount_amount_paise);

    const order: Order = {
      id: String(orderRow.id),
      userId: String(orderRow.user_id),
      currency: (orderRow.currency === "INR" ? "INR" : "INR") as CurrencyCode,
      subtotalAmountPaise,
      discountAmountPaise: toIntPaise(orderRow.discount_amount_paise),
      totalAmountPaise,
      couponId:
        typeof orderRow.coupon_id === "string" ? orderRow.coupon_id : null,
      couponCode:
        typeof orderRow.coupon_code === "string" ? orderRow.coupon_code : null,
      status: normalizeOrderStatus(orderRow.status),
      paymentMethod:
        typeof orderRow.payment_method === "string"
          ? orderRow.payment_method
          : null,
      razorpayOrderId:
        typeof orderRow.razorpay_order_id === "string"
          ? orderRow.razorpay_order_id
          : null,
      receipt: typeof orderRow.receipt === "string" ? orderRow.receipt : null,
      notes: normalizeNotes(orderRow.notes),
      createdAt:
        typeof orderRow.created_at === "string"
          ? orderRow.created_at
          : new Date().toISOString(),
      completedAt:
        typeof orderRow.completed_at === "string" ? orderRow.completed_at : null,
      updatedAt:
        typeof orderRow.updated_at === "string"
          ? orderRow.updated_at
          : typeof orderRow.created_at === "string"
            ? orderRow.created_at
            : new Date().toISOString(),
      items,
    };

    const safePayments = Array.isArray(paymentRows) ? paymentRows : [];
    const payments: Payment[] = safePayments.map((row) => ({
      id: String(row.id),
      orderId: String(row.order_id),
      userId: String(row.user_id),
      provider: "razorpay",
      razorpayOrderId: String(row.razorpay_order_id),
      razorpayPaymentId:
        typeof row.razorpay_payment_id === "string"
          ? row.razorpay_payment_id
          : null,
      amountPaise: toIntPaise(row.amount_paise),
      currency: (row.currency === "INR" ? "INR" : "INR") as CurrencyCode,
      status: normalizePaymentStatus(row.status),
      method: typeof row.method === "string" ? row.method : null,
      errorCode: typeof row.error_code === "string" ? row.error_code : null,
      errorDescription:
        typeof row.error_description === "string" ? row.error_description : null,
      verifiedAt: typeof row.verified_at === "string" ? row.verified_at : null,
      createdAt:
        typeof row.created_at === "string"
          ? row.created_at
          : new Date().toISOString(),
      updatedAt:
        typeof row.updated_at === "string"
          ? row.updated_at
          : typeof row.created_at === "string"
            ? row.created_at
            : new Date().toISOString(),
    }));

    return { order, payments };
  } catch {
    return null;
  }
}

export interface LibraryPageData {
  entries: LibraryEntry[];
  orders: Order[];
  isDbConfigured: boolean;
}

/**
 * Aggregated server-side data loader for `/library`.
 */
export async function getLibraryPageData(): Promise<LibraryPageData> {
  const isDbConfigured = hasPublicSupabaseEnv();
  if (!isDbConfigured) {
    return {
      entries: [],
      orders: [],
      isDbConfigured: false,
    };
  }

  const [entries, orders] = await Promise.all([
    getUserLibraryEntries(),
    getUserOrders(),
  ]);

  return {
    entries,
    orders,
    isDbConfigured: true,
  };
}
