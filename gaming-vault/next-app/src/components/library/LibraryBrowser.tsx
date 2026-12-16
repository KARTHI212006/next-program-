"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  Filter,
  Gamepad2,
  Gift,
  Library,
  Receipt,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import type { LibraryEntry, LibrarySource, Order, OrderStatus } from "@/types/commerce";

interface LibraryBrowserProps {
  entries: LibraryEntry[];
  orders: Order[];
  isDbConfigured: boolean;
}

type ActiveTab = "games" | "orders";
type SourceFilter = "all" | LibrarySource;

const SOURCE_META: Record<
  LibrarySource,
  { label: string; badgeClass: string }
> = {
  purchase: {
    label: "Purchased",
    badgeClass:
      "border-electric-blue/40 bg-electric-blue/15 text-electric-blue",
  },
  free_claim: {
    label: "Free Claim",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  admin_grant: {
    label: "Vault Grant",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
};

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  completed: {
    label: "Completed",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  paid: {
    label: "Paid",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  pending: {
    label: "Pending",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
  created: {
    label: "Created",
    badgeClass: "border-electric-blue/40 bg-electric-blue/15 text-electric-blue",
  },
  failed: {
    label: "Failed",
    badgeClass: "border-crimson/40 bg-crimson/15 text-crimson",
  },
  refunded: {
    label: "Refunded",
    badgeClass: "border-slate-500/40 bg-slate-500/15 text-slate-300",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "border-slate-500/40 bg-slate-500/15 text-slate-400",
  },
};

function formatInrPaise(amountPaise: number): string {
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

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function LibraryBrowser({
  entries,
  orders,
  isDbConfigured,
}: LibraryBrowserProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("games");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedSource, setSelectedSource] = useState<SourceFilter>("all");

  const availableGenres = useMemo(() => {
    const genreSet = new Set<string>();
    for (const entry of entries) {
      for (const g of entry.game?.genre ?? []) {
        genreSet.add(g);
      }
    }
    return Array.from(genreSet).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (selectedSource !== "all" && entry.source !== selectedSource) {
        return false;
      }

      const genres = entry.game?.genre ?? [];
      if (
        selectedGenre !== "all" &&
        !genres.some((g) => g.toLowerCase() === selectedGenre.toLowerCase())
      ) {
        return false;
      }

      if (!q) {
        return true;
      }

      const title = entry.game?.title ?? `Game #${entry.gameId}`;
      const developer = entry.game?.developer ?? "";
      const publisher = entry.game?.publisher ?? "";
      const tags = entry.game?.tags ?? [];

      return (
        title.toLowerCase().includes(q) ||
        developer.toLowerCase().includes(q) ||
        publisher.toLowerCase().includes(q) ||
        genres.some((g) => g.toLowerCase().includes(q)) ||
        tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [entries, searchQuery, selectedGenre, selectedSource]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedGenre !== "all" ||
    selectedSource !== "all";

  function resetFilters() {
    setSearchQuery("");
    setSelectedGenre("all");
    setSelectedSource("all");
  }

  return (
    <div className="space-y-6">
      {!isDbConfigured && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          Supabase environment is not configured. Connect your project
          environment variables to load persisted library entitlements and
          orders.
        </div>
      )}

      {/* Summary Stats & Tab Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Library sections"
          className="inline-flex rounded-xl border border-vault-border bg-vault-surface p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "games"}
            onClick={() => setActiveTab("games")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue ${
              activeTab === "games"
                ? "bg-electric-blue text-vault-bg shadow-sm"
                : "text-slate-300 hover:bg-vault-elevated hover:text-vault-text"
            }`}
          >
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            <span>Owned Games ({entries.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "orders"}
            onClick={() => setActiveTab("orders")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue ${
              activeTab === "orders"
                ? "bg-electric-blue text-vault-bg shadow-sm"
                : "text-slate-300 hover:bg-vault-elevated hover:text-vault-text"
            }`}
          >
            <Receipt className="h-4 w-4" aria-hidden="true" />
            <span>Purchase History ({orders.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-vault-border bg-vault-surface px-3 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Server-verified entitlements</span>
          </span>
        </div>
      </div>

      {activeTab === "games" ? (
        <>
          {/* Filter Controls */}
          <div className="rounded-xl border border-vault-border bg-vault-surface p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-6">
                <label htmlFor="library-search" className="sr-only">
                  Search owned games
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="library-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, developer, genre, or tag..."
                  className="h-11 w-full rounded-lg border border-vault-border bg-vault-bg pl-10 pr-4 text-sm text-vault-text placeholder:text-slate-500 focus:border-electric-blue focus:outline-none"
                />
              </div>

              <div className="relative md:col-span-3">
                <label htmlFor="library-genre" className="sr-only">
                  Filter by genre
                </label>
                <Filter
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <select
                  id="library-genre"
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="h-11 w-full appearance-none rounded-lg border border-vault-border bg-vault-bg pl-10 pr-8 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
                >
                  <option value="all">All Genres</option>
                  {availableGenres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="library-source" className="sr-only">
                  Filter by acquisition source
                </label>
                <select
                  id="library-source"
                  value={selectedSource}
                  onChange={(e) =>
                    setSelectedSource(e.target.value as SourceFilter)
                  }
                  className="h-11 w-full appearance-none rounded-lg border border-vault-border bg-vault-bg px-3.5 text-sm text-vault-text focus:border-electric-blue focus:outline-none"
                >
                  <option value="all">All Sources</option>
                  <option value="purchase">Purchased</option>
                  <option value="free_claim">Free Claims</option>
                  <option value="admin_grant">Vault Grants</option>
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mt-3 flex items-center justify-between border-t border-vault-border pt-3 text-xs text-slate-400">
                <span>
                  Showing {filteredEntries.length} of {entries.length} owned{" "}
                  {entries.length === 1 ? "title" : "titles"}
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 text-electric-blue hover:underline"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset filters</span>
                </button>
              </div>
            )}
          </div>

          {/* Games Grid / Empty States */}
          {entries.length === 0 ? (
            <section
              aria-label="Empty game library"
              className="flex flex-col items-center justify-center rounded-xl border border-vault-border bg-vault-surface px-6 py-16 text-center"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-vault-border bg-vault-elevated">
                <Library className="h-6 w-6 text-slate-400" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-vault-text">
                Your GameVault library is empty
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                Games you purchase or claim for free will appear here with
                verified ownership and order receipts.
              </p>
              <Link
                href="/explore"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-electric-blue px-5 py-2.5 text-sm font-semibold text-vault-bg transition-colors duration-150 hover:bg-electric-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Explore Catalog</span>
              </Link>
            </section>
          ) : filteredEntries.length === 0 ? (
            <section
              aria-label="No matching library games"
              className="flex flex-col items-center justify-center rounded-xl border border-vault-border bg-vault-surface px-6 py-14 text-center"
            >
              <Search className="mb-3 h-8 w-8 text-slate-500" aria-hidden="true" />
              <h2 className="text-base font-semibold text-vault-text">
                No owned games match your filters
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Try clearing your search query or switching genre and source
                filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-vault-border bg-vault-elevated px-4 py-2 text-sm font-medium text-vault-text transition-colors hover:border-electric-blue/60"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEntries.map((entry) => {
                const game = entry.game;
                const title = game?.title ?? `Game #${entry.gameId}`;
                const coverImage = game?.media.coverImage ?? null;
                const genres = game?.genre.slice(0, 3) ?? [];
                const sourceMeta = SOURCE_META[entry.source];

                return (
                  <article
                    key={entry.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-vault-border bg-vault-surface transition-colors duration-150 hover:border-electric-blue/50"
                  >
                    <Link
                      href={`/games/${entry.gameId}`}
                      className="relative aspect-[16/9] w-full overflow-hidden bg-vault-elevated"
                    >
                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt={title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-500">
                          <Gamepad2 className="h-10 w-10" aria-hidden="true" />
                        </div>
                      )}

                      <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-vault-bg/90 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Owned</span>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${sourceMeta.badgeClass}`}
                          >
                            {entry.source === "free_claim" && (
                              <Gift className="h-3 w-3" aria-hidden="true" />
                            )}
                            {entry.source === "admin_grant" && (
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                            )}
                            {entry.source === "purchase" && (
                              <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>{sourceMeta.label}</span>
                          </span>

                          <span className="text-xs text-slate-400">
                            {formatDate(entry.purchasedAt)}
                          </span>
                        </div>

                        <Link
                          href={`/games/${entry.gameId}`}
                          className="line-clamp-1 text-base font-semibold text-vault-text transition-colors hover:text-electric-blue"
                        >
                          {title}
                        </Link>

                        {game?.developer && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                            {game.developer}
                          </p>
                        )}

                        {genres.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {genres.map((genre) => (
                              <span
                                key={genre}
                                className="rounded bg-vault-elevated px-2 py-0.5 text-[11px] text-slate-300"
                              >
                                {genre}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-vault-border pt-3">
                        <span className="text-xs font-medium text-slate-300">
                          {entry.source === "purchase"
                            ? `Paid ${formatInrPaise(entry.purchasePricePaise)}`
                            : entry.source === "free_claim"
                              ? "Free Claim"
                              : "Granted"}
                        </span>

                        <div className="flex items-center gap-2">
                          {entry.orderId && (
                            <Link
                              href={`/orders/${entry.orderId}`}
                              className="inline-flex items-center gap-1 rounded-md border border-vault-border bg-vault-elevated px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-electric-blue/60 hover:text-vault-text"
                            >
                              <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Receipt</span>
                            </Link>
                          )}

                          <Link
                            href={`/games/${entry.gameId}`}
                            className="inline-flex items-center gap-1 rounded-md bg-electric-blue/15 px-2.5 py-1.5 text-xs font-semibold text-electric-blue transition-colors hover:bg-electric-blue hover:text-vault-bg"
                          >
                            <span>Details</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Purchase History Tab */
        <section aria-label="Purchase history" className="space-y-4">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-vault-border bg-vault-surface px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-vault-border bg-vault-elevated">
                <Receipt className="h-6 w-6 text-slate-400" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-vault-text">
                No orders yet
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                Your completed purchases, free claims, and payment receipts will
                be listed here.
              </p>
              <Link
                href="/explore"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-electric-blue px-5 py-2.5 text-sm font-semibold text-vault-bg transition-colors duration-150 hover:bg-electric-blue/90"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Browse Games</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status];
                const items = order.items ?? [];
                const itemSummary =
                  items.length === 0
                    ? "Order items unavailable"
                    : items.length === 1
                      ? items[0].gameTitle
                      : `${items[0].gameTitle} + ${items.length - 1} more`;

                return (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-vault-border bg-vault-surface p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {order.receipt ?? order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      <h3 className="text-sm font-semibold text-vault-text sm:text-base">
                        {itemSummary}
                      </h3>

                      {order.couponCode && (
                        <p className="text-xs text-emerald-400">
                          Coupon applied: {order.couponCode} (Saved{" "}
                          {formatInrPaise(order.discountAmountPaise)})
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-vault-border pt-3 sm:border-t-0 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-slate-400">Total</p>
                        <p className="text-base font-bold text-vault-text">
                          {formatInrPaise(order.totalAmountPaise)}
                        </p>
                      </div>

                      <Link
                        href={`/orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-vault-border bg-vault-elevated px-3.5 py-2 text-xs font-semibold text-vault-text transition-colors hover:border-electric-blue/60 hover:bg-vault-bg"
                      >
                        <Receipt className="h-3.5 w-3.5 text-electric-blue" aria-hidden="true" />
                        <span>View Receipt</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
