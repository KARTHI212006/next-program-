import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Receipt } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { formatInrFromPaise } from "@/services/gameService";
import { getUserOrders } from "@/services/libraryService";

export const metadata: Metadata = {
  title: "Orders | GameVault 2.0",
  description: "View your GameVault 2.0 purchase history and order receipts.",
};

export default async function OrdersPage() {
  await requireAuthenticatedUser("/orders");
  const orders = await getUserOrders();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 border-b border-vault-border pb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-electric-blue">
          Purchase History
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-vault-text sm:text-4xl">
          Your Orders
        </h1>
        <p className="text-sm text-slate-400">
          Review verified INR receipts, payment status, and unlocked titles.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-vault-border bg-vault-surface p-8 text-center">
          <Receipt
            className="mx-auto h-10 w-10 text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-lg font-semibold text-vault-text">
            No orders yet
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Explore the catalog to claim free titles or purchase games.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-electric-blue px-4 py-2.5 text-sm font-semibold text-vault-bg transition-colors hover:bg-electric-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
          >
            Explore Catalog
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-2xl border border-vault-border bg-vault-surface p-5 transition-colors hover:border-electric-blue/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-400">
                    Order #{order.id.slice(0, 8)}
                  </p>
                  <p className="mt-1 text-base font-semibold text-vault-text">
                    {order.items?.length ?? 0}{" "}
                    {(order.items?.length ?? 0) === 1 ? "title" : "titles"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold text-vault-text">
                    {formatInrFromPaise(order.totalAmountPaise)}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-slate-400">
                    {order.status}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
