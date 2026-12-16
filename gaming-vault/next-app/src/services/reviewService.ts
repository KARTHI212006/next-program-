import { hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getGameById } from "@/services/gameService";
import { isValidUuid } from "@/services/notificationService";
import type { GameReview } from "@/types/community";

export type ReviewSortOption =
  | "recent"
  | "helpful"
  | "rating-desc"
  | "rating-asc";

export interface GameReviewListResult {
  items: GameReview[];
  viewerReview: GameReview | null;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  averageRating: number;
  verifiedCount: number;
}

interface ReviewRow {
  id: string;
  user_id: string;
  game_id: number;
  rating: number;
  title: string | null;
  body: string;
  verified_purchase: boolean;
  helpful_count: number;
  is_hidden: boolean;
  created_at: string;
  updated_at: string;
}

interface ProfileRow {
  id: string;
  display_name: string | null;
  handle: string | null;
  avatar_url: string | null;
}

function mapReviewRow(
  row: ReviewRow,
  profiles: Map<string, ProfileRow>,
  votedIds: Set<string>
): GameReview {
  const profile = profiles.get(row.user_id);
  const clampedRating = Math.min(5, Math.max(1, Math.trunc(row.rating))) as
    | 1
    | 2
    | 3
    | 4
    | 5;

  return {
    id: row.id,
    userId: row.user_id,
    gameId: Number(row.game_id),
    rating: clampedRating,
    title: row.title ?? null,
    body: row.body,
    verifiedPurchase: Boolean(row.verified_purchase),
    helpfulCount: Number(row.helpful_count ?? 0),
    isHidden: Boolean(row.is_hidden),
    authorDisplayName: profile?.display_name?.trim() || "Vault Player",
    authorHandle: profile?.handle ?? null,
    authorAvatarUrl: profile?.avatar_url ?? null,
    viewerHasVotedHelpful: votedIds.has(row.id),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function fetchProfilesMap(
  userIds: string[]
): Promise<Map<string, ProfileRow>> {
  const map = new Map<string, ProfileRow>();
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  if (uniqueIds.length === 0) return map;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("user_profiles")
      .select("id, display_name, handle, avatar_url")
      .in("id", uniqueIds);

    for (const row of (data ?? []) as ProfileRow[]) {
      map.set(row.id, row);
    }
  } catch {
    // Graceful fallback if user_profiles is unreadable
  }

  return map;
}

async function fetchViewerHelpfulVotes(
  viewerUserId: string | null | undefined,
  reviewIds: string[]
): Promise<Set<string>> {
  const set = new Set<string>();
  if (!viewerUserId || reviewIds.length === 0) return set;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("community_reactions")
      .select("target_id")
      .eq("user_id", viewerUserId)
      .eq("target_type", "review")
      .eq("reaction_type", "helpful")
      .in("target_id", reviewIds);

    for (const row of data ?? []) {
      if (row.target_id) {
        set.add(String(row.target_id));
      }
    }
  } catch {
    // Non-critical
  }

  return set;
}

/**
 * Lists paginated database-backed reviews for a game with summary rating stats.
 */
