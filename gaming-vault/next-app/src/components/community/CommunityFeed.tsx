"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Flame,
  Heart,
  Loader2,
  Lock,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Tag,
  X,
} from "lucide-react";
import type { CommunityPost, CommunityPostCategory } from "@/types/community";

interface CommunityFeedProps {
  initialPosts: CommunityPost[];
  initialTotal: number;
  initialPage: number;
  initialTotalPages: number;
  initialCategory: string;
  initialSearch: string;
  initialSort: "recent" | "popular";
  games: { id: number; title: string }[];
  currentUserId: string | null;
}

const CATEGORIES: { value: string; label: string }[] = [
  { value: "all", label: "All Topics" },
  { value: "discussion", label: "Discussion" },
  { value: "guide", label: "Guides" },
  { value: "showcase", label: "Showcase" },
  { value: "question", label: "Questions" },
  { value: "news", label: "News" },
];

export function CommunityFeed({
  initialPosts,
  initialTotal,
  initialPage,
  initialTotalPages,
  initialCategory,
  initialSearch,
  initialSort,
  games,
  currentUserId,
}: CommunityFeedProps) {
  const [posts, setPosts] = useState<CommunityPost[]>(initialPosts);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState<"recent" | "popular">(initialSort);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Composer state
  const [showComposer, setShowComposer] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newCategory, setNewCategory] =
    useState<CommunityPostCategory>("discussion");
  const [newGameId, setNewGameId] = useState<string>("");
  const [newTags, setNewTags] = useState("");
  const [creating, setCreating] = useState(false);

  async function fetchPosts(next: {
    page?: number;
    category?: string;
    search?: string;
    sort?: "recent" | "popular";
  }) {
    const targetPage = next.page ?? page;
    const targetCategory = next.category ?? category;
    const targetSearch = next.search ?? search;
    const targetSort = next.sort ?? sort;

    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        pageSize: "12",
        sort: targetSort,
      });
      if (targetCategory && targetCategory !== "all") {
        params.set("category", targetCategory);
      }
      if (targetSearch.trim()) {
        params.set("q", targetSearch.trim());
      }

      const res = await fetch(`/api/community/posts?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error("Failed to load community posts.");
      }
      const json = (await res.json()) as {
        items: CommunityPost[];
        total: number;
        page: number;
        totalPages: number;
      };
      setPosts(json.items);
      setTotal(json.total);
      setPage(json.page);
      setTotalPages(json.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load posts.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);

    try {
      const tags = newTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          body: newBody,
          category: newCategory,
          gameId: newGameId ? Number(newGameId) : null,
          tags,
        }),
      });
      const json = (await res.json()) as {
        post?: CommunityPost;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to create post.");
      }

      setNewTitle("");
      setNewBody("");
      setNewTags("");
      setNewGameId("");
      setShowComposer(false);
      await fetchPosts({ page: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish post.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleLike(postId: string) {
    if (!currentUserId) {
      setError("Please sign in to like posts.");
      return;
    }

    try {
      const res = await fetch("/api/community/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: "post",
          targetId: postId,
          reactionType: "upvote",
        }),
      });
      const json = (await res.json()) as {
        active?: boolean;
        count?: number;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to toggle reaction.");
      }

      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                likeCount: json.count ?? post.likeCount,
                viewerHasLiked: Boolean(json.active),
              }
            : post
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update reaction."
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#262936] bg-[#14151b] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchPosts({ page: 1, search });
            }}
            className="relative flex-1"
          >
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search discussions, guides, or topics..."
              className="w-full rounded-xl border border-[#262936] bg-[#08090d] py-2.5 pl-10 pr-4 text-sm text-[#f5f5f5] placeholder-zinc-500 focus:border-[#547cff] focus:outline-none"
            />
          </form>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const nextSort = sort === "recent" ? "popular" : "recent";
                setSort(nextSort);
                void fetchPosts({ page: 1, sort: nextSort });
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                sort === "popular"
                  ? "border-[#547cff] bg-[#547cff]/15 text-[#547cff]"
                  : "border-[#262936] bg-[#1c1e26] text-zinc-300 hover:border-zinc-500"
              }`}
            >
              <Flame className="h-4 w-4" />
              {sort === "popular" ? "Popular" : "Recent"}
            </button>

            {currentUserId ? (
              <button
                type="button"
                onClick={() => setShowComposer((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#547cff] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4368e6]"
              >
                {showComposer ? (
                  <>
                    <X className="h-4 w-4" />
                    Close
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    New Post
                  </>
                )}
              </button>
            ) : (
              <Link
                href="/login?redirectTo=/community"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#547cff] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4368e6]"
              >
                Sign in to Post
              </Link>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => {
                setCategory(cat.value);
                void fetchPosts({ page: 1, category: cat.value });
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                category === cat.value
                  ? "bg-[#547cff] text-white"
                  : "bg-[#1c1e26] text-zinc-400 hover:text-[#f5f5f5]"
              }`}
            >
              {cat.label}
            </button>
          ))}
          <span className="ml-auto text-xs text-zinc-500">
            {total} {total === 1 ? "post" : "posts"}
          </span>
        </div>
      </div>

      {/* Composer */}
      {showComposer && currentUserId && (
        <form
          onSubmit={handleCreatePost}
          className="rounded-2xl border border-[#547cff]/40 bg-[#14151b] p-6"
        >
          <h2 className="mb-4 text-lg font-bold text-[#f5f5f5]">
            Start a Community Discussion
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as CommunityPostCategory)
                }
                className="w-full rounded-xl border border-[#262936] bg-[#08090d] px-3 py-2.5 text-sm text-[#f5f5f5] focus:border-[#547cff] focus:outline-none"
              >
                <option value="discussion">Discussion</option>
                <option value="guide">Guide</option>
                <option value="showcase">Showcase</option>
                <option value="question">Question</option>
                <option value="news">News</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Related Game (optional)
              </label>
              <select
                value={newGameId}
                onChange={(e) => setNewGameId(e.target.value)}
                className="w-full rounded-xl border border-[#262936] bg-[#08090d] px-3 py-2.5 text-sm text-[#f5f5f5] focus:border-[#547cff] focus:outline-none"
              >
                <option value="">General / All Games</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Title
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={160}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Give your post a clear, descriptive title..."
                className="w-full rounded-xl border border-[#262936] bg-[#08090d] px-3.5 py-2.5 text-sm text-[#f5f5f5] placeholder-zinc-500 focus:border-[#547cff] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Body
              </label>
              <textarea
                required
                minLength={10}
                maxLength={10000}
                rows={5}
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder="Write your thoughts, guide, or question..."
                className="w-full rounded-xl border border-[#262936] bg-[#08090d] px-3.5 py-2.5 text-sm text-[#f5f5f5] placeholder-zinc-500 focus:border-[#547cff] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Tags (comma-separated, up to 5)
              </label>
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="rpg, boss-guide, steam-deck"
                className="w-full rounded-xl border border-[#262936] bg-[#08090d] px-3.5 py-2.5 text-sm text-[#f5f5f5] placeholder-zinc-500 focus:border-[#547cff] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="rounded-xl border border-[#262936] px-4 py-2 text-xs font-medium text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-xl bg-[#547cff] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4368e6] disabled:opacity-50"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Publish Post
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded-xl border border-[#e63946]/40 bg-[#e63946]/10 px-4 py-3 text-sm text-[#e63946]">
          {error}
        </div>
      )}

      {/* Feed */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-zinc-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading discussions...
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#262936] bg-[#14151b]/50 py-16 text-center">
          <p className="text-base font-semibold text-[#f5f5f5]">
            No discussions found
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try clearing your filters or start the first thread in this topic.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-[#262936] bg-[#14151b] p-5 transition-colors hover:border-[#547cff]/40"
            >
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
                    className="rounded-full border border-[#262936] bg-[#1c1e26] px-2.5 py-0.5 text-zinc-300 hover:border-[#547cff] hover:text-[#f5f5f5]"
                  >
                    {post.gameTitle}
                  </Link>
                )}
                <span className="ml-auto text-zinc-500">
                  {post.authorDisplayName} ·{" "}
                  {new Date(post.createdAt).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>

              <Link
                href={`/community/${post.id}`}
                className="mt-3 block text-lg font-bold text-[#f5f5f5] transition-colors hover:text-[#547cff]"
              >
                {post.title}
              </Link>

              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400">
                {post.body}
              </p>

              {post.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md bg-[#1c1e26] px-2 py-0.5 text-[11px] text-zinc-400"
                    >
                      <Tag className="h-3 w-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center gap-3 border-t border-[#262936]/70 pt-3">
                <button
                  type="button"
                  onClick={() => handleToggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    post.viewerHasLiked
                      ? "border-[#547cff] bg-[#547cff]/15 text-[#547cff]"
                      : "border-[#262936] bg-[#1c1e26] text-zinc-300 hover:border-zinc-500"
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      post.viewerHasLiked ? "fill-[#547cff]" : ""
                    }`}
                  />
                  {post.likeCount}
                </button>

                <Link
                  href={`/community/${post.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#262936] bg-[#1c1e26] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-[#f5f5f5]"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {post.commentCount}{" "}
                  {post.commentCount === 1 ? "Comment" : "Comments"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-[#262936] bg-[#14151b] px-4 py-3">
          <span className="text-xs text-zinc-400">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => void fetchPosts({ page: Math.max(1, page - 1) })}
              className="rounded-lg border border-[#262936] bg-[#1c1e26] px-3 py-1.5 text-xs font-medium text-[#f5f5f5] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() =>
                void fetchPosts({ page: Math.min(totalPages, page + 1) })
              }
              className="rounded-lg border border-[#262936] bg-[#1c1e26] px-3 py-1.5 text-xs font-medium text-[#f5f5f5] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
