import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getPublicEnv, hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getCatalogGames } from "@/services/gameService";
import type {
  AdminGameInput,
  AdminOrderSummary,
  AdminOverviewStats,
  AdminReportSummary,
  AdminUserRole,
  AdminUserSummary,
} from "@/types/admin";
import type { OrderStatus } from "@/types/commerce";
import type { CommunityTargetType, ReportReason, ReportStatus } from "@/types/community";

export interface AdminGameRecord {
  id: number;
  title: string;
  description: string;
  longDescription: string | null;
  pricePaise: number;
  originalPricePaise: number;
  discountPercent: number;
  coverImage: string;
  backgroundImage: string | null;
  genre: string[];
  developer: string;
  publisher: string | null;
  releaseDate: string | null;
  tags: string[];
  screenshots: string[];
  isArchived: boolean;
  rating: number;
  ratingCount: number;
  updatedAt: string | null;
}

export interface AdminReviewRecord {
  id: string;
  userId: string;
  userEmail: string | null;
  userDisplayName: string | null;
  gameId: number;
  gameTitle: string;
  rating: number;
  title: string | null;
  body: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  isHidden: boolean;
  createdAt: string;
}

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  "pending",
  "created",
  "paid",
  "completed",
  "failed",
  "refunded",
  "cancelled",
]);

const VALID_REPORT_STATUSES = new Set<ReportStatus>([
  "open",
  "reviewing",
  "resolved",
  "dismissed",
]);

const VALID_USER_ROLES = new Set<AdminUserRole>(["user", "admin"]);

function toPaise(paiseValue: unknown, decimalValue?: unknown): number {
  if (typeof paiseValue === "number" && Number.isFinite(paiseValue)) {
    return Math.max(0, Math.round(paiseValue));
  }
  if (typeof decimalValue === "number" && Number.isFinite(decimalValue)) {
    return Math.max(0, Math.round(decimalValue * 100));
  }
  if (typeof decimalValue === "string" && decimalValue.trim() !== "") {
    const parsed = Number(decimalValue);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.round(parsed * 100));
    }
  }
  return 0;
}

function paiseToDecimal(paise: number): number {
  return Number((Math.max(0, Math.round(paise)) / 100).toFixed(2));
}

