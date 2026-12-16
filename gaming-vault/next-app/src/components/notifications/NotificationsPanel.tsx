"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  CreditCard,
  ExternalLink,
  Heart,
  Library,
  Loader2,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { NotificationListResult } from "@/services/notificationService";
import type { NotificationItem, NotificationType } from "@/types/community";

interface NotificationsPanelProps {
  initialData: NotificationListResult;
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case "order_paid":
      return <CreditCard className="h-4 w-4 text-emerald-400" />;
    case "library_grant":
      return <Library className="h-4 w-4 text-[#547cff]" />;
    case "comment_reply":
      return <MessageSquare className="h-4 w-4 text-sky-400" />;
    case "post_reaction":
    case "review_helpful":
      return <Heart className="h-4 w-4 text-rose-400" />;
    case "report_resolved":
      return <ShieldAlert className="h-4 w-4 text-amber-400" />;
    case "system":
    default:
      return <Sparkles className="h-4 w-4 text-[#547cff]" />;
  }
}

export function NotificationsPanel({ initialData }: NotificationsPanelProps) {
  const [items, setItems] = useState<NotificationItem[]>(initialData.items);
  const [unreadCount, setUnreadCount] = useState(initialData.unreadCount);
  const [page, setPage] = useState(initialData.page);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchNotifications(nextPage: number, nextUnreadOnly: boolean) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/notifications?page=${nextPage}&pageSize=20&unreadOnly=${nextUnreadOnly}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        throw new Error("Failed to load notifications.");
      }
      const json = (await res.json()) as NotificationListResult;
      setItems(json.items);
      setUnreadCount(json.unreadCount);
      setPage(json.page);
      setTotalPages(json.totalPages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAllRead() {
    setBusyId("all");
    setError(null);
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (!res.ok) {
        throw new Error("Failed to mark notifications as read.");
      }
      setItems((prev) =>
        prev.map((n) => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
      );
      setUnreadCount(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkOneRead(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      });
      if (!res.ok) {
        throw new Error("Failed to mark notification as read.");
      }
      setItems((prev) =>
        prev.map((n) =>
          n.id === id
            ? { ...n, isRead: true, readAt: new Date().toISOString() }
            : n
        )
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, wasUnread: boolean) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(
        `/api/notifications?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        throw new Error("Failed to delete notification.");
      }
      setItems((prev) => prev.filter((n) => n.id !== id));
      if (wasUnread) {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#262936] bg-[#14151b] p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setUnreadOnly(false);
              void fetchNotifications(1, false);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !unreadOnly
                ? "bg-[#547cff] text-white"
                : "bg-[#1c1e26] text-zinc-400 hover:text-[#f5f5f5]"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => {
              setUnreadOnly(true);
              void fetchNotifications(1, true);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              unreadOnly
                ? "bg-[#547cff] text-white"
                : "bg-[#1c1e26] text-zinc-400 hover:text-[#f5f5f5]"
            }`}
          >
            Unread
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#e63946] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0 || busyId === "all"}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#262936] bg-[#1c1e26] px-3.5 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#547cff] disabled:opacity-40"
        >
          {busyId === "all" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCheck className="h-3.5 w-3.5 text-[#547cff]" />
          )}
          Mark all as read
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#e63946]/40 bg-[#e63946]/10 px-4 py-3 text-sm text-[#e63946]">
          {error}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-zinc-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading notifications...
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#262936] bg-[#14151b]/50 py-16 text-center">
          <Bell className="mb-3 h-8 w-8 text-zinc-600" />
          <p className="text-base font-semibold text-[#f5f5f5]">
            {unreadOnly ? "No unread notifications" : "You are all caught up"}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Order confirmations, library grants, and community replies will
            appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex items-start gap-4 rounded-2xl border p-4 transition-colors ${
                item.isRead
                  ? "border-[#262936] bg-[#14151b]/70"
                  : "border-[#547cff]/40 bg-[#14151b]"
              }`}
            >
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1c1e26]">
                {getNotificationIcon(item.type)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!item.isRead && (
                    <span
                      className="h-2 w-2 rounded-full bg-[#547cff]"
                      aria-label="Unread"
                    />
                  )}
                  <p className="text-sm font-semibold text-[#f5f5f5]">
                    {item.title}
                  </p>
                  <span className="ml-auto text-xs text-zinc-500">
                    {new Date(item.createdAt).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {item.body && (
                  <p className="mt-1 text-sm text-zinc-400">{item.body}</p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {item.link && (
                    <Link
                      href={item.link}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#547cff] hover:underline"
                    >
                      View details
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                  {!item.isRead && (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleMarkOneRead(item.id)}
                      className="text-xs font-medium text-zinc-400 hover:text-[#f5f5f5]"
                    >
                      Mark as read
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleDelete(item.id, !item.isRead)}
                    className="ml-auto inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-[#e63946]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-[#262936] bg-[#14151b] px-4 py-3">
          <span className="text-xs text-zinc-400">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() =>
                void fetchNotifications(Math.max(1, page - 1), unreadOnly)
              }
              className="rounded-lg border border-[#262936] bg-[#1c1e26] px-3 py-1.5 text-xs font-medium text-[#f5f5f5] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() =>
                void fetchNotifications(
                  Math.min(totalPages, page + 1),
                  unreadOnly
                )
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
