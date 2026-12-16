"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CornerDownRight,
  Flag,
  Heart,
  Loader2,
  Lock,
  MessageSquare,
  Pin,
  Send,
  Trash2,
} from "lucide-react";
import type {
  CommunityComment,
  CommunityPost,
  CommunityTargetType,
  ReportReason,
} from "@/types/community";

interface PostDetailClientProps {
  initialPost: CommunityPost;
  initialComments: CommunityComment[];
  currentUserId: string | null;
}

const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "spam", label: "Spam or advertising" },
  { value: "harassment", label: "Harassment or abuse" },
  { value: "hate_speech", label: "Hate speech" },
  { value: "spoilers", label: "Unmarked spoilers" },
  { value: "misinformation", label: "Misinformation" },
  { value: "other", label: "Other" },
];

export function PostDetailClient({
  initialPost,
  initialComments,
  currentUserId,
}: PostDetailClientProps) {
  const router = useRouter();
  const [post, setPost] = useState<CommunityPost>(initialPost);
  const [comments, setComments] = useState<CommunityComment[]>(initialComments);
  const [commentBody, setCommentBody] = useState("");
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Report modal state
  const [reportTarget, setReportTarget] = useState<{
    type: CommunityTargetType;
    id: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  const { topLevel, repliesByParent } = useMemo(() => {
    const top: CommunityComment[] = [];
    const byParent = new Map<string, CommunityComment[]>();

    for (const c of comments) {
      if (!c.parentCommentId) {
        top.push(c);
      } else {
        const list = byParent.get(c.parentCommentId) ?? [];
        list.push(c);
        byParent.set(c.parentCommentId, list);
      }
    }
    return { topLevel: top, repliesByParent: byParent };
  }, [comments]);

  async function handleToggleLike() {
    if (!currentUserId) {
      setError("Please sign in to react to this post.");
      return;
    }

    try {
      const res = await fetch("/api/community/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: "post",
          targetId: post.id,
          reactionType: "upvote",
        }),
      });
      const json = (await res.json()) as {
        active?: boolean;
        count?: number;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to update reaction.");
      }

      setPost((prev) => ({
        ...prev,
        likeCount: json.count ?? prev.likeCount,
        viewerHasLiked: Boolean(json.active),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not toggle reaction."
      );
    }
  }

  async function handleDeletePost() {
    setError(null);
    try {
      const res = await fetch(
        `/api/community/posts?postId=${encodeURIComponent(post.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        throw new Error(json.error ?? "Failed to delete post.");
      }
      router.push("/community");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post.");
    }
  }

  async function handleCreateComment(
    e: React.FormEvent,
    parentCommentId: string | null
  ) {
    e.preventDefault();
    const text = parentCommentId ? replyBody : commentBody;
    if (!text.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/community/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId: post.id,
          body: text,
          parentCommentId,
        }),
      });
      const json = (await res.json()) as {
        comment?: CommunityComment;
        error?: string;
      };
      if (!res.ok || !json.comment) {
        throw new Error(json.error ?? "Failed to post comment.");
      }

      setComments((prev) => [...prev, json.comment as CommunityComment]);
      setPost((prev) => ({ ...prev, commentCount: prev.commentCount + 1 }));
      if (parentCommentId) {
        setReplyToId(null);
        setReplyBody("");
      } else {
        setCommentBody("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId: string) {
    setError(null);
    try {
      const res = await fetch(
        `/api/community/comments?commentId=${encodeURIComponent(commentId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        throw new Error(json.error ?? "Failed to delete comment.");
      }
      setComments((prev) =>
        prev.filter((c) => c.id !== commentId && c.parentCommentId !== commentId)
      );
      setPost((prev) => ({
        ...prev,
        commentCount: Math.max(0, prev.commentCount - 1),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete comment."
      );
    }
  }

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportTarget) return;
    setReportStatus(null);
    try {
      const res = await fetch("/api/community/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: reportTarget.type,
          targetId: reportTarget.id,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to submit report.");
      }
      setReportStatus("Report submitted for moderation review.");
      setTimeout(() => {
        setReportTarget(null);
        setReportDetails("");
        setReportStatus(null);
      }, 1200);
    } catch (err) {
      setReportStatus(
        err instanceof Error ? err.message : "Failed to submit report."
      );
    }
  }

  return (
    <div className="space-y-8">
      {/* Post Card */}
      <article className="rounded-2xl border border-[#262936] bg-[#14151b] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-[#547cff]/15 px-2.5 py-0.5 font-semibold uppercase tracking-wide text-[#547cff]">
            {post.category}
          </span>
          {post.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-medium text-amber-300">
              <Pin className="h-3 w-3" />
              Pinned
            </span>
          )}
          {post.isLocked && (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-700/40 px-2.5 py-0.5 font-medium text-zinc-300">
              <Lock className="h-3 w-3" />
              Locked
            </span>
          )}
          {post.gameId && post.gameTitle && (
            <Link
              href={`/games/${post.gameId}`}
              className="rounded-full border border-[#262936] bg-[#1c1e26] px-2.5 py-0.5 text-zinc-300 hover:border-[#547cff]"
            >
              {post.gameTitle}
            </Link>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-[#f5f5f5] sm:text-3xl">
          {post.title}
        </h1>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
          <span className="font-semibold text-[#f5f5f5]">
            {post.authorDisplayName}
          </span>
          {post.authorHandle && <span>@{post.authorHandle}</span>}
          <span>·</span>
          <span>
            {new Date(post.createdAt).toLocaleDateString("en-IN", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>

        <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-zinc-200 sm:text-base">
          {post.body}
        </div>

        {post.tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#1c1e26] px-2.5 py-1 text-xs text-zinc-400"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#262936] pt-4">
          <button
            type="button"
            onClick={handleToggleLike}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              post.viewerHasLiked
                ? "border-[#547cff] bg-[#547cff]/15 text-[#547cff]"
                : "border-[#262936] bg-[#1c1e26] text-zinc-300 hover:border-zinc-500"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${post.viewerHasLiked ? "fill-[#547cff]" : ""}`}
            />
            Upvote ({post.likeCount})
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
            <MessageSquare className="h-4 w-4" />
            {post.commentCount}{" "}
            {post.commentCount === 1 ? "Comment" : "Comments"}
          </span>

          <div className="ml-auto flex items-center gap-2">
            {currentUserId && currentUserId !== post.authorId && (
              <button
                type="button"
                onClick={() => setReportTarget({ type: "post", id: post.id })}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 hover:text-[#e63946]"
              >
                <Flag className="h-3.5 w-3.5" />
                Report
              </button>
            )}
            {currentUserId === post.authorId && (
              <button
                type="button"
                onClick={handleDeletePost}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e63946]/40 px-3 py-1.5 text-xs font-medium text-[#e63946] hover:bg-[#e63946]/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Post
              </button>
            )}
          </div>
        </div>
      </article>

      {error && (
        <div className="rounded-xl border border-[#e63946]/40 bg-[#e63946]/10 px-4 py-3 text-sm text-[#e63946]">
          {error}
        </div>
      )}

      {/* Comment Composer */}
      <section className="rounded-2xl border border-[#262936] bg-[#14151b] p-6">
        <h2 className="mb-4 text-lg font-bold text-[#f5f5f5]">
          Comments ({comments.length})
        </h2>

        {post.isLocked ? (
          <div className="mb-6 rounded-xl border border-[#262936] bg-[#1c1e26] p-4 text-xs text-zinc-400">
            This thread is locked. New comments are disabled.
          </div>
        ) : currentUserId ? (
          <form
            onSubmit={(e) => handleCreateComment(e, null)}
            className="mb-6 space-y-3"
          >
            <textarea
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              rows={3}
              required
              maxLength={3000}
              placeholder="Add to the discussion..."
              className="w-full rounded-xl border border-[#262936] bg-[#08090d] px-3.5 py-2.5 text-sm text-[#f5f5f5] placeholder-zinc-500 focus:border-[#547cff] focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#547cff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4368e6] disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                Post Comment
              </button>
            </div>
          </form>
        ) : (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-[#262936] bg-[#1c1e26] p-4">
            <span className="text-xs text-zinc-400">
              Sign in to join the conversation.
            </span>
            <Link
              href={`/login?redirectTo=${encodeURIComponent(`/community/${post.id}`)}`}
              className="rounded-lg bg-[#547cff] px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              Sign in
            </Link>
          </div>
        )}

        {/* Threaded Comments */}
        {topLevel.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-500">
            No comments yet. Start the discussion above!
          </p>
        ) : (
          <div className="space-y-4">
            {topLevel.map((comment) => {
              const replies = repliesByParent.get(comment.id) ?? [];
              return (
                <div
                  key={comment.id}
                  className="rounded-xl border border-[#262936] bg-[#1c1e26]/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#f5f5f5]">
                        {comment.authorDisplayName}
                      </span>
                      <span className="text-zinc-500">
                        {new Date(comment.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!post.isLocked && currentUserId && (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyToId(
                              replyToId === comment.id ? null : comment.id
                            );
                            setReplyBody("");
                          }}
                          className="text-xs text-[#547cff] hover:underline"
                        >
                          Reply
                        </button>
                      )}
                      {currentUserId && currentUserId !== comment.authorId && (
                        <button
                          type="button"
                          onClick={() =>
                            setReportTarget({ type: "comment", id: comment.id })
                          }
                          className="text-zinc-500 hover:text-[#e63946]"
                          aria-label="Report comment"
                        >
                          <Flag className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {currentUserId === comment.authorId && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-zinc-500 hover:text-[#e63946]"
                          aria-label="Delete comment"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="mt-2 whitespace-pre-line text-sm text-zinc-200">
                    {comment.body}
                  </p>

                  {/* Reply form */}
                  {replyToId === comment.id && currentUserId && (
                    <form
                      onSubmit={(e) => handleCreateComment(e, comment.id)}
                      className="mt-3 space-y-2 border-t border-[#262936] pt-3"
                    >
                      <textarea
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        rows={2}
                        required
                        maxLength={3000}
                        placeholder={`Reply to ${comment.authorDisplayName}...`}
                        className="w-full rounded-lg border border-[#262936] bg-[#08090d] px-3 py-2 text-xs text-[#f5f5f5] focus:border-[#547cff] focus:outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setReplyToId(null)}
                          className="rounded-lg border border-[#262936] px-3 py-1 text-xs text-zinc-400"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="rounded-lg bg-[#547cff] px-3 py-1 text-xs font-semibold text-white"
                        >
                          Send Reply
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Nested Replies */}
                  {replies.length > 0 && (
                    <div className="mt-4 space-y-3 border-l-2 border-[#262936] pl-4">
                      {replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="rounded-lg bg-[#08090d]/70 p-3"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-1.5">
                              <CornerDownRight className="h-3 w-3 text-zinc-500" />
                              <span className="font-semibold text-[#f5f5f5]">
                                {reply.authorDisplayName}
                              </span>
                              <span className="text-zinc-500">
                                {new Date(reply.createdAt).toLocaleDateString(
                                  "en-IN",
                                  { month: "short", day: "numeric" }
                                )}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {currentUserId &&
                                currentUserId !== reply.authorId && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setReportTarget({
                                        type: "comment",
                                        id: reply.id,
                                      })
                                    }
                                    className="text-zinc-500 hover:text-[#e63946]"
                                  >
                                    <Flag className="h-3 w-3" />
                                  </button>
                                )}
                              {currentUserId === reply.authorId && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(reply.id)}
                                  className="text-zinc-500 hover:text-[#e63946]"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="mt-1.5 whitespace-pre-line text-sm text-zinc-300">
                            {reply.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Report Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md rounded-2xl border border-[#262936] bg-[#14151b] p-6"
          >
            <h3 className="text-lg font-bold text-[#f5f5f5]">
              Report {reportTarget.type}
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              Let our moderators know what is wrong with this content.
            </p>

            <div className="mt-4 space-y-3">
              <select
                value={reportReason}
                onChange={(e) =>
                  setReportReason(e.target.value as ReportReason)
                }
                className="w-full rounded-lg border border-[#262936] bg-[#08090d] px-3 py-2 text-sm text-[#f5f5f5]"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <textarea
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="Additional details (optional)"
                className="w-full rounded-lg border border-[#262936] bg-[#08090d] px-3 py-2 text-sm text-[#f5f5f5] placeholder-zinc-500"
              />
            </div>

            {reportStatus && (
              <p className="mt-3 text-xs text-zinc-300">{reportStatus}</p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setReportTarget(null);
                  setReportStatus(null);
                }}
                className="rounded-lg border border-[#262936] px-4 py-2 text-xs font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#e63946] px-4 py-2 text-xs font-semibold text-white"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
