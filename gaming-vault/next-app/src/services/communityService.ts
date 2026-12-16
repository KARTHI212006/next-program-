import { hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getGameById, getGamesByIds } from "@/services/gameService";
import {
  createNotificationSafe,
  isValidUuid,
} from "@/services/notificationService";
import type {
  CommunityComment,
  CommunityPost,
  CommunityPostCategory,
  CommunityReactionType,
  CommunityTargetType,
  ContentReport,
  ReportPayload,
  ReportReason,
} from "@/types/community";

export const VALID_CATEGORIES = new Set<CommunityPostCategory>([
  "discussion",
  "guide",
  "showcase",
  "question",
  "news",
]);

export const VALID_TARGET_TYPES = new Set<CommunityTargetType>([
  "post",
  "comment",
  "review",
]);

export const VALID_REACTION_TYPES = new Set<CommunityReactionType>([
  "upvote",
  "like",
  "helpful",
  "insightful",
]);

export const VALID_REPORT_REASONS = new Set<ReportReason>([
  "spam",
  "harassment",
  "hate_speech",
  "spoilers",
  "misinformation",
  "other",
]);

export interface CommunityPostListResult {
  items: CommunityPost[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CommunityCommentListResult {
  items: CommunityComment[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface PostRow {
  id: string;
  author_id: string;
  game_id: number | null;
  title: string;
  body: string;
  category: CommunityPostCategory;
  tags: string[];
  like_count: number;
  comment_count: number;
  is_pinned: boolean;
  is_locked: boolean;
  is_hidden: boolean;
  created_at: string;
  updated_at: string;
}

interface CommentRow {
  id: string;
  post_id: string;
  author_id: string;
  parent_comment_id: string | null;
  body: string;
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

interface ReportRow {
  id: string;
  reporter_id: string;
  target_type: CommunityTargetType;
  target_id: string;
  reason: ReportReason;
  details: string | null;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  reviewed_by: string | null;
  resolution_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

function sanitizeSearchTerm(raw?: string): string {
  if (!raw) return "";
  return raw.replace(/[,%()]/g, " ").trim().slice(0, 100);
}

function normalizeTags(rawTags?: string[]): string[] {
  if (!Array.isArray(rawTags)) return [];
  const cleaned = rawTags
    .map((t) =>
      String(t)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "")
        .slice(0, 24)
    )
    .filter(Boolean);
  return Array.from(new Set(cleaned)).slice(0, 5);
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
    // Graceful fallback
  }

  return map;
}

async function fetchViewerLikedPostIds(
  viewerUserId: string | null | undefined,
  postIds: string[]
): Promise<Set<string>> {
  const set = new Set<string>();
  if (!viewerUserId || postIds.length === 0) return set;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("community_reactions")
      .select("target_id")
      .eq("user_id", viewerUserId)
      .eq("target_type", "post")
      .in("target_id", postIds);

    for (const row of data ?? []) {
      if (row.target_id) set.add(String(row.target_id));
    }
  } catch {
    // Non-critical
  }

  return set;
}

function mapPostRow(
  row: PostRow,
  profiles: Map<string, ProfileRow>,
  gameTitles: Map<number, string>,
  likedPostIds: Set<string>
): CommunityPost {
  const profile = profiles.get(row.author_id);
  const numericGameId = row.game_id !== null ? Number(row.game_id) : null;

  return {
    id: row.id,
    authorId: row.author_id,
    gameId: numericGameId,
    gameTitle:
      numericGameId !== null ? (gameTitles.get(numericGameId) ?? null) : null,
    title: row.title,
    body: row.body,
    category: row.category,
    tags: Array.isArray(row.tags) ? row.tags : [],
    likeCount: Number(row.like_count ?? 0),
    commentCount: Number(row.comment_count ?? 0),
    isPinned: Boolean(row.is_pinned),
    isLocked: Boolean(row.is_locked),
    isHidden: Boolean(row.is_hidden),
    authorDisplayName: profile?.display_name?.trim() || "Vault Member",
    authorHandle: profile?.handle ?? null,
    authorAvatarUrl: profile?.avatar_url ?? null,
    viewerHasLiked: likedPostIds.has(row.id),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCommentRow(
  row: CommentRow,
  profiles: Map<string, ProfileRow>
): CommunityComment {
  const profile = profiles.get(row.author_id);
  return {
    id: row.id,
    postId: row.post_id,
    authorId: row.author_id,
    parentCommentId: row.parent_comment_id ?? null,
    body: row.body,
    isHidden: Boolean(row.is_hidden),
    authorDisplayName: profile?.display_name?.trim() || "Vault Member",
    authorHandle: profile?.handle ?? null,
    authorAvatarUrl: profile?.avatar_url ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Lists paginated and searchable community posts.
 */
export async function listCommunityPosts(
  options: {
    page?: number;
    pageSize?: number;
    category?: string | null;
    search?: string;
    gameId?: number | null;
    sort?: "recent" | "popular";
    viewerUserId?: string | null;
  } = {}
): Promise<CommunityPostListResult> {
  const rawPageSize = Number.isFinite(options.pageSize)
    ? Math.trunc(options.pageSize as number)
    : 12;
  const pageSize = Math.min(50, Math.max(1, rawPageSize || 12));
  const rawPage = Number.isFinite(options.page)
    ? Math.trunc(options.page as number)
    : 1;
  const page = Math.max(1, rawPage || 1);

  if (!hasPublicSupabaseEnv()) {
    return { items: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }

  try {
    const supabase = await createClient();
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("community_posts")
      .select(
        "id, author_id, game_id, title, body, category, tags, like_count, comment_count, is_pinned, is_locked, is_hidden, created_at, updated_at",
        { count: "exact" }
      )
      .eq("is_hidden", false);

    if (
      options.category &&
      options.category !== "all" &&
      VALID_CATEGORIES.has(options.category as CommunityPostCategory)
    ) {
      query = query.eq("category", options.category);
    }

    if (
      typeof options.gameId === "number" &&
      Number.isInteger(options.gameId) &&
      options.gameId > 0
    ) {
      query = query.eq("game_id", options.gameId);
    }

    const search = sanitizeSearchTerm(options.search);
    if (search.length > 0) {
      query = query.or(`title.ilike.%${search}%,body.ilike.%${search}%`);
    }

    if (options.sort === "popular") {
      query = query
        .order("is_pinned", { ascending: false })
        .order("like_count", { ascending: false })
        .order("created_at", { ascending: false });
    } else {
      query = query
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false });
    }

    const { data, count, error } = await query.range(from, to);
    if (error) {
      throw new Error(error.message);
    }

    const rows = (data ?? []) as PostRow[];
    const gameIds = Array.from(
      new Set(
        rows
          .map((r) => (r.game_id !== null ? Number(r.game_id) : null))
          .filter((id): id is number => id !== null && id > 0)
      )
    );

    const [profiles, games, likedPostIds] = await Promise.all([
      fetchProfilesMap(rows.map((r) => r.author_id)),
      getGamesByIds(gameIds),
      fetchViewerLikedPostIds(
        options.viewerUserId,
        rows.map((r) => r.id)
      ),
    ]);

    const gameTitles = new Map(games.map((g) => [g.id, g.title]));
    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

    return {
      items: rows.map((row) =>
        mapPostRow(row, profiles, gameTitles, likedPostIds)
      ),
      total,
      page: totalPages === 0 ? 1 : Math.min(page, totalPages),
      pageSize,
      totalPages,
    };
  } catch {
    return { items: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }
}

/**
 * Fetches a single community post by UUID.
 */
export async function getCommunityPostById(
  postId: string,
  viewerUserId?: string | null
): Promise<CommunityPost | null> {
  if (!hasPublicSupabaseEnv() || !isValidUuid(postId)) {
    return null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("community_posts")
      .select(
        "id, author_id, game_id, title, body, category, tags, like_count, comment_count, is_pinned, is_locked, is_hidden, created_at, updated_at"
      )
      .eq("id", postId)
      .eq("is_hidden", false)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    const row = data as PostRow;
    const gameIds =
      row.game_id !== null && Number(row.game_id) > 0
        ? [Number(row.game_id)]
        : [];

    const [profiles, games, likedPostIds] = await Promise.all([
      fetchProfilesMap([row.author_id]),
      getGamesByIds(gameIds),
      fetchViewerLikedPostIds(viewerUserId, [row.id]),
    ]);

    const gameTitles = new Map(games.map((g) => [g.id, g.title]));
    return mapPostRow(row, profiles, gameTitles, likedPostIds);
  } catch {
    return null;
  }
}

/**
 * Creates a new community post.
 */
export async function createCommunityPost(
  userId: string,
  input: {
    title: string;
    body: string;
    category?: CommunityPostCategory;
    gameId?: number | null;
    tags?: string[];
  }
): Promise<CommunityPost> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }

  const title = (input.title ?? "").trim();
  if (title.length < 3 || title.length > 160) {
    throw new Error("Post title must be between 3 and 160 characters.");
  }

  const body = (input.body ?? "").trim();
  if (body.length < 10 || body.length > 10000) {
    throw new Error("Post body must be between 10 and 10,000 characters.");
  }

  const category = input.category ?? "discussion";
  if (!VALID_CATEGORIES.has(category)) {
    throw new Error("Invalid post category.");
  }

  let gameId: number | null = null;
  if (input.gameId !== undefined && input.gameId !== null) {
    const parsed = Number(input.gameId);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      throw new Error("Invalid gameId.");
    }
    const game = await getGameById(parsed);
    if (!game) {
      throw new Error("Selected game was not found in the catalog.");
    }
    gameId = parsed;
  }

  const tags = normalizeTags(input.tags);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("community_posts")
    .insert({
      author_id: userId,
      game_id: gameId,
      title,
      body,
      category,
      tags,
    })
    .select(
      "id, author_id, game_id, title, body, category, tags, like_count, comment_count, is_pinned, is_locked, is_hidden, created_at, updated_at"
    )
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to create post.");
  }

  const row = data as PostRow;
  const [profiles, games] = await Promise.all([
    fetchProfilesMap([row.author_id]),
    gameId ? getGamesByIds([gameId]) : Promise.resolve([]),
  ]);
  const gameTitles = new Map(games.map((g) => [g.id, g.title]));
  return mapPostRow(row, profiles, gameTitles, new Set());
}

/**
 * Updates a community post owned by the user.
 */
export async function updateCommunityPost(
  userId: string,
  input: {
    postId: string;
    title?: string;
    body?: string;
    category?: CommunityPostCategory;
    tags?: string[];
  }
): Promise<CommunityPost> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!isValidUuid(input.postId)) {
    throw new Error("Invalid post ID.");
  }

  const updates: Record<string, unknown> = {};
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (title.length < 3 || title.length > 160) {
      throw new Error("Post title must be between 3 and 160 characters.");
    }
    updates.title = title;
  }
  if (input.body !== undefined) {
    const body = input.body.trim();
    if (body.length < 10 || body.length > 10000) {
      throw new Error("Post body must be between 10 and 10,000 characters.");
    }
    updates.body = body;
  }
  if (input.category !== undefined) {
    if (!VALID_CATEGORIES.has(input.category)) {
      throw new Error("Invalid post category.");
    }
    updates.category = input.category;
  }
  if (input.tags !== undefined) {
    updates.tags = normalizeTags(input.tags);
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("No post fields provided to update.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("community_posts")
    .update(updates)
    .eq("id", input.postId)
    .eq("author_id", userId)
    .select(
      "id, author_id, game_id, title, body, category, tags, like_count, comment_count, is_pinned, is_locked, is_hidden, created_at, updated_at"
    )
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new Error("Post not found or you do not have permission to edit it.");
  }

  const row = data as PostRow;
  const gameIds = row.game_id ? [Number(row.game_id)] : [];
  const [profiles, games, likedPostIds] = await Promise.all([
    fetchProfilesMap([row.author_id]),
    getGamesByIds(gameIds),
    fetchViewerLikedPostIds(userId, [row.id]),
  ]);
  const gameTitles = new Map(games.map((g) => [g.id, g.title]));
  return mapPostRow(row, profiles, gameTitles, likedPostIds);
}

/**
 * Deletes a community post owned by the user.
 */
export async function deleteCommunityPost(
  userId: string,
  postId: string
): Promise<boolean> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!isValidUuid(postId)) {
    throw new Error("Invalid post ID.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("community_posts")
    .delete()
    .eq("id", postId)
    .eq("author_id", userId)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  return (data?.length ?? 0) > 0;
}

/**
 * Lists paginated comments for a community post (including nested replies via parentCommentId).
 */
export async function listPostComments(
  postId: string,
  options: { page?: number; pageSize?: number } = {}
): Promise<CommunityCommentListResult> {
  const rawPageSize = Number.isFinite(options.pageSize)
    ? Math.trunc(options.pageSize as number)
    : 50;
  const pageSize = Math.min(100, Math.max(1, rawPageSize || 50));
  const rawPage = Number.isFinite(options.page)
    ? Math.trunc(options.page as number)
    : 1;
  const page = Math.max(1, rawPage || 1);

  if (!hasPublicSupabaseEnv() || !isValidUuid(postId)) {
    return { items: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }

  try {
    const supabase = await createClient();
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, count, error } = await supabase
      .from("community_comments")
      .select(
        "id, post_id, author_id, parent_comment_id, body, is_hidden, created_at, updated_at",
        { count: "exact" }
      )
      .eq("post_id", postId)
      .eq("is_hidden", false)
      .order("created_at", { ascending: true })
      .range(from, to);

    if (error) {
      throw new Error(error.message);
    }

    const rows = (data ?? []) as CommentRow[];
    const profiles = await fetchProfilesMap(rows.map((r) => r.author_id));
    const total = count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

    return {
      items: rows.map((r) => mapCommentRow(r, profiles)),
      total,
      page: totalPages === 0 ? 1 : Math.min(page, totalPages),
      pageSize,
      totalPages,
    };
  } catch {
    return { items: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }
}

/**
 * Creates a comment or threaded reply on an open community post.
 */
export async function createPostComment(
  userId: string,
  input: { postId: string; body: string; parentCommentId?: string | null }
): Promise<CommunityComment> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!isValidUuid(input.postId)) {
    throw new Error("Invalid post ID.");
  }

  const body = (input.body ?? "").trim();
  if (body.length < 1 || body.length > 3000) {
    throw new Error("Comment must be between 1 and 3000 characters.");
  }

  const supabase = await createClient();
  const { data: postRow, error: postError } = await supabase
    .from("community_posts")
    .select("id, author_id, title, is_locked, is_hidden")
    .eq("id", input.postId)
    .maybeSingle();

  if (postError || !postRow) {
    throw new Error("Community post not found.");
  }
  if (postRow.is_hidden) {
    throw new Error("Cannot comment on a hidden post.");
  }
  if (postRow.is_locked) {
    throw new Error("This discussion is locked and no longer accepts comments.");
  }

  let parentCommentId: string | null = null;
  let parentAuthorId: string | null = null;
  if (input.parentCommentId) {
    if (!isValidUuid(input.parentCommentId)) {
      throw new Error("Invalid parent comment ID.");
    }
    const { data: parentRow } = await supabase
      .from("community_comments")
      .select("id, post_id, author_id")
      .eq("id", input.parentCommentId)
      .maybeSingle();

    if (!parentRow || parentRow.post_id !== input.postId) {
      throw new Error("Parent comment does not belong to this post.");
    }
    parentCommentId = parentRow.id;
    parentAuthorId = parentRow.author_id;
  }

  const { data, error } = await supabase
    .from("community_comments")
    .insert({
      post_id: input.postId,
      author_id: userId,
      parent_comment_id: parentCommentId,
      body,
    })
    .select(
      "id, post_id, author_id, parent_comment_id, body, is_hidden, created_at, updated_at"
    )
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to post comment.");
  }

  const row = data as CommentRow;
  const profiles = await fetchProfilesMap([row.author_id]);

  // Notify parent comment author or post author (skipping self-notifications)
  const recipientId =
    parentAuthorId && parentAuthorId !== userId
      ? parentAuthorId
      : postRow.author_id !== userId
        ? postRow.author_id
        : null;

  if (recipientId) {
    await createNotificationSafe({
      userId: recipientId,
      type: "comment_reply",
      title: parentAuthorId
        ? "New reply to your comment"
        : "New comment on your post",
      body: `${postRow.title}: "${body.slice(0, 100)}"`,
      link: `/community/${input.postId}`,
      metadata: { postId: input.postId, commentId: row.id },
    });
  }

  return mapCommentRow(row, profiles);
}