export async function listGameReviews(
  gameId: number,
  options: {
    page?: number;
    pageSize?: number;
    sort?: ReviewSortOption;
    viewerUserId?: string | null;
  } = {}
): Promise<GameReviewListResult> {
  const rawPageSize = Number.isFinite(options.pageSize)
    ? Math.trunc(options.pageSize as number)
    : 10;
  const pageSize = Math.min(50, Math.max(1, rawPageSize || 10));
  const rawPage = Number.isFinite(options.page)
    ? Math.trunc(options.page as number)
    : 1;
  const page = Math.max(1, rawPage || 1);

  if (!Number.isInteger(gameId) || gameId <= 0 || !hasPublicSupabaseEnv()) {
    return {
      items: [],
      viewerReview: null,
      total: 0,
      page: 1,
      pageSize,
      totalPages: 0,
      averageRating: 0,
      verifiedCount: 0,
    };
  }

  try {
    const supabase = await createClient();
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("game_reviews")
      .select(
        "id, user_id, game_id, rating, title, body, verified_purchase, helpful_count, is_hidden, created_at, updated_at",
        { count: "exact" }
      )
      .eq("game_id", gameId)
      .eq("is_hidden", false);

    switch (options.sort) {
      case "helpful":
        query = query
          .order("helpful_count", { ascending: false })
          .order("created_at", { ascending: false });
        break;
      case "rating-desc":
        query = query
          .order("rating", { ascending: false })
          .order("created_at", { ascending: false });
        break;
      case "rating-asc":
        query = query
          .order("rating", { ascending: true })
          .order("created_at", { ascending: false });
        break;
      case "recent":
      default:
        query = query.order("created_at", { ascending: false });
        break;
    }

    const [pagedRes, statsRes, viewerRes] = await Promise.all([
      query.range(from, to),
      supabase
        .from("game_reviews")
        .select("rating, verified_purchase")
        .eq("game_id", gameId)
        .eq("is_hidden", false),
      options.viewerUserId
        ? supabase
            .from("game_reviews")
            .select(
              "id, user_id, game_id, rating, title, body, verified_purchase, helpful_count, is_hidden, created_at, updated_at"
            )
            .eq("game_id", gameId)
            .eq("user_id", options.viewerUserId)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (pagedRes.error) {
      throw new Error(pagedRes.error.message);
    }

    const rows = (pagedRes.data ?? []) as ReviewRow[];
    const viewerRow = (viewerRes.data ?? null) as ReviewRow | null;
    const allUserIds = rows.map((r) => r.user_id);
    const allReviewIds = rows.map((r) => r.id);
    if (viewerRow) {
      allUserIds.push(viewerRow.user_id);
      allReviewIds.push(viewerRow.id);
    }

    const [profiles, votedIds] = await Promise.all([
      fetchProfilesMap(allUserIds),
      fetchViewerHelpfulVotes(options.viewerUserId, allReviewIds),
    ]);

    const statsRows = (statsRes.data ?? []) as {
      rating: number;
      verified_purchase: boolean;
    }[];
    const totalReviews = statsRows.length;
    const sumRating = statsRows.reduce((acc, r) => acc + Number(r.rating), 0);
    const verifiedCount = statsRows.filter((r) => r.verified_purchase).length;
    const averageRating =
      totalReviews > 0 ? Math.round((sumRating / totalReviews) * 10) / 10 : 0;

    const total = pagedRes.count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

    return {
      items: rows.map((row) => mapReviewRow(row, profiles, votedIds)),
      viewerReview: viewerRow
        ? mapReviewRow(viewerRow, profiles, votedIds)
        : null,
      total,
      page: totalPages === 0 ? 1 : Math.min(page, totalPages),
      pageSize,
      totalPages,
      averageRating,
      verifiedCount,
    };
  } catch {
    return {
      items: [],
      viewerReview: null,
      total: 0,
      page: 1,
      pageSize,
      totalPages: 0,
      averageRating: 0,
      verifiedCount: 0,
    };
  }
}

/**
 * Creates or updates the authenticated user's single review for a game.
 * `verified_purchase` is computed server-side by the database trigger.
 */
export async function upsertGameReview(
  userId: string,
  input: {
    gameId: number;
    rating: number;
    title?: string | null;
    body: string;
  }
): Promise<GameReview> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }

  const gameId = Number(input.gameId);
  if (!Number.isInteger(gameId) || gameId <= 0) {
    throw new Error("A valid gameId is required.");
  }

  const game = await getGameById(gameId);
  if (!game) {
    throw new Error("Referenced game was not found in the catalog.");
  }

  const rating = Number(input.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be an integer between 1 and 5.");
  }

  const body = (input.body ?? "").trim();
  if (body.length < 10 || body.length > 4000) {
    throw new Error("Review body must be between 10 and 4000 characters.");
  }

  const rawTitle = typeof input.title === "string" ? input.title.trim() : "";
  if (rawTitle.length > 120) {
    throw new Error("Review title must be 120 characters or fewer.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("game_reviews")
    .upsert(
      {
        user_id: userId,
        game_id: gameId,
        rating,
        title: rawTitle.length > 0 ? rawTitle : null,
        body,
      },
      { onConflict: "user_id,game_id" }
    )
    .select(
      "id, user_id, game_id, rating, title, body, verified_purchase, helpful_count, is_hidden, created_at, updated_at"
    )
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to save review.");
  }

  const row = data as ReviewRow;
  const profiles = await fetchProfilesMap([row.user_id]);
  const votedIds = await fetchViewerHelpfulVotes(userId, [row.id]);
  return mapReviewRow(row, profiles, votedIds);
}

/**
 * Updates an existing review owned by the authenticated user.
 */
export async function updateGameReview(
  userId: string,
  input: {
    reviewId: string;
    rating?: number;
    title?: string | null;
    body?: string;
  }
): Promise<GameReview> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!isValidUuid(input.reviewId)) {
    throw new Error("Invalid review ID.");
  }

  const updates: Record<string, unknown> = {};
  if (input.rating !== undefined) {
    const rating = Number(input.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Rating must be an integer between 1 and 5.");
    }
    updates.rating = rating;
  }
  if (input.title !== undefined) {
    const rawTitle = typeof input.title === "string" ? input.title.trim() : "";
    if (rawTitle.length > 120) {
      throw new Error("Review title must be 120 characters or fewer.");
    }
    updates.title = rawTitle.length > 0 ? rawTitle : null;
  }
  if (input.body !== undefined) {
    const body = input.body.trim();
    if (body.length < 10 || body.length > 4000) {
      throw new Error("Review body must be between 10 and 4000 characters.");
    }
    updates.body = body;
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("No review fields provided to update.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("game_reviews")
    .update(updates)
    .eq("id", input.reviewId)
    .eq("user_id", userId)
    .select(
      "id, user_id, game_id, rating, title, body, verified_purchase, helpful_count, is_hidden, created_at, updated_at"
    )
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new Error("Review not found or you do not have permission to edit it.");
  }

  const row = data as ReviewRow;
  const profiles = await fetchProfilesMap([row.user_id]);
  const votedIds = await fetchViewerHelpfulVotes(userId, [row.id]);
  return mapReviewRow(row, profiles, votedIds);
}

/**
 * Deletes a review owned by the authenticated user.
 */
export async function deleteGameReview(
  userId: string,
  reviewId: string
): Promise<boolean> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!isValidUuid(reviewId)) {
    throw new Error("Invalid review ID.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("game_reviews")
    .delete()
    .eq("id", reviewId)
    .eq("user_id", userId)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  return (data?.length ?? 0) > 0;
}