function hasServiceRoleKey(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

/**
 * Returns a server-only Supabase client with service_role privileges when
 * `SUPABASE_SERVICE_ROLE_KEY` is configured, falling back to the cookie-based
 * authenticated admin client otherwise.
 */
async function getAdminWriteClient() {
  if (typeof window !== "undefined") {
    throw new Error("Security violation: getAdminWriteClient cannot run in browser.");
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (hasPublicSupabaseEnv() && serviceRoleKey) {
    const { NEXT_PUBLIC_SUPABASE_URL } = getPublicEnv();
    return createSupabaseClient(NEXT_PUBLIC_SUPABASE_URL, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return createClient();
}

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const catalogFallback = await getCatalogGames();

  if (!hasPublicSupabaseEnv()) {
    return {
      totalRevenuePaise: 0,
      recentRevenue30dPaise: 0,
      totalOrders: 0,
      paidOrders: 0,
      totalUsers: 0,
      totalGames: catalogFallback.length,
      openReports: 0,
    };
  }

  try {
    const supabase = await createClient();
    const thirtyDaysAgoIso = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000
    ).toISOString();

    const [ordersRes, usersRes, gamesRes, reportsRes] = await Promise.all([
      supabase
        .from("orders")
        .select("status, total_amount_paise, total_amount, created_at"),
      supabase
        .from("user_profiles")
        .select("id", { count: "exact", head: true }),
      supabase.from("games").select("id", { count: "exact", head: true }),
      supabase
        .from("content_reports")
        .select("id", { count: "exact", head: true })
        .in("status", ["open", "reviewing"]),
    ]);

    const orders = ordersRes.data ?? [];
    let totalRevenuePaise = 0;
    let recentRevenue30dPaise = 0;
    let paidOrders = 0;

    for (const order of orders) {
      const isPaid = order.status === "paid" || order.status === "completed";
      if (!isPaid) continue;
      paidOrders += 1;
      const amountPaise = toPaise(order.total_amount_paise, order.total_amount);
      totalRevenuePaise += amountPaise;
      if (order.created_at && order.created_at >= thirtyDaysAgoIso) {
        recentRevenue30dPaise += amountPaise;
      }
    }

    const dbGamesCount = gamesRes.count ?? 0;

    return {
      totalRevenuePaise,
      recentRevenue30dPaise,
      totalOrders: orders.length,
      paidOrders,
      totalUsers: usersRes.count ?? 0,
      totalGames: dbGamesCount > 0 ? dbGamesCount : catalogFallback.length,
      openReports: reportsRes.count ?? 0,
    };
  } catch {
    return {
      totalRevenuePaise: 0,
      recentRevenue30dPaise: 0,
      totalOrders: 0,
      paidOrders: 0,
      totalUsers: 0,
      totalGames: catalogFallback.length,
      openReports: 0,
    };
  }
}

export async function listAdminGames(options?: {
  search?: string;
  includeArchived?: boolean;
}): Promise<{ games: AdminGameRecord[]; source: "database" | "catalog-fallback" }> {
  const includeArchived = options?.includeArchived ?? true;
  const search = options?.search?.trim().toLowerCase() ?? "";

  const mapCatalogFallback = async (): Promise<AdminGameRecord[]> => {
    const catalog = await getCatalogGames();
    return catalog.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.description,
      longDescription: g.longDescription || null,
      pricePaise: g.price.amountPaise,
      originalPricePaise: g.price.originalAmountPaise,
      discountPercent: g.price.discountPercent,
      coverImage: g.media.coverImage ?? "",
      backgroundImage: g.media.backgroundImage,
      genre: g.genre,
      developer: g.developer ?? "Unknown Studio",
      publisher: g.publisher,
      releaseDate: g.releaseDate,
      tags: g.tags,
      screenshots: g.media.screenshots,
      isArchived: g.tags.includes("archived"),
      rating: g.rating,
      ratingCount: g.ratingCount,
      updatedAt: null,
    }));
  };

  let records: AdminGameRecord[] = [];
  let source: "database" | "catalog-fallback" = "catalog-fallback";

  if (hasPublicSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("games")
        .select(
          "id, title, description, long_description, price, original_price, discount, image, background, genre, developer, publisher, release_date, tags, screenshots, rating, rating_count, updated_at"
        )
        .order("id", { ascending: false })
        .limit(250);

      if (!error && data && data.length > 0) {
        source = "database";
        records = data.map((row) => {
          const tags = Array.isArray(row.tags) ? (row.tags as string[]) : [];
          const pricePaise = toPaise(null, row.price);
          const originalPricePaise = row.original_price
            ? toPaise(null, row.original_price)
            : pricePaise;
          return {
            id: Number(row.id),
            title: String(row.title ?? ""),
            description: String(row.description ?? ""),
            longDescription: row.long_description ? String(row.long_description) : null,
            pricePaise,
            originalPricePaise,
            discountPercent: Number(row.discount ?? 0),
            coverImage: String(row.image ?? ""),
            backgroundImage: row.background ? String(row.background) : null,
            genre: Array.isArray(row.genre) ? (row.genre as string[]) : [],
            developer: String(row.developer ?? "Unknown Studio"),
            publisher: row.publisher ? String(row.publisher) : null,
            releaseDate: row.release_date ? String(row.release_date) : null,
            tags,
            screenshots: Array.isArray(row.screenshots)
              ? (row.screenshots as string[])
              : [],
            isArchived: tags.includes("archived"),
            rating: Number(row.rating ?? 0),
            ratingCount: Number(row.rating_count ?? 0),
            updatedAt: row.updated_at ? String(row.updated_at) : null,
          };
        });
      }
    } catch {
      // Fallback below
    }
  }

  if (records.length === 0) {
    records = await mapCatalogFallback();
  }

  const filtered = records.filter((game) => {
    if (!includeArchived && game.isArchived) return false;
    if (!search) return true;
    return (
      game.title.toLowerCase().includes(search) ||
      game.developer.toLowerCase().includes(search) ||
      game.genre.some((g) => g.toLowerCase().includes(search))
    );
  });

  return { games: filtered, source };
}

function validateGameInput(input: AdminGameInput): void {
  if (!input.title || input.title.trim().length < 2) {
    throw new Error("Game title must be at least 2 characters.");
  }
  if (!input.description || input.description.trim().length < 10) {
    throw new Error("Game description must be at least 10 characters.");
  }
  if (!input.coverImage || !input.coverImage.trim().startsWith("http")) {
    throw new Error("Cover image must be a valid HTTP(S) URL.");
  }
  if (!input.developer || input.developer.trim().length < 2) {
    throw new Error("Developer name is required.");
  }
  if (!Number.isFinite(input.pricePaise) || input.pricePaise < 0) {
    throw new Error("Price must be 0 or greater.");
  }
  const discount = input.discountPercent ?? 0;
  if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
    throw new Error("Discount percent must be between 0 and 100.");
  }
}

