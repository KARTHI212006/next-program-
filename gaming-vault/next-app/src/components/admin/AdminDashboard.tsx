"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  Gamepad2,
  IndianRupee,
  LayoutDashboard,
  MessageSquareWarning,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  createGameAction,
  deleteGameAction,
  deleteReviewAction,
  resolveReportAction,
  toggleArchiveGameAction,
  toggleReviewVisibilityAction,
  updateGameAction,
  updateOrderStatusAction,
  updateUserRoleAction,
  type AdminActionResult,
} from "@/app/(storefront)/admin/actions";
import type {
  AdminGameRecord,
  AdminReviewRecord,
} from "@/services/adminService";
import type {
  AdminOrderSummary,
  AdminOverviewStats,
  AdminReportSummary,
  AdminUserRole,
  AdminUserSummary,
} from "@/types/admin";
import type { OrderStatus } from "@/types/commerce";
import type { ReportStatus } from "@/types/community";

type AdminTab = "overview" | "games" | "orders" | "users" | "moderation";

interface AdminDashboardProps {
  currentAdminId: string;
  currentAdminEmail: string | null;
  currentAdminName: string | null;
  supabaseConfigured: boolean;
  stats: AdminOverviewStats;
  games: AdminGameRecord[];
  gamesSource: "database" | "catalog-fallback";
  orders: AdminOrderSummary[];
  users: AdminUserSummary[];
  reports: AdminReportSummary[];
  reviews: AdminReviewRecord[];
}

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "created",
  "paid",
  "completed",
  "failed",
  "refunded",
  "cancelled",
];

function formatInr(amountPaise: number): string {
  if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
    return "Free";
  }
  const rupees = Math.round(amountPaise / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case "paid":
    case "completed":
    case "resolved":
    case "admin":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
    case "open":
    case "failed":
    case "cancelled":
      return "border-crimson/40 bg-crimson/15 text-red-300";
    case "reviewing":
    case "pending":
    case "created":
      return "border-electric-blue/40 bg-electric-blue/15 text-blue-300";
    default:
      return "border-vault-border bg-vault-elevated text-slate-300";
  }
}