/**
 * Deletes a comment owned by the authenticated user.
 */
export async function deletePostComment(
  userId: string,
  commentId: string
): Promise<boolean> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!isValidUuid(commentId)) {
    throw new Error("Invalid comment ID.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("community_comments")
    .delete()
    .eq("id", commentId)
    .eq("author_id", userId)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  return (data?.length ?? 0) > 0;
}

/**
 * Toggles a reaction on a post, comment, or review and returns the updated state.
 */
export async function toggleCommunityReaction(
  userId: string,
  input: {
    targetType: CommunityTargetType;
    targetId: string;
    reactionType?: CommunityReactionType;
  }
): Promise<{
  active: boolean;
  reactionType: CommunityReactionType;
  count: number;
}> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!VALID_TARGET_TYPES.has(input.targetType)) {
    throw new Error("Invalid reaction targetType.");
  }
  if (!isValidUuid(input.targetId)) {
    throw new Error("Invalid targetId.");
  }

  const reactionType: CommunityReactionType =
    input.reactionType ??
    (input.targetType === "review" ? "helpful" : "upvote");
  if (!VALID_REACTION_TYPES.has(reactionType)) {
    throw new Error("Invalid reactionType.");
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("community_reactions")
    .select("id")
    .eq("user_id", userId)
    .eq("target_type", input.targetType)
    .eq("target_id", input.targetId)
    .eq("reaction_type", reactionType)
    .maybeSingle();

  let active = false;
  if (existing?.id) {
    const { error } = await supabase
      .from("community_reactions")
      .delete()
      .eq("id", existing.id)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    active = false;
  } else {
    const { error } = await supabase.from("community_reactions").insert({
      user_id: userId,
      target_type: input.targetType,
      target_id: input.targetId,
      reaction_type: reactionType,
    });
    if (error) throw new Error(error.message);
    active = true;
  }

  let count = 0;
  if (input.targetType === "post") {
    const { data: post } = await supabase
      .from("community_posts")
      .select("like_count, author_id, title")
      .eq("id", input.targetId)
      .maybeSingle();
    count = Number(post?.like_count ?? 0);

    if (active && post?.author_id && post.author_id !== userId) {
      await createNotificationSafe({
        userId: post.author_id,
        type: "post_reaction",
        title: "Your post received a reaction",
        body: post.title,
        link: `/community/${input.targetId}`,
        metadata: { postId: input.targetId, reactionType },
      });
    }
  } else if (input.targetType === "review") {
    const { data: review } = await supabase
      .from("game_reviews")
      .select("helpful_count, user_id, game_id")
      .eq("id", input.targetId)
      .maybeSingle();
    count = Number(review?.helpful_count ?? 0);

    if (active && review?.user_id && review.user_id !== userId) {
      await createNotificationSafe({
        userId: review.user_id,
        type: "review_helpful",
        title: "Someone found your review helpful",
        link: `/games/${review.game_id}`,
        metadata: { reviewId: input.targetId, gameId: review.game_id },
      });
    }
  } else {
    const { count: reactionCount } = await supabase
      .from("community_reactions")
      .select("id", { count: "exact", head: true })
      .eq("target_type", "comment")
      .eq("target_id", input.targetId);
    count = reactionCount ?? 0;
  }

  return { active, reactionType, count };
}