export async function createAdminGame(
  input: AdminGameInput
): Promise<{ gameId: number }> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  validateGameInput(input);

  const supabase = await getAdminWriteClient();
  const pricePaise = Math.round(input.pricePaise);
  const originalPricePaise =
    typeof input.originalPricePaise === "number" && input.originalPricePaise >= pricePaise
      ? Math.round(input.originalPricePaise)
      : pricePaise;

  const { data, error } = await supabase
    .from("games")
    .insert({
      title: input.title.trim(),
      description: input.description.trim(),
      long_description: input.longDescription?.trim() || null,
      price: paiseToDecimal(pricePaise),
      original_price: paiseToDecimal(originalPricePaise),
      discount: Math.round(input.discountPercent ?? 0),
      image: input.coverImage.trim(),
      background: input.backgroundImage?.trim() || null,
      genre: input.genre.length > 0 ? input.genre : ["Action"],
      developer: input.developer.trim(),
      publisher: input.publisher?.trim() || null,
      release_date: input.releaseDate?.trim() || null,
      min_requirements: input.minRequirements ?? {
        os: "",
        cpu: "",
        ram: "",
        gpu: "",
      },
      tags: input.tags ?? [],
      screenshots: input.screenshots ?? [],
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to create game.");
  }

  return { gameId: Number(data.id) };
}

export async function updateAdminGame(
  gameId: number,
  input: AdminGameInput
): Promise<void> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!Number.isInteger(gameId) || gameId <= 0) {
    throw new Error("Invalid game ID.");
  }
  validateGameInput(input);

  const supabase = await getAdminWriteClient();
  const pricePaise = Math.round(input.pricePaise);
  const originalPricePaise =
    typeof input.originalPricePaise === "number" && input.originalPricePaise >= pricePaise
      ? Math.round(input.originalPricePaise)
      : pricePaise;

  const { error } = await supabase
    .from("games")
    .update({
      title: input.title.trim(),
      description: input.description.trim(),
      long_description: input.longDescription?.trim() || null,
      price: paiseToDecimal(pricePaise),
      original_price: paiseToDecimal(originalPricePaise),
      discount: Math.round(input.discountPercent ?? 0),
      image: input.coverImage.trim(),
      background: input.backgroundImage?.trim() || null,
      genre: input.genre.length > 0 ? input.genre : ["Action"],
      developer: input.developer.trim(),
      publisher: input.publisher?.trim() || null,
      release_date: input.releaseDate?.trim() || null,
      tags: input.tags ?? [],
      screenshots: input.screenshots ?? [],
      updated_at: new Date().toISOString(),
    })
    .eq("id", gameId);

  if (error) {
    throw new Error(error.message || "Failed to update game.");
  }
}

export async function setAdminGameArchived(
  gameId: number,
  archived: boolean
): Promise<void> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!Number.isInteger(gameId) || gameId <= 0) {
    throw new Error("Invalid game ID.");
  }

  const supabase = await getAdminWriteClient();
  const { data: existing, error: fetchError } = await supabase
    .from("games")
    .select("tags")
    .eq("id", gameId)
    .maybeSingle();

  if (fetchError || !existing) {
    throw new Error("Game record not found in database.");
  }

  const currentTags = Array.isArray(existing.tags)
    ? (existing.tags as string[])
    : [];
  const nextTags = archived
    ? Array.from(new Set([...currentTags, "archived"]))
    : currentTags.filter((t) => t !== "archived");

  const { error: updateError } = await supabase
    .from("games")
    .update({ tags: nextTags, updated_at: new Date().toISOString() })
    .eq("id", gameId);

  if (updateError) {
    throw new Error(updateError.message || "Failed to update archive status.");
  }
}

export async function deleteAdminGame(gameId: number): Promise<void> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!Number.isInteger(gameId) || gameId <= 0) {
    throw new Error("Invalid game ID.");
  }

  const supabase = await getAdminWriteClient();
  const { error } = await supabase.from("games").delete().eq("id", gameId);

  if (error) {
    throw new Error(error.message || "Failed to delete game.");
  }
}

