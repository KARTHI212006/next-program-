"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { formatInrFromPaise } from "@/services/gameService";
import type { CouponSummary, RazorpayOrderPayload } from "@/types/commerce";
import type { Game } from "@/types/game";

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: { error?: { description?: string } }) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

export interface CheckoutPanelProps {
  initialGames: Game[];
  initialOwnedGameIds: number[];
  userEmail: string | null;
  razorpayConfigured: boolean;
  databaseConfigured: boolean;
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPanel({
  initialGames,
  initialOwnedGameIds,
  userEmail,
  razorpayConfigured,
  databaseConfigured,
}: CheckoutPanelProps) {
  const [games, setGames] = useState<Game[]>(initialGames);
  const [ownedSet] = useState<Set<number>>(() => new Set(initialOwnedGameIds));
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponSummary | null>(
    null
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<{
    internalOrderId: string;
    grantedGameIds: number[];
    isFree: boolean;
  } | null>(null);

  const purchasableGames = games.filter((g) => !ownedSet.has(g.id));
  const ownedGamesInList = games.filter((g) => ownedSet.has(g.id));

  const subtotalPaise = purchasableGames.reduce(
    (sum, g) => sum + Math.max(0, g.price.amountPaise),
    0
  );
  const discountPaise = appliedCoupon
    ? Math.min(subtotalPaise, appliedCoupon.discountAmountPaise)
    : 0;
  const totalPaise = Math.max(0, subtotalPaise - discountPaise);

  const isFreeOrder = purchasableGames.length > 0 && totalPaise === 0;
  const canPayPaidOrder = razorpayConfigured && databaseConfigured;
  const canSubmitOrder =
    purchasableGames.length > 0 &&
    databaseConfigured &&
    (isFreeOrder || razorpayConfigured);

  function handleRemoveGame(gameId: number) {
    setGames((prev) => prev.filter((g) => g.id !== gameId));
    setAppliedCoupon(null);
    setCouponError(null);
    setCheckoutError(null);
  }

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = couponInput.trim();
    if (!code || purchasableGames.length === 0) return;

    setIsApplyingCoupon(true);
    setCouponError(null);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameIds: purchasableGames.map((g) => g.id),
          couponCode: code,
          quoteOnly: true,
        }),
      });

      const data = (await res.json()) as {
        coupon?: CouponSummary | null;
        couponError?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponError(data.error ?? "Could not validate coupon.");
        return;
      }

      if (data.couponError) {
        setAppliedCoupon(null);
        setCouponError(data.couponError);
        return;
      }

      if (data.coupon) {
        setAppliedCoupon(data.coupon);
        setCouponInput(data.coupon.code);
      } else {
        setAppliedCoupon(null);
        setCouponError("Coupon could not be applied.");
      }
    } catch {
      setCouponError("Network error while validating coupon.");
    } finally {
      setIsApplyingCoupon(false);
    }
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  }

  async function handleCheckoutSubmit() {
    if (!canSubmitOrder || isProcessing) return;

    setIsProcessing(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameIds: purchasableGames.map((g) => g.id),
          couponCode: appliedCoupon?.code,
        }),
      });

      const data = (await res.json()) as
        | {
            freeClaimed: true;
            internalOrderId: string;
            grantedGameIds: number[];
          }
        | RazorpayOrderPayload
        | { error?: string };

      if (!res.ok) {
        setCheckoutError(
          ("error" in data && data.error) ||
            "Unable to start checkout. Please try again."
        );
        setIsProcessing(false);
        return;
      }

      if ("freeClaimed" in data && data.freeClaimed) {
        setCompletedOrder({
          internalOrderId: data.internalOrderId,
          grantedGameIds: data.grantedGameIds,
          isFree: true,
        });
        setIsProcessing(false);
        return;
      }

      const orderPayload = data as RazorpayOrderPayload;
      const scriptLoaded = await loadRazorpayCheckoutScript();
      if (!scriptLoaded || !window.Razorpay) {
        setCheckoutError(
          "Could not load Razorpay Checkout script. Please check your network or ad blocker and try again."
        );
        setIsProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderPayload.keyId,
        amount: orderPayload.amountPaise,
        currency: orderPayload.currency,
        name: "GameVault 2.0",
        description:
          purchasableGames.length === 1
            ? purchasableGames[0].title
            : `${purchasableGames.length} games in GameVault`,
        order_id: orderPayload.razorpayOrderId,
        prefill: {
          email: orderPayload.prefill?.email ?? userEmail ?? undefined,
          name: orderPayload.prefill?.name,
        },
        notes: orderPayload.notes,
        theme: { color: "#547cff" },
        handler: async (response: RazorpayHandlerResponse) => {
          try {
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                internalOrderId: orderPayload.internalOrderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = (await verifyRes.json()) as {
              status?: "fulfilled" | "already_fulfilled";
              internalOrderId?: string;
              grantedGameIds?: number[];
              error?: string;
            };

            if (!verifyRes.ok) {
              setCheckoutError(
                verifyData.error ??
                  "Payment verification failed. Contact support if debited."
              );
              setIsProcessing(false);
              return;
            }

            setCompletedOrder({
              internalOrderId:
                verifyData.internalOrderId ?? orderPayload.internalOrderId,
              grantedGameIds:
                verifyData.grantedGameIds ?? purchasableGames.map((g) => g.id),
              isFree: false,
            });
          } catch {
            setCheckoutError(
              "Network error while verifying payment. Your webhook will reconcile if captured."
            );
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      });

      rzp.on("payment.failed", (failure) => {
        setCheckoutError(
          failure.error?.description ?? "Payment failed in Razorpay Checkout."
        );
        setIsProcessing(false);
      });

      rzp.open();
    } catch {
      setCheckoutError("Network error while initializing checkout.");
      setIsProcessing(false);
    }
  }

  if (completedOrder) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-vault-surface p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-vault-text">
          {completedOrder.isFree
            ? "Games Claimed Successfully!"
            : "Payment Verified & Unlocked!"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
          {completedOrder.grantedGameIds.length} title(s) have been added to your
          Vault Library.
        </p>
        <p className="mt-2 font-mono text-xs text-slate-400">
          Order ID: {completedOrder.internalOrderId}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/library"
            className="inline-flex items-center justify-center rounded-lg bg-electric-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-electric-blue/90"
          >
            Go to My Library
          </Link>
          <Link
            href={`/orders/${completedOrder.internalOrderId}`}
            className="inline-flex items-center justify-center rounded-lg border border-vault-border bg-vault-elevated px-5 py-2.5 text-sm font-semibold text-vault-text transition-colors hover:border-electric-blue/50"
          >
            View Receipt
          </Link>
        </div>
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="rounded-2xl border border-vault-border bg-vault-surface p-8 text-center">
        <h2 className="text-xl font-semibold text-vault-text">
          Your checkout queue is empty
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Select a game from the GameVault catalog to review pricing and
          complete checkout.
        </p>
        <Link
          href="/explore"
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-electric-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-electric-blue/90"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Selected Games */}
      <div className="space-y-4 lg:col-span-7">
        <div className="rounded-2xl border border-vault-border bg-vault-surface p-6">
          <h2 className="text-lg font-semibold text-vault-text">
            Order Items ({purchasableGames.length})
          </h2>

          {ownedGamesInList.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              <p className="font-medium">
                Already in your library ({ownedGamesInList.length}):
              </p>
              <ul className="mt-1 list-inside list-disc text-xs text-amber-300/90">
                {ownedGamesInList.map((g) => (
                  <li key={g.id}>{g.title}</li>
                ))}
              </ul>
              <Link
                href="/library"
                className="mt-2 inline-block text-xs font-semibold text-amber-300 underline hover:text-amber-200"
              >
                Open Vault Library
              </Link>
            </div>
          )}

          <div className="mt-4 divide-y divide-vault-border">
            {games.map((game) => {
              const isOwned = ownedSet.has(game.id);
              return (
                <div
                  key={game.id}
                  className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-vault-border bg-vault-elevated">
                      {game.media.coverImage ? (
                        <img
                          src={game.media.coverImage}
                          alt={game.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                          No Art
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/games/${game.id}`}
                        className="block truncate text-sm font-semibold text-vault-text hover:text-electric-blue"
                      >
                        {game.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {game.genre.slice(0, 2).join(" • ") || "PC Digital"}
                      </p>
                      {isOwned && (
                        <span className="mt-1 inline-block rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          Owned
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-vault-text">
                        {formatInrFromPaise(game.price.amountPaise)}
                      </p>
                      {game.price.discountPercent > 0 && (
                        <p className="text-xs text-slate-500 line-through">
                          {formatInrFromPaise(game.price.originalAmountPaise)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveGame(game.id)}
                      aria-label={`Remove ${game.title}`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-vault-elevated hover:text-crimson"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Security Assurance */}
        <div className="flex items-start gap-3 rounded-xl border border-vault-border bg-vault-surface/60 p-4 text-xs text-slate-400">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-electric-blue"
            aria-hidden="true"
          />
          <p>
            All prices are verified server-side in INR paise. Payments are
            processed via Razorpay and fulfilled only after HMAC-SHA256
            signature verification.
          </p>
        </div>
      </div>

      {/* Right: Summary & Payment */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-2xl border border-vault-border bg-vault-surface p-6">
          <h2 className="text-lg font-semibold text-vault-text">
            Order Summary
          </h2>

          {/* Coupon Form */}
          {purchasableGames.length > 0 && subtotalPaise > 0 && (
            <form onSubmit={handleApplyCoupon} className="mt-4">
              <label
                htmlFor="coupon-code"
                className="block text-xs font-medium text-slate-400"
              >
                Promo / Coupon Code
              </label>
              <div className="mt-1.5 flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="coupon-code"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="VAULT20"
                    disabled={Boolean(appliedCoupon) || isApplyingCoupon}
                    className="w-full rounded-lg border border-vault-border bg-vault-elevated py-2 pr-3 pl-9 text-sm text-vault-text placeholder:text-slate-500 focus:border-electric-blue focus:outline-none disabled:opacity-60"
                  />
                </div>
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="inline-flex items-center gap-1 rounded-lg border border-vault-border bg-vault-elevated px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isApplyingCoupon || !couponInput.trim()}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-vault-border bg-vault-elevated px-4 py-2 text-xs font-semibold text-vault-text transition-colors hover:border-electric-blue/60 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isApplyingCoupon ? "Checking..." : "Apply"}
                  </button>
                )}
              </div>
              {couponError && (
                <p role="alert" className="mt-1.5 text-xs text-crimson">
                  {couponError}
                </p>
              )}
              {appliedCoupon && (
                <p className="mt-1.5 text-xs text-emerald-400">
                  Coupon {appliedCoupon.code} applied (-
                  {formatInrFromPaise(appliedCoupon.discountAmountPaise)})
                </p>
              )}
            </form>
          )}

          {/* Totals */}
          <dl className="mt-5 space-y-2.5 border-t border-vault-border pt-4 text-sm">
            <div className="flex justify-between text-slate-300">
              <dt>Subtotal</dt>
              <dd>{formatInrFromPaise(subtotalPaise)}</dd>
            </div>
            {discountPaise > 0 && (
              <div className="flex justify-between text-emerald-400">
                <dt>Coupon Discount</dt>
                <dd>-{formatInrFromPaise(discountPaise)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-vault-border pt-3 text-base font-bold text-vault-text">
              <dt>Total (INR)</dt>
              <dd>{formatInrFromPaise(totalPaise)}</dd>
            </div>
          </dl>

          {/* Missing Server Configuration Banner */}
          {(!databaseConfigured || (!isFreeOrder && !canPayPaidOrder)) && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-semibold text-amber-100">
                    {!databaseConfigured
                      ? "Checkout database not configured"
                      : "Razorpay test keys not configured"}
                  </p>
                  <p className="text-amber-200/80">
                    {!databaseConfigured
                      ? "Set SUPABASE_SERVICE_ROLE_KEY on the server to enable order persistence and library fulfillment."
                      : "Add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and RAZORPAY_WEBHOOK_SECRET in next-app/.env.local to enable Razorpay Checkout."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {checkoutError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-crimson/40 bg-crimson/10 p-3 text-xs text-crimson"
            >
              {checkoutError}
            </div>
          )}

          <button
            type="button"
            onClick={handleCheckoutSubmit}
            disabled={!canSubmitOrder || isProcessing}
            className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-electric-blue px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-electric-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Processing...</span>
              </>
            ) : isFreeOrder ? (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Claim Free Game(s)</span>
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>
                  Pay {formatInrFromPaise(totalPaise)} with Razorpay
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