/**
 * Submits a moderation report against a post, comment, or review.
 */
export async function submitContentReport(
  userId: string,
  payload: ReportPayload
): Promise<ContentReport> {
  if (!hasPublicSupabaseEnv()) {
    throw new Error("Supabase environment is not configured.");
  }
  if (!VALID_TARGET_TYPES.has(payload.targetType)) {
    throw new Error("Invalid targetType.");
  }
  if (!isValidUuid(payload.targetId)) {
    throw new Error("Invalid targetId.");
  }
  if (!VALID_REPORT_REASONS.has(payload.reason)) {
    throw new Error("Invalid report reason.");
  }

  const details =
    typeof payload.details === "string" ? payload.details.trim() : "";
  if (details.length > 1000) {
    throw new Error("Report details must be 1000 characters or fewer.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("content_reports")
    .insert({
      reporter_id: userId,
      target_type: payload.targetType,
      target_id: payload.targetId,
      reason: payload.reason,
      details: details.length > 0 ? details : null,
    })
    .select(
      "id, reporter_id, target_type, target_id, reason, details, status, reviewed_by, resolution_note, reviewed_at, created_at, updated_at"
    )
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already reported this content.");
    }
    throw new Error(error.message);
  }

  const row = data as ReportRow;
  return {
    id: row.id,
    reporterId: row.reporter_id,
    targetType: row.target_type,
    targetId: row.target_id,
    reason: row.reason,
    details: row.details ?? undefined,
    status: row.status,
    reviewedBy: row.reviewed_by ?? null,
    resolutionNote: row.resolution_note ?? null,
    reviewedAt: row.reviewed_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