export function AdminDashboard({
  currentAdminId,
  currentAdminEmail,
  currentAdminName,
  supabaseConfigured,
  stats,
  games,
  gamesSource,
  orders,
  users,
  reports,
  reviews,
}: AdminDashboardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Games state
  const [gameSearch, setGameSearch] = useState("");
  const [showArchived, setShowArchived] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingGame, setEditingGame] = useState<AdminGameRecord | null>(null);
  const [confirmDeleteGameId, setConfirmDeleteGameId] = useState<number | null>(
    null
  );

  // Orders state
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    OrderStatus | "all"
  >("all");
  const [orderStatusDrafts, setOrderStatusDrafts] = useState<
    Record<string, OrderStatus>
  >({});

  // Users state
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<AdminUserRole | "all">(
    "all"
  );

  // Moderation state
  const [moderationSubTab, setModerationSubTab] = useState<
    "reports" | "reviews"
  >("reports");
  const [reportStatusFilter, setReportStatusFilter] = useState<
    ReportStatus | "all"
  >("all");
  const [resolutionNotes, setResolutionNotes] = useState<
    Record<string, string>
  >({});
  const [reviewFilter, setReviewFilter] = useState<
    "all" | "visible" | "hidden"
  >("all");

  function handleActionResult(result: AdminActionResult, onSuccess?: () => void) {
    if (result.ok) {
      setBanner({
        type: "success",
        text: result.message ?? "Action completed.",
      });
      onSuccess?.();
      router.refresh();
    } else {
      setBanner({
        type: "error",
        text: result.error ?? "Action failed.",
      });
    }
  }

  const filteredGames = useMemo(() => {
    const q = gameSearch.trim().toLowerCase();
    return games.filter((g) => {
      if (!showArchived && g.isArchived) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.developer.toLowerCase().includes(q) ||
        g.genre.some((genre) => genre.toLowerCase().includes(q))
      );
    });
  }, [games, gameSearch, showArchived]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        (o.userEmail?.toLowerCase().includes(q) ?? false) ||
        (o.userDisplayName?.toLowerCase().includes(q) ?? false) ||
        (o.razorpayOrderId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== "all" && u.role !== userRoleFilter) return false;
      if (!q) return true;
      return (
        (u.email?.toLowerCase().includes(q) ?? false) ||
        (u.displayName?.toLowerCase().includes(q) ?? false) ||
        (u.handle?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [users, userSearch, userRoleFilter]);

  const filteredReports = useMemo(() => {
    if (reportStatusFilter === "all") return reports;
    return reports.filter((r) => r.status === reportStatusFilter);
  }, [reports, reportStatusFilter]);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === "hidden") return reviews.filter((r) => r.isHidden);
    if (reviewFilter === "visible") return reviews.filter((r) => !r.isHidden);
    return reviews;
  }, [reviews, reviewFilter]);

  const tabs: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "games", label: "Games", icon: Gamepad2, badge: games.length },
    { id: "orders", label: "Orders", icon: ShoppingBag, badge: orders.length },
    { id: "users", label: "Users", icon: Users, badge: users.length },
    {
      id: "moderation",
      label: "Moderation",
      icon: Flag,
      badge: stats.openReports > 0 ? stats.openReports : undefined,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 border-b border-vault-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-electric-blue">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Vault Operations Console</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-vault-text">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Signed in as{" "}
            <span className="font-medium text-vault-text">
              {currentAdminName || currentAdminEmail || "Administrator"}
            </span>
            {currentAdminEmail ? ` (${currentAdminEmail})` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
              supabaseConfigured
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-crimson/40 bg-crimson/10 text-red-300"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {supabaseConfigured ? "Live DB Connected" : "Supabase Unconfigured"}
          </span>
        </div>
      </header>

      {/* Action feedback banner */}
      {banner ? (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            banner.type === "error"
              ? "border-crimson/40 bg-crimson/10 text-red-200"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === "error" ? (
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="rounded p-1 text-current opacity-75 hover:opacity-100"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Tab Navigation */}
      <nav
        aria-label="Admin sections"
        className="mb-8 flex flex-wrap gap-2 border-b border-vault-border pb-3"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "border-electric-blue bg-electric-blue/15 text-vault-text"
                  : "border-vault-border bg-vault-surface text-slate-400 hover:bg-vault-elevated hover:text-vault-text"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isActive ? "text-electric-blue" : ""}`}
                aria-hidden="true"
              />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    tab.id === "moderation" && stats.openReports > 0
                      ? "bg-crimson/20 text-red-300"
                      : "bg-vault-elevated text-slate-300"
                  }`}
                >
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* OVERVIEW TAB */}
      {activeTab === "overview" ? (
        <section className="space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <KpiCard
              label="Verified Revenue"
              value={formatInr(stats.totalRevenuePaise)}
              subtext={`30d: ${formatInr(stats.recentRevenue30dPaise)}`}
              icon={IndianRupee}
              accent="blue"
            />
            <KpiCard
              label="Paid / Total Orders"
              value={`${stats.paidOrders} / ${stats.totalOrders}`}
              subtext="Server-verified checkout orders"
              icon={ShoppingBag}
              accent="blue"
            />
            <KpiCard
              label="Registered Users"
              value={String(stats.totalUsers)}
              subtext="Profiles in user_profiles"
              icon={Users}
              accent="neutral"
            />
            <KpiCard
              label="Catalog Games"
              value={String(stats.totalGames)}
              subtext={
                gamesSource === "database"
                  ? "Live Supabase catalog"
                  : "Static catalog fallback"
              }
              icon={Gamepad2}
              accent="neutral"
            />
            <KpiCard
              label="Open Reports"
              value={String(stats.openReports)}
              subtext="Awaiting moderation review"
              icon={Flag}
              accent={stats.openReports > 0 ? "crimson" : "neutral"}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Orders Summary */}
            <div className="rounded-xl border border-vault-border bg-vault-surface p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-vault-text">
                  Recent Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-medium text-electric-blue hover:underline"
                >
                  View all orders
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  No orders recorded yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between rounded-lg border border-vault-border bg-vault-elevated px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-vault-text">
                          {order.userEmail || order.userDisplayName || order.userId}
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatDate(order.createdAt)} · {order.itemCount} item(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-vault-text">
                          {formatInr(order.totalAmountPaise)}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase ${statusBadgeClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Moderation Queue Summary */}
            <div className="rounded-xl border border-vault-border bg-vault-surface p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-vault-text">
                  Moderation Queue
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("moderation")}
                  className="text-xs font-medium text-electric-blue hover:underline"
                >
                  Open moderation
                </button>
              </div>
              {reports.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  Moderation queue is clear.
                </p>
              ) : (
                <div className="space-y-3">
                  {reports.slice(0, 5).map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center justify-between rounded-lg border border-vault-border bg-vault-elevated px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-vault-text">
                          {report.targetType.toUpperCase()} · {report.reason}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          Reported by {report.reporterEmail || report.reporterId}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase ${statusBadgeClass(
                          report.status
                        )}`}
                      >
                        {report.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {/* GAMES TAB */}
      {activeTab === "games" ? (
        <section className="space-y-6">
          {gamesSource === "catalog-fallback" ? (
            <div className="rounded-xl border border-electric-blue/40 bg-electric-blue/10 px-4 py-3 text-sm text-blue-200">
              Displaying static catalog fallback ({games.length} titles). Seed{" "}
              <code className="font-mono text-xs">public.games</code> in Supabase
              to enable live database edits, archival, and deletion.
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={gameSearch}
                  onChange={(e) => setGameSearch(e.target.value)}
                  placeholder="Search title, developer, genre..."
                  className="w-full rounded-lg border border-vault-border bg-vault-surface py-2 pl-9 pr-3 text-sm text-vault-text placeholder:text-slate-500 focus:border-electric-blue focus:outline-none"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(e) => setShowArchived(e.target.checked)}
                  className="h-4 w-4 rounded border-vault-border bg-vault-surface accent-electric-blue"
                />
                <span>Show archived</span>
              </label>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingGame(null);
                setShowCreateForm((v) => !v);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{showCreateForm ? "Close Form" : "Add Game"}</span>
            </button>
          </div>

          {/* Create or Edit Game Form */}
          {(showCreateForm || editingGame) ? (
            <GameFormPanel
              key={editingGame ? `edit-${editingGame.id}` : "create"}
              initialGame={editingGame}
              isPending={isPending}
              onCancel={() => {
                setShowCreateForm(false);
                setEditingGame(null);
              }}
              onSubmit={(formData) => {
                startTransition(async () => {
                  const res = editingGame
                    ? await updateGameAction(formData)
                    : await createGameAction(formData);
                  handleActionResult(res, () => {
                    setShowCreateForm(false);
                    setEditingGame(null);
                  });
                });
              }}
            />
          ) : null}

          {/* Games Table */}
          <div className="overflow-x-auto rounded-xl border border-vault-border bg-vault-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-vault-border bg-vault-elevated text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Developer</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border">
                {filteredGames.slice(0, 60).map((game) => (
                  <tr key={game.id} className="hover:bg-vault-elevated/60">
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">
                      #{game.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-vault-text">
                        {game.title}
                      </div>
                      <div className="text-xs text-slate-400">
                        {game.genre.slice(0, 3).join(", ") || "Uncategorized"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{game.developer}</td>
                    <td className="px-4 py-3 font-medium text-vault-text">
                      {formatInr(game.pricePaise)}
                      {game.discountPercent > 0 ? (
                        <span className="ml-2 rounded bg-electric-blue/15 px-1.5 py-0.5 text-[11px] text-electric-blue">
                          -{game.discountPercent}%
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          game.isArchived
                            ? "border-slate-600 bg-slate-800 text-slate-300"
                            : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {game.isArchived ? "Archived" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={isPending || gamesSource !== "database"}
                          onClick={() => {
                            setShowCreateForm(false);
                            setEditingGame(game);
                          }}
                          className="rounded-lg border border-vault-border bg-vault-elevated p-1.5 text-slate-300 hover:border-electric-blue hover:text-vault-text disabled:opacity-40"
                          title="Edit game"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={isPending || gamesSource !== "database"}
                          onClick={() =>
                            startTransition(async () => {
                              const res = await toggleArchiveGameAction(
                                game.id,
                                !game.isArchived
                              );
                              handleActionResult(res);
                            })
                          }
                          className="rounded-lg border border-vault-border bg-vault-elevated p-1.5 text-slate-300 hover:border-electric-blue hover:text-vault-text disabled:opacity-40"
                          title={game.isArchived ? "Restore game" : "Archive game"}
                        >
                          {game.isArchived ? (
                            <ArchiveRestore className="h-3.5 w-3.5" />
                          ) : (
                            <Archive className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {confirmDeleteGameId === game.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() =>
                                startTransition(async () => {
                                  const res = await deleteGameAction(game.id);
                                  handleActionResult(res, () =>
                                    setConfirmDeleteGameId(null)
                                  );
                                })
                              }
                              className="rounded bg-crimson px-2 py-1 text-xs font-semibold text-white hover:bg-red-600"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteGameId(null)}
                              className="rounded border border-vault-border px-2 py-1 text-xs text-slate-300"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isPending || gamesSource !== "database"}
                            onClick={() => setConfirmDeleteGameId(game.id)}
                            className="rounded-lg border border-vault-border bg-vault-elevated p-1.5 text-red-300 hover:border-crimson hover:bg-crimson/15 disabled:opacity-40"
                            title="Delete game"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredGames.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-slate-400"
                    >
                      No games match your filter.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* ORDERS TAB */}
      {activeTab === "orders" ? (
        <section className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order ID, email, Razorpay ID..."
                className="w-full rounded-lg border border-vault-border bg-vault-surface py-2 pl-9 pr-3 text-sm text-vault-text placeholder:text-slate-500 focus:border-electric-blue focus:outline-none"
              />
            </div>

            <select
              value={orderStatusFilter}
              onChange={(e) =>
                setOrderStatusFilter(e.target.value as OrderStatus | "all")
              }
              className="rounded-lg border border-vault-border bg-vault-surface px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
              aria-label="Filter orders by status"
            >
              <option value="all">All statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-vault-border bg-vault-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-vault-border bg-vault-elevated text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border">
                {filteredOrders.map((order) => {
                  const draftStatus =
                    orderStatusDrafts[order.id] ?? order.status;
                  return (
                    <tr key={order.id} className="hover:bg-vault-elevated/60">
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs text-vault-text">
                          {order.id.slice(0, 8)}...
                        </div>
                        <div className="text-xs text-slate-400">
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-vault-text">
                          {order.userDisplayName || order.userEmail || "Member"}
                        </div>
                        <div className="text-xs text-slate-400">
                          {order.userEmail || order.userId}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-vault-text">
                        {formatInr(order.totalAmountPaise)}
                        {order.couponCode ? (
                          <div className="text-xs font-normal text-electric-blue">
                            Coupon: {order.couponCode}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {order.itemCount}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${statusBadgeClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={draftStatus}
                            onChange={(e) =>
                              setOrderStatusDrafts((prev) => ({
                                ...prev,
                                [order.id]: e.target.value as OrderStatus,
                              }))
                            }
                            aria-label={`Status for order ${order.id}`}
                            className="rounded-lg border border-vault-border bg-vault-elevated px-2.5 py-1.5 text-xs text-vault-text focus:border-electric-blue focus:outline-none"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={isPending || draftStatus === order.status}
                            onClick={() =>
                              startTransition(async () => {
                                const res = await updateOrderStatusAction(
                                  order.id,
                                  draftStatus
                                );
                                handleActionResult(res);
                              })
                            }
                            className="rounded-lg bg-electric-blue px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-40"
                          >
                            Save
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-slate-400"
                    >
                      No orders found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* USERS TAB */}
      {activeTab === "users" ? (
        <section className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search email, name, handle..."
                className="w-full rounded-lg border border-vault-border bg-vault-surface py-2 pl-9 pr-3 text-sm text-vault-text placeholder:text-slate-500 focus:border-electric-blue focus:outline-none"
              />
            </div>

            <select
              value={userRoleFilter}
              onChange={(e) =>
                setUserRoleFilter(e.target.value as AdminUserRole | "all")
              }
              className="rounded-lg border border-vault-border bg-vault-surface px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
              aria-label="Filter users by role"
            >
              <option value="all">All roles</option>
              <option value="user">Users</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-vault-border bg-vault-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-vault-border bg-vault-elevated text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Library</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Role Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border">
                {filteredUsers.map((user) => {
                  const isSelf = user.id === currentAdminId;
                  const nextRole: AdminUserRole =
                    user.role === "admin" ? "user" : "admin";
                  return (
                    <tr key={user.id} className="hover:bg-vault-elevated/60">
                      <td className="px-4 py-3">
                        <div className="font-medium text-vault-text">
                          {user.displayName || "Vault Member"}
                          {user.handle ? (
                            <span className="ml-1.5 text-xs text-slate-400">
                              @{user.handle}
                            </span>
                          ) : null}
                        </div>
                        <div className="text-xs text-slate-400">
                          {user.email || user.id}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${statusBadgeClass(
                            user.role
                          )}`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {user.orderCount}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {user.libraryCount}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isPending || isSelf}
                          onClick={() =>
                            startTransition(async () => {
                              const res = await updateUserRoleAction(
                                user.id,
                                nextRole
                              );
                              handleActionResult(res);
                            })
                          }
                          className="rounded-lg border border-vault-border bg-vault-elevated px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-electric-blue disabled:opacity-40"
                          title={
                            isSelf
                              ? "Cannot change your own role"
                              : `Set role to ${nextRole}`
                          }
                        >
                          {isSelf
                            ? "Current Admin"
                            : user.role === "admin"
                              ? "Demote to User"
                              : "Promote to Admin"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-slate-400"
                    >
                      No users found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* MODERATION TAB */}
      {activeTab === "moderation" ? (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border border-vault-border bg-vault-surface p-1">
              <button
                type="button"
                onClick={() => setModerationSubTab("reports")}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold ${
                  moderationSubTab === "reports"
                    ? "bg-electric-blue text-white"
                    : "text-slate-400 hover:text-vault-text"
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Content Reports ({reports.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setModerationSubTab("reviews")}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold ${
                  moderationSubTab === "reviews"
                    ? "bg-electric-blue text-white"
                    : "text-slate-400 hover:text-vault-text"
                }`}
              >
                <MessageSquareWarning className="h-3.5 w-3.5" />
                <span>Game Reviews ({reviews.length})</span>
              </button>
            </div>

            {moderationSubTab === "reports" ? (
              <select
                value={reportStatusFilter}
                onChange={(e) =>
                  setReportStatusFilter(e.target.value as ReportStatus | "all")
                }
                className="rounded-lg border border-vault-border bg-vault-surface px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
                aria-label="Filter reports by status"
              >
                <option value="all">All reports</option>
                <option value="open">Open</option>
                <option value="reviewing">Reviewing</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>
            ) : (
              <select
                value={reviewFilter}
                onChange={(e) =>
                  setReviewFilter(
                    e.target.value as "all" | "visible" | "hidden"
                  )
                }
                className="rounded-lg border border-vault-border bg-vault-surface px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
                aria-label="Filter reviews by visibility"
              >
                <option value="all">All reviews</option>
                <option value="visible">Visible</option>
                <option value="hidden">Hidden</option>
              </select>
            )}
          </div>

          {moderationSubTab === "reports" ? (
            <div className="space-y-4">
              {filteredReports.map((report) => (
                <article
                  key={report.id}
                  className="rounded-xl border border-vault-border bg-vault-surface p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-vault-elevated px-2 py-0.5 text-xs font-semibold uppercase text-electric-blue">
                          {report.targetType}
                        </span>
                        <span className="text-sm font-semibold text-vault-text">
                          Reason: {report.reason.replace(/_/g, " ")}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase ${statusBadgeClass(
                            report.status
                          )}`}
                        >
                          {report.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Target ID: <span className="font-mono">{report.targetId}</span>{" "}
                        · Reported by{" "}
                        {report.reporterEmail || report.reporterId} on{" "}
                        {formatDate(report.createdAt)}
                      </p>
                    </div>
                  </div>

                  {report.details ? (
                    <p className="mt-3 rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-slate-300">
                      {report.details}
                    </p>
                  ) : null}

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={
                        resolutionNotes[report.id] ??
                        report.resolutionNote ??
                        ""
                      }
                      onChange={(e) =>
                        setResolutionNotes((prev) => ({
                          ...prev,
                          [report.id]: e.target.value,
                        }))
                      }
                      placeholder="Moderation resolution note (optional)..."
                      className="flex-1 rounded-lg border border-vault-border bg-vault-elevated px-3 py-1.5 text-sm text-vault-text placeholder:text-slate-500 focus:border-electric-blue focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await resolveReportAction({
                              reportId: report.id,
                              status: "resolved",
                              resolutionNote: resolutionNotes[report.id],
                              hideTarget: true,
                            });
                            handleActionResult(res);
                          })
                        }
                        className="rounded-lg bg-crimson px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-40"
                      >
                        Resolve & Hide Content
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await resolveReportAction({
                              reportId: report.id,
                              status: "resolved",
                              resolutionNote: resolutionNotes[report.id],
                            });
                            handleActionResult(res);
                          })
                        }
                        className="rounded-lg bg-electric-blue px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-40"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await resolveReportAction({
                              reportId: report.id,
                              status: "dismissed",
                              resolutionNote: resolutionNotes[report.id],
                            });
                            handleActionResult(res);
                          })
                        }
                        className="rounded-lg border border-vault-border bg-vault-elevated px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-vault-text disabled:opacity-40"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </article>
              ))}
              {filteredReports.length === 0 ? (
                <div className="rounded-xl border border-vault-border bg-vault-surface p-8 text-center text-sm text-slate-400">
                  No content reports match this filter.
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-vault-border bg-vault-surface p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-vault-text">
                          {review.gameTitle}
                        </span>
                        <span className="rounded bg-vault-elevated px-2 py-0.5 text-xs font-semibold text-electric-blue">
                          {review.rating}/5
                        </span>
                        {review.verifiedPurchase ? (
                          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                            Verified Purchase
                          </span>
                        ) : null}
                        {review.isHidden ? (
                          <span className="rounded-full border border-crimson/40 bg-crimson/15 px-2 py-0.5 text-[11px] font-semibold text-red-300">
                            Hidden
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        By {review.userDisplayName || review.userEmail || review.userId}{" "}
                        · {formatDate(review.createdAt)} · {review.helpfulCount}{" "}
                        helpful
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await toggleReviewVisibilityAction(
                              review.id,
                              !review.isHidden
                            );
                            handleActionResult(res);
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-vault-border bg-vault-elevated px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-electric-blue disabled:opacity-40"
                      >
                        {review.isHidden ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>Restore</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Hide</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await deleteReviewAction(review.id);
                            handleActionResult(res);
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-crimson/40 bg-crimson/15 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-crimson/25 disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {review.title ? (
                    <h3 className="mt-3 text-sm font-semibold text-vault-text">
                      {review.title}
                    </h3>
                  ) : null}
                  <p className="mt-1 text-sm text-slate-300">{review.body}</p>
                </article>
              ))}
              {filteredReviews.length === 0 ? (
                <div className="rounded-xl border border-vault-border bg-vault-surface p-8 text-center text-sm text-slate-400">
                  No game reviews found.
                </div>
              ) : null}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}

function KpiCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  subtext: string;
  icon: typeof IndianRupee;
  accent: "blue" | "crimson" | "neutral";
}) {
  const iconColor =
    accent === "blue"
      ? "text-electric-blue"
      : accent === "crimson"
        ? "text-crimson"
        : "text-slate-300";

  return (
    <div className="rounded-xl border border-vault-border bg-vault-surface p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <Icon className={`h-4 w-4 ${iconColor}`} aria-hidden="true" />
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-vault-text">
        {value}
      </div>
      <p className="mt-1 text-xs text-slate-400">{subtext}</p>
    </div>
  );
}

