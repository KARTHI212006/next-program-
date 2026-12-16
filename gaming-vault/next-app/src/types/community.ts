/** Allowed categories for `public.community_posts.category`. */
export type CommunityPostCategory =
  | "discussion"
  | "guide"
  | "showcase"
  | "question"
  | "news";

/** Allowed target entity types for reactions and moderation reports. */
export type CommunityTargetType = "post" | "comment" | "review";

/** Allowed reaction types for `public.community_reactions.reaction_type`. */
export type CommunityReactionType =
  | "upvote"
  | "like"
  | "helpful"
  | "insightful";

/** Allowed moderation report reasons for `public.content_reports.reason`. */
export type ReportReason =
  | "spam"
  | "harassment"
  | "hate_speech"
  | "spoilers"
  | "misinformation"
  | "other";

/** Lifecycle statuses for `public.content_reports.status`. */
export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

/** Notification event types aligned with `public.notifications.type`. */
export type NotificationType =
  | "order_paid"
  | "library_grant"
  | "comment_reply"
  | "post_reaction"
  | "review_helpful"
  | "report_resolved"
  | "system";

/**
 * Database-backed user review aligned with `public.game_reviews`.
 * Distinct from the static catalog seed `GameReview` in `@/types/game`.
 */
export interface GameReview {
  id: string;
  userId: string;
  gameId: number;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string | null;
  body: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  isHidden: boolean;
  authorDisplayName: string;
  authorHandle: string | null;
  authorAvatarUrl: string | null;
  viewerHasVotedHelpful?: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Community discussion/guide post aligned with `public.community_posts`. */
export interface CommunityPost {
  id: string;
  authorId: string;
  gameId: number | null;
  gameTitle?: string | null;
  title: string;
  body: string;
  category: CommunityPostCategory;
  tags: string[];
  likeCount: number;
  commentCount: number;
  isPinned: boolean;
  isLocked: boolean;
  isHidden: boolean;
  authorDisplayName: string;
  authorHandle: string | null;
  authorAvatarUrl: string | null;
  viewerHasLiked?: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Threaded comment on a community post aligned with `public.community_comments`. */
export interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  parentCommentId: string | null;
  body: string;
  isHidden: boolean;
  authorDisplayName: string;
  authorHandle: string | null;
  authorAvatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/** User notification aligned with `public.notifications`. */
export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string | null;
  metadata: Record<string, unknown> | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

/** Client-submitted payload for `POST /api/community/reports`. */
export interface ReportPayload {
  targetType: CommunityTargetType;
  targetId: string;
  reason: ReportReason;
  details?: string;
}

/** Full moderation report record aligned with `public.content_reports`. */
export interface ContentReport extends ReportPayload {
  id: string;
  reporterId: string;
  status: ReportStatus;
  reviewedBy: string | null;
  resolutionNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
