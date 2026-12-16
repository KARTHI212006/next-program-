import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Gamepad2,
  Receipt,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { formatInrFromPaise } from "@/services/gameService";
import { getUserOrderById } from "@/services/libraryService";
import type { OrderStatus, PaymentStatus } from "@/types/commerce";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Order Receipt | GameVault 2.0",
  description:
    "View your verified GameVault 2.0 order receipt, line items, and payment status.",
};

const ORDER_STATUS_BADGE: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  completed: {
    label: "Completed",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  paid: {
    label: "Paid",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  pending: {
    label: "Pending",
    className: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
  created: {
    label: "Created",
    className: "border-electric-blue/40 bg-electric-blue/15 text-electric-blue",
  },
  failed: {
    label: "Failed",
    className: "border-crimson/40 bg-crimson/15 text-crimson",
  },
  refunded: {
    label: "Refunded",
    className: "border-slate-500/40 bg-slate-500/15 text-slate-300",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-slate-500/40 bg-slate-500/15 text-slate-400",
  },
};

const PAYMENT_STATUS_BADGE: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  captured: {
    label: "Captured",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  authorized: {
    label: "Authorized",
    className: "border-electric-blue/40 bg-electric-blue/15 text-electric-blue",
  },
  created: {
    label: "Created",
    className: "border-slate-500/40 bg-slate-500/15 text-slate-300",
  },
  failed: {
    label: "Failed",
    className: "border-crimson/40 bg-crimson/15 text-crimson",
  },
  refunded: {
    label: "Refunded",
    className: "border-slate-500/40 bg-slate-500/15 text-slate-300",
  },
};

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const user = await requireAuthenticatedUser(`/orders/${id}`);

  const detail = await getUserOrderById(id);
  if (!detail) {
    notFound();
  }

  const { order, payments } = detail;
  const statusMeta = ORDER_STATUS_BADGE[order.status];
  const items = order.items ?? [];
  const isSettled = order.status === "completed" || order.status === "paid";

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/library"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-vault-text"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Library</span>
        </Link>
      </div>

      {/* Receipt Header */}
      <header className="mb-6 rounded-xl border border-vault-border bg-vault-surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-electric-blue">
              <Receipt className="h-4 w-4" aria-hidden="true" />
              <span>Order Receipt</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-vault-text sm:text-3xl">
              {order.receipt ?? `Order #${order.id.slice(0, 8).toUpperCase()}`}
            </h1>
            <p className="mt-1 font-mono text-xs text-slate-400">
              ID: {order.id}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold ${statusMeta.className}`}
            >
              {isSettled ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : order.status === "failed" || order.status === "cancelled" ? (
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{statusMeta.label}</span>
            </span>
            <span className="text-xs text-slate-400">
              Placed on {formatDateTime(order.createdAt)}
            </span>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-vault-border pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-slate-400">Account</dt>
            <dd className="mt-0.5 truncate font-medium text-vault-text">
              {user.email ?? user.id}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Payment Method</dt>
            <dd className="mt-0.5 font-medium capitalize text-vault-text">
              {order.paymentMethod ??
                (order.totalAmountPaise === 0 ? "Free Claim" : "Razorpay")}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Completed At</dt>
            <dd className="mt-0.5 font-medium text-vault-text">
              {formatDateTime(order.completedAt)}
            </dd>
          </div>
        </dl>
      </header>

      {/* Order Items */}
      <section
        aria-label="Purchased items"
        className="mb-6 overflow-hidden rounded-xl border border-vault-border bg-vault-surface"
      >
        <div className="border-b border-vault-border px-6 py-4">
          <h2 className="text-base font-semibold text-vault-text">
            Items ({items.length})
          </h2>
        </div>

        {items.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-slate-400">
            No line items recorded for this order.
          </div>
        ) : (
          <ul className="divide-y divide-vault-border">
            {items.map((item) => {
              const cover = item.game?.media.coverImage ?? null;
              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <Link
                      href={`/games/${item.gameId}`}
                      className="h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-vault-border bg-vault-elevated"
                    >
                      {cover ? (
                        <img
                          src={cover}
                          alt={item.gameTitle}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-500">
                          <Gamepad2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0">
                      <Link
                        href={`/games/${item.gameId}`}
                        className="block truncate text-sm font-semibold text-vault-text transition-colors hover:text-electric-blue sm:text-base"
                      >
                        {item.gameTitle}
                      </Link>
                      {item.discountAmountPaise > 0 && (
                        <p className="mt-0.5 text-xs text-emerald-400">
                          Discount:{" "}
                          {formatInrFromPaise(item.discountAmountPaise)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-vault-text">
                      {formatInrFromPaise(item.pricePaidPaise)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Totals Summary */}
        <div className="space-y-2 border-t border-vault-border bg-vault-elevated/40 px-6 py-4 text-sm">
          <div className="flex items-center justify-between text-slate-300">
            <span>Subtotal</span>
            <span>{formatInrFromPaise(order.subtotalAmountPaise)}</span>
          </div>

          {order.discountAmountPaise > 0 && (
            <div className="flex items-center justify-between text-emerald-400">
              <span>
                Discount
                {order.couponCode ? ` (${order.couponCode})` : ""}
              </span>
              <span>-{formatInrFromPaise(order.discountAmountPaise)}</span>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-vault-border pt-2.5 text-base font-bold text-vault-text">
            <span>Total Paid ({order.currency})</span>
            <span>{formatInrFromPaise(order.totalAmountPaise)}</span>
          </div>
        </div>
      </section>

      {/* Payment Verification Records */}
      <section
        aria-label="Payment transactions"
        className="overflow-hidden rounded-xl border border-vault-border bg-vault-surface"
      >
        <div className="flex items-center justify-between border-b border-vault-border px-6 py-4">
          <div className="flex items-center gap-2">
            <CreditCard
              className="h-4 w-4 text-electric-blue"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-vault-text">
              Payment Verification
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Server-verified</span>
          </span>
        </div>

        {payments.length === 0 ? (
          <div className="px-6 py-6 text-sm text-slate-400">
            {order.totalAmountPaise === 0
              ? "No external payment required for this free-claim order."
              : "No payment transaction record attached yet."}
          </div>
        ) : (
          <ul className="divide-y divide-vault-border">
            {payments.map((payment) => {
              const pStatus = PAYMENT_STATUS_BADGE[payment.status];
              return (
                <li
                  key={payment.id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${pStatus.className}`}
                      >
                        {pStatus.label}
                      </span>
                      <span className="text-xs font-medium uppercase text-slate-300">
                        {payment.provider}
                        {payment.method ? ` · ${payment.method}` : ""}
                      </span>
                    </div>
                    <p className="font-mono text-xs text-slate-400">
                      Order: {payment.razorpayOrderId}
                      {payment.razorpayPaymentId
                        ? ` · Payment: ${payment.razorpayPaymentId}`
                        : ""}
                    </p>
                    {payment.errorDescription && (
                      <p className="text-xs text-crimson">
                        {payment.errorDescription}
                      </p>
                    )}
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-sm font-semibold text-vault-text">
                      {formatInrFromPaise(payment.amountPaise)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {payment.verifiedAt
                        ? `Verified ${formatDateTime(payment.verifiedAt)}`
                        : `Created ${formatDateTime(payment.createdAt)}`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