export async function listAdminOrders(options?: {
  status?: OrderStatus | "all";
  search?: string;
  limit?: number;
}): Promise<AdminOrderSummary[]> {
  if (!hasPublicSupabaseEnv()) {
    return [];
  }

  const limit = Math.min(200, Math.max(1, options?.limit ?? 50));

  try {
    const supabase = await createClient();
    let query = supabase
      .from("orders")
      .select(
        "id, user_id, total_amount, total_amount_paise, discount_amount_paise, coupon_code, currency, status, payment_method, razorpay_order_id, created_at, completed_at, order_items(count)"
      )
      .order("created_at", { ascending: false })
      .limit(limit);

    if (options?.status && options.status !== "all") {
      query = query.eq("status", options.status);
    }

    const { data: orders, error } = await query;
    if (error || !orders || orders.length === 0) {
      return [];
    }

    const userIds = Array.from(new Set(orders.map((o) => String(o.user_id))));
    const { data: profiles } = await supabase
      .from("user_profiles")
      .select("id, email, display_name")
      .in("id", userIds);

    const profileMap = new Map<
      string,
      { email: string | null; displayName: string | null }
    >();
    for (const p of profiles ?? []) {
      profileMap.set(String(p.id), {
        email: p.email ? String(p.email) : null,
        displayName: p.display_name ? String(p.display_name) : null,
      });
    }

    const search = options?.search?.trim().toLowerCase() ?? "";

    return orders
      .map((order): AdminOrderSummary => {
        const userId = String(order.user_id);
        const profile = profileMap.get(userId);
        const itemsAgg = order.order_items as Array<{ count?: number }> | null;
        const itemCount =
          Array.isArray(itemsAgg) && typeof itemsAgg[0]?.count === "number"
            ? itemsAgg[0].count
            : 0;

        return {
          id: String(order.id),
          userId,
          userEmail: profile?.email ?? null,
          userDisplayName: profile?.displayName ?? null,
          totalAmountPaise: toPaise(order.total_amount_paise, order.total_amount),
          discountAmountPaise: toPaise(order.discount_amount_paise, 0),
          couponCode: order.coupon_code ? String(order.coupon_code) : null,
          currency: "INR",
          status: (VALID_ORDER_STATUSES.has(order.status as OrderStatus)
            ? order.status
            : "pending") as OrderStatus,
          paymentMethod: order.payment_method ? String(order.payment_method) : null,
          razorpayOrderId: order.razorpay_order_id
            ? String(order.razorpay_order_id)
            : null,
          itemCount,
          createdAt: String(order.created_at),
          completedAt: order.completed_at ? String(order.completed_at) : null,
        };
      })
      .filter((order) => {
        if (!search) return true;
        return (
          order.id.toLowerCase().includes(search) ||
          (order.userEmail?.toLowerCase().includes(search) ?? false) ||
          (order.userDisplayName?.toLowerCase().includes(search) ?? false) ||
          (order.razorpayOrderId?.toLowerCase().includes(search) ?? false)
        );
      });
  } catch {
    return [];
  }
}

export async function updateAdminOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!orderId || !VALID_ORDER_STATUSES.has(status)) {
    throw new Error("Invalid order ID or status.");
  }
  if (!hasServiceRoleKey()) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required to update order statuses."
    );
  }

  const supabase = await getAdminWriteClient();
  const updatePayload: Record<string, unknown> = { status };
  if (status === "paid" || status === "completed") {
    updatePayload.completed_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("orders")
    .update(updatePayload)
    .eq("id", orderId);

  if (error) {
    throw new Error(error.message || "Failed to update order status.");
  }
}