function GameFormPanel({
  initialGame,
  isPending,
  onCancel,
  onSubmit,
}: {
  initialGame: AdminGameRecord | null;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (formData: FormData) => void;
}) {
  return (
    <form
      action={onSubmit}
      className="space-y-4 rounded-xl border border-electric-blue/40 bg-vault-surface p-5"
    >
      <div className="flex items-center justify-between border-b border-vault-border pb-3">
        <h2 className="text-base font-semibold text-vault-text">
          {initialGame ? `Edit Game #${initialGame.id}` : "Create New Game"}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-slate-400 hover:text-vault-text"
        >
          Cancel
        </button>
      </div>

      {initialGame ? (
        <input type="hidden" name="gameId" value={initialGame.id} />
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-xs font-medium text-slate-300">
          Title *
          <input
            type="text"
            name="title"
            required
            defaultValue={initialGame?.title ?? ""}
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300">
          Developer *
          <input
            type="text"
            name="developer"
            required
            defaultValue={initialGame?.developer ?? ""}
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300">
          Price (INR ₹) *
          <input
            type="number"
            name="priceInr"
            min={0}
            step="0.01"
            required
            defaultValue={
              initialGame ? (initialGame.pricePaise / 100).toFixed(0) : "0"
            }
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300">
          Original Price (INR ₹)
          <input
            type="number"
            name="originalPriceInr"
            min={0}
            step="0.01"
            defaultValue={
              initialGame
                ? (initialGame.originalPricePaise / 100).toFixed(0)
                : ""
            }
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300">
          Discount (%)
          <input
            type="number"
            name="discountPercent"
            min={0}
            max={100}
            defaultValue={initialGame?.discountPercent ?? 0}
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300">
          Genres (comma-separated)
          <input
            type="text"
            name="genre"
            defaultValue={initialGame?.genre.join(", ") ?? "Action, RPG"}
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300 sm:col-span-2">
          Cover Image URL *
          <input
            type="url"
            name="coverImage"
            required
            defaultValue={initialGame?.coverImage ?? ""}
            placeholder="https://..."
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300 sm:col-span-2">
          Description *
          <textarea
            name="description"
            required
            rows={2}
            defaultValue={initialGame?.description ?? ""}
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300">
          Publisher
          <input
            type="text"
            name="publisher"
            defaultValue={initialGame?.publisher ?? ""}
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300">
          Release Date (YYYY-MM-DD)
          <input
            type="date"
            name="releaseDate"
            defaultValue={initialGame?.releaseDate ?? ""}
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>

        <label className="block text-xs font-medium text-slate-300 sm:col-span-2">
          Tags (comma-separated)
          <input
            type="text"
            name="tags"
            defaultValue={initialGame?.tags.join(", ") ?? ""}
            className="mt-1 w-full rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-vault-border px-4 py-2 text-sm text-slate-300 hover:text-vault-text"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-electric-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
        >
          {isPending
            ? "Saving..."
            : initialGame
              ? "Save Changes"
              : "Create Game"}
        </button>
      </div>
    </form>
  );
}
