"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Flag,
  Loader2,
  MessageSquarePlus,
  Star,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import type { GameReview, ReportReason } from "@/types/community";

interface GameReviewsResponse {
  items: GameReview[];
  viewerReview: GameReview | null;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  averageRating: number;
  verifiedCount: number;
}

interface GameReviewsSectionProps {
  gameId: number;
  gameTitle?: string;
  currentUserId?: string | null;
  initialData?: GameReviewsResponse;
}

const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "spam", label: "Spam or advertising" },
  { value: "harassment", label: "Harassment or abuse" },
  { value: "hate_speech", label: "Hate speech" },
  { value: "spoilers", label: "Unmarked spoilers" },
  { value: "misinformation", label: "Misinformation" },
  { value: "other", label: "Other" },
];

export function GameReviewsSection({
  gameId,
  gameTitle,
  currentUserId = null,
  initialData,
}: GameReviewsSectionProps) {
  const [data, setData] = useState<GameReviewsResponse>(
    initialData ?? {
      items: [],
      viewerReview: null,
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 0,
      averageRating: 0,
      verifiedCount: 0,
    }
  );
  const [sort, setSort] = useState<
    "recent" | "helpful" | "rating-desc" | "rating-asc"
  >("recent");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);

  // Composer state
  const [rating, setRating] = useState<number>(
    initialData?.viewerReview?.rating ?? 5
  );
  const [title, setTitle] = useState<string>(
    initialData?.viewerReview?.title ?? ""
  );
  const [body, setBody] = useState<string>(
    initialData?.viewerReview?.body ?? ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Report modal state
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  const loadReviews = useCallback(
    async (targetPage: number, targetSort: typeof sort) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/reviews?gameId=${gameId}&page=${targetPage}&pageSize=10&sort=${targetSort}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          throw new Error("Failed to load player reviews.");
        }
        const json = (await res.json()) as GameReviewsResponse;
        setData(json);
        if (json.viewerReview) {
          setRating(json.viewerReview.rating);
          setTitle(json.viewerReview.title ?? "");
          setBody(json.viewerReview.body);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load reviews."
        );
      } finally {
        setLoading(false);
      }
    },
    [gameId]
  );

  useEffect(() => {
    if (!initialData || page !== 1 || sort !== "recent") {
      void loadReviews(page, sort);
    }
  }, [initialData, page, sort, loadReviews]);

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, rating, title, body }),
      });
      const json = (await res.json()) as {
        review?: GameReview;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to publish review.");
      }
      setFeedback(
        data.viewerReview
          ? "Your review has been updated."
          : "Your review has been published."
      );
      await loadReviews(1, sort);
      setPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save review.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteOwnReview() {
    if (!data.viewerReview) return;
    setDeleting(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/reviews?reviewId=${encodeURIComponent(data.viewerReview.id)}`,
        { method: "DELETE" }
      );
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to delete review.");
      }
      setRating(5);
      setTitle("");
      setBody("");
      setFeedback("Your review has been removed.");
      await loadReviews(1, sort);
      setPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete review.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleToggleHelpful(reviewId: string) {
    if (!currentUserId) {
      setError("Please sign in to vote on reviews.");
      return;
    }

    try {
      const res = await fetch("/api/community/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: "review",
          targetId: reviewId,
          reactionType: "helpful",
        }),
      });
      const json = (await res.json()) as {
        active?: boolean;
        count?: number;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to update helpful vote.");
      }

      setData((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === reviewId
            ? {
                ...item,
                helpfulCount: json.count ?? item.helpfulCount,
                viewerHasVotedHelpful: Boolean(json.active),
              }
            : item
        ),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not toggle helpful vote."
      );
    }
  }

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportingId) return;
    setReportStatus(null);
    try {
      const res = await fetch("/api/community/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: "review",
          targetId: reportingId,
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
        setReportingId(null);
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
    <section
      id="reviews"
      className="rounded-2xl border border-[#262936] bg-[#14151b] p-6 sm:p-8"
    >
      <div className="mb-6 flex flex-col gap-4 border-b border-[#262936] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#f5f5f5] sm:text-2xl">
            Player Reviews{gameTitle ? ` for ${gameTitle}` : ""}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-zinc-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#f5f5f5]">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {data.total > 0 ? data.averageRating.toFixed(1) : "No ratings"}
            </span>
            <span>
              {data.total} {data.total === 1 ? "review" : "reviews"}
            </span>
            {data.verifiedCount > 0 && (
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <BadgeCheck className="h-4 w-4" />
                {data.verifiedCount} verified{" "}
                {data.verifiedCount === 1 ? "purchase" : "purchases"}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="review-sort" className="text-xs text-zinc-400">
            Sort by
          </label>
          <select
            id="review-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as typeof sort);
              setPage(1);
            }}
            className="rounded-lg border border-[#262936] bg-[#1c1e26] px-3 py-1.5 text-sm text-[#f5f5f5] focus:border-[#547cff] focus:outline-none"
          >
            <option value="recent">Most Recent</option>
            <option value="helpful">Most Helpful</option>
            <option value="rating-desc">Highest Rated</option>
            <option value="rating-asc">Lowest Rated</option>
          </select>
        </div>
      </div>

      {/* Review Composer */}
      {currentUserId ? (
        <form
          onSubmit={handleSubmitReview}
          className="mb-8 rounded-xl border border-[#262936] bg-[#1c1e26] p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#f5f5f5]">
              <MessageSquarePlus className="h-4 w-4 text-[#547cff]" />
              {data.viewerReview ? "Update Your Review" : "Write a Review"}
            </h3>
            {data.viewerReview && (
              <button
                type="button"
                onClick={handleDeleteOwnReview}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e63946]/40 px-2.5 py-1 text-xs font-medium text-[#e63946] transition-colors hover:bg-[#e63946]/10 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? "Removing..." : "Delete Review"}
              </button>
            )}
          </div>

          <div className="mb-4 flex items-center gap-2">
            <span className="text-xs text-zinc-400">Your Rating:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  className="rounded p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-600"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="Review headline (optional)"
              className="w-full rounded-lg border border-[#262936] bg-[#08090d] px-3.5 py-2 text-sm text-[#f5f5f5] placeholder-zinc-500 focus:border-[#547cff] focus:outline-none"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              required
              minLength={10}
              maxLength={4000}
              placeholder="Share what you liked or disliked about gameplay, performance, or story (minimum 10 characters)..."
              className="w-full rounded-lg border border-[#262936] bg-[#08090d] px-3.5 py-2.5 text-sm text-[#f5f5f5] placeholder-zinc-500 focus:border-[#547cff] focus:outline-none"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-zinc-500">
              Verified Purchase badge is automatically applied if you own this
              game.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#547cff] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4368e6] disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {data.viewerReview ? "Save Changes" : "Publish Review"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#262936] bg-[#1c1e26] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#f5f5f5]">
              Have you played {gameTitle ?? "this game"}?
            </p>
            <p className="text-xs text-zinc-400">
              Sign in to share your rating and review with the GameVault
              community.
            </p>
          </div>
          <Link
            href={`/login?redirectTo=${encodeURIComponent(`/games/${gameId}`)}`}
            className="rounded-lg bg-[#547cff] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4368e6]"
          >
            Sign in to Review
          </Link>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-[#e63946]/40 bg-[#e63946]/10 px-4 py-3 text-sm text-[#e63946]">
          {error}
        </div>
      )}
      {feedback && (
        <div className="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Review List */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-zinc-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading reviews...
        </div>
      ) : data.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#262936] py-12 text-center text-sm text-zinc-400">
          No player reviews yet. Be the first to share your thoughts!
        </div>
      ) : (
        <div className="space-y-4">
          {data.items.map((review) => (
            <article
              key={review.id}
              className="rounded-xl border border-[#262936] bg-[#1c1e26]/70 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#f5f5f5]">
                      {review.authorDisplayName}
                    </span>
                    {review.authorHandle && (
                      <span className="text-xs text-zinc-500">
                        @{review.authorHandle}
                      </span>
                    )}
                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                        <BadgeCheck className="h-3 w-3" />
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-zinc-700"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-zinc-500">
                      {new Date(review.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                {currentUserId && currentUserId !== review.userId && (
                  <button
                    type="button"
                    onClick={() => setReportingId(review.id)}
                    className="inline-flex items-center gap-1 text-xs text-zinc-500 transition-colors hover:text-[#e63946]"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Report
                  </button>
                )}
              </div>

              {review.title && (
                <h4 className="mt-3 text-sm font-semibold text-[#f5f5f5]">
                  {review.title}
                </h4>
              )}
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                {review.body}
              </p>

              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleHelpful(review.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    review.viewerHasVotedHelpful
                      ? "border-[#547cff] bg-[#547cff]/15 text-[#547cff]"
                      : "border-[#262936] bg-[#08090d] text-zinc-400 hover:border-zinc-500 hover:text-[#f5f5f5]"
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  Helpful ({review.helpfulCount})
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-[#262936] pt-4">
          <span className="text-xs text-zinc-400">
            Page {data.page} of {data.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-[#262936] bg-[#1c1e26] px-3 py-1.5 text-xs font-medium text-[#f5f5f5] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              className="rounded-lg border border-[#262936] bg-[#1c1e26] px-3 py-1.5 text-xs font-medium text-[#f5f5f5] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md rounded-2xl border border-[#262936] bg-[#14151b] p-6"
          >
            <h3 className="text-lg font-bold text-[#f5f5f5]">Report Review</h3>
            <p className="mt-1 text-xs text-zinc-400">
              Help keep GameVault safe and constructive.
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
                  setReportingId(null);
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
    </section>
  );
}