export async function listAdminUsers(options?: {
  search?: string;
  role?: AdminUserRole | "all";
  limit?: number;
}): Promise<AdminUserSummary[]> {
  if (!hasPublicSupabaseEnv()) {
    return [];
  }

  const limit = Math.min(200, Math.max(1, options?.limit ?? 50));

  try {
    const supabase = await createClient();
    let query = supabase
      .from("user_profiles")
      .select("id, email, display_name, handle, role, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (options?.role && options.role !== "all") {
      query = query.eq("role", options.role);
    }

    const { data: profiles, error } = await query;
    if (error || !profiles || profiles.length === 0) {
      return [];
    }

    const userIds = profiles.map((p) => String(p.id));
    const [ordersRes, libraryRes] = await Promise.all([
      supabase.from("orders").select("user_id").in("user_id", userIds),
      supabase.from("library_items").select("user_id").in("user_id", userIds),
    ]);

    const orderCounts = new Map<string, number>();
    for (const row of ordersRes.data ?? []) {
      const uid = String(row.user_id);
      orderCounts.set(uid, (orderCounts.get(uid) ?? 0) + 1);
    }

    const libraryCounts = new Map<string, number>();
    for (const row of libraryRes.data ?? []) {
      const uid = String(row.user_id);
      libraryCounts.set(uid, (libraryCounts.get(uid) ?? 0) + 1);
    }

    const search = options?.search?.trim().toLowerCase() ?? "";

    return profiles
      .map((profile): AdminUserSummary => {
        const id = String(profile.id);
        return {
          id,
          email: profile.email ? String(profile.email) : null,
          displayName: profile.display_name ? String(profile.display_name) : null,
          handle: profile.handle ? String(profile.handle) : null,
          role: profile.role === "admin" ? "admin" : "user",
          orderCount: orderCounts.get(id) ?? 0,
          libraryCount: libraryCounts.get(id) ?? 0,
          createdAt: String(profile.created_at),
        };
      })
      .filter((user) => {
        if (!search) return true;
        return (
          (user.email?.toLowerCase().includes(search) ?? false) ||
          (user.displayName?.toLowerCase().includes(search) ?? false) ||
          (user.handle?.toLowerCase().includes(search) ?? false)
        );
      });
  } catch {
    return [];
  }
}

export async function updateAdminUserRole(
  targetUserId: string,
  role: AdminUserRole,
  actorAdminId: string
): Promise<void> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!targetUserId || !VALID_USER_ROLES.has(role)) {
    throw new Error("Invalid user ID or role.");
  }
  if (targetUserId === actorAdminId && role !== "admin") {
    throw new Error("You cannot demote your own administrator account.");
  }
  if (!hasServiceRoleKey()) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required to change user roles."
    );
  }

  const supabase = await getAdminWriteClient();
  const { error } = await supabase
    .from("user_profiles")
    .update({ role })
    .eq("id", targetUserId);

  if (error) {
    throw new Error(error.message || "Failed to update user role.");
  }
}

export async function listAdminReports(options?: {
  status?: ReportStatus | "all";
  limit?: number;
}): Promise<AdminReportSummary[]> {
  if (!hasPublicSupabaseEnv()) {
    return [];
  }

  const limit = Math.min(200, Math.max(1, options?.limit ?? 50));

  try {
    const supabase = await createClient();
    let query = supabase
      .from("content_reports")
      .select(
        "id, reporter_id, target_type, target_id, reason, details, status, reviewed_by, resolution_note, reviewed_at, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(limit);

    if (options?.status && options.status !== "all") {
      query = query.eq("status", options.status);
    }

    const { data: reports, error } = await query;
    if (error || !reports || reports.length === 0) {
      return [];
    }

    const reporterIds = Array.from(
      new Set(reports.map((r) => String(r.reporter_id)))
    );
    const { data: profiles } = await supabase
      .from("user_profiles")
      .select("id, email")
      .in("id", reporterIds);

    const emailMap = new Map<string, string | null>();
    for (const p of profiles ?? []) {
      emailMap.set(String(p.id), p.email ? String(p.email) : null);
    }

    return reports.map((report): AdminReportSummary => ({
      id: String(report.id),
      reporterId: String(report.reporter_id),
      reporterEmail: emailMap.get(String(report.reporter_id)) ?? null,
      targetType: report.target_type as CommunityTargetType,
      targetId: String(report.target_id),
      reason: report.reason as ReportReason,
      details: report.details ? String(report.details) : null,
      status: (VALID_REPORT_STATUSES.has(report.status as ReportStatus)
        ? report.status
        : "open") as ReportStatus,
      reviewedBy: report.reviewed_by ? String(report.reviewed_by) : null,
      resolutionNote: report.resolution_note ? String(report.resolution_note) : null,
      reviewedAt: report.reviewed_at ? String(report.reviewed_at) : null,
      createdAt: String(report.created_at),
    }));
  } catch {
    return [];
  }
}

export async function moderateContentReport(input: {
  reportId: string;
  status: ReportStatus;
  resolutionNote?: string;
  hideTarget?: boolean;
  adminUserId: string;
}): Promise<void> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!input.reportId || !VALID_REPORT_STATUSES.has(input.status)) {
    throw new Error("Invalid report ID or status.");
  }

  const supabase = await getAdminWriteClient();
  const { data: existing, error: fetchError } = await supabase
    .from("content_reports")
    .select("id, target_type, target_id")
    .eq("id", input.reportId)
    .maybeSingle();

  if (fetchError || !existing) {
    throw new Error("Content report not found.");
  }

  const { error: updateError } = await supabase
    .from("content_reports")
    .update({
      status: input.status,
      resolution_note: input.resolutionNote?.trim() || null,
      reviewed_by: input.adminUserId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", input.reportId);

  if (updateError) {
    throw new Error(updateError.message || "Failed to update content report.");
  }

  if (typeof input.hideTarget === "boolean") {
    const table =
      existing.target_type === "post"
        ? "community_posts"
        : existing.target_type === "comment"
          ? "community_comments"
          : "game_reviews";

    const { error: targetError } = await supabase
      .from(table)
      .update({ is_hidden: input.hideTarget })
      .eq("id", existing.target_id);

    if (targetError) {
      throw new Error(
        targetError.message || "Report updated, but target visibility failed."
      );
    }
  }
}

export async function listAdminReviews(options?: {
  filter?: "all" | "hidden" | "visible";
  limit?: number;
}): Promise<AdminReviewRecord[]> {
  if (!hasPublicSupabaseEnv()) {
    return [];
  }

  const limit = Math.min(200, Math.max(1, options?.limit ?? 50));

  try {
    const supabase = await createClient();
    let query = supabase
      .from("game_reviews")
      .select(
        "id, user_id, game_id, rating, title, body, verified_purchase, helpful_count, is_hidden, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(limit);

    if (options?.filter === "hidden") {
      query = query.eq("is_hidden", true);
    } else if (options?.filter === "visible") {
      query = query.eq("is_hidden", false);
    }

    const { data: reviews, error } = await query;
    if (error || !reviews || reviews.length === 0) {
      return [];
    }

    const userIds = Array.from(new Set(reviews.map((r) => String(r.user_id))));
    const [{ data: profiles }, catalog] = await Promise.all([
      supabase
        .from("user_profiles")
        .select("id, email, display_name")
        .in("id", userIds),
      getCatalogGames(),
    ]);

    const profileMap = new Map<
      string,
      { email: string | null; displayName: string | null }
    >();
    for (const p of profiles ?? []) {
      profileMap.set(String(p.id), {
        email: p.email ? String(p.email) : null,
        displayName: p.display_name ? String(p.display_name) : null,
      });
    }

    const gameTitleMap = new Map<number, string>();
    for (const g of catalog) {
      gameTitleMap.set(g.id, g.title);
    }

    return reviews.map((r): AdminReviewRecord => {
      const uid = String(r.user_id);
      const gid = Number(r.game_id);
      const profile = profileMap.get(uid);
      return {
        id: String(r.id),
        userId: uid,
        userEmail: profile?.email ?? null,
        userDisplayName: profile?.displayName ?? null,
        gameId: gid,
        gameTitle: gameTitleMap.get(gid) ?? `Game #${gid}`,
        rating: Number(r.rating ?? 0),
        title: r.title ? String(r.title) : null,
        body: String(r.body ?? ""),
        verifiedPurchase: Boolean(r.verified_purchase),
        helpfulCount: Number(r.helpful_count ?? 0),
        isHidden: Boolean(r.is_hidden),
        createdAt: String(r.created_at),
      };
    });
  } catch {
    return [];
  }
}

export async function setReviewHidden(
  reviewId: string,
  isHidden: boolean
): Promise<void> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!reviewId) {
    throw new Error("Invalid review ID.");
  }

  const supabase = await getAdminWriteClient();
  const { error } = await supabase
    .from("game_reviews")
    .update({ is_hidden: isHidden })
    .eq("id", reviewId);

  if (error) {
    throw new Error(error.message || "Failed to update review visibility.");
  }
}

export async function deleteAdminReview(reviewId: string): Promise<void> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!reviewId) {
    throw new Error("Invalid review ID.");
  }

  const supabase = await getAdminWriteClient();
  const { error } = await supabase
    .from("game_reviews")
    .delete()
    .eq("id", reviewId);

  if (error) {
    throw new Error(error.message || "Failed to delete review.");
  }
}
