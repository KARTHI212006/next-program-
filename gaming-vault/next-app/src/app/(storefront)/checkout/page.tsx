import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import {
  getOwnedGameIds,
  getRazorpayReadiness,
  resolveCheckoutGames,
} from "@/services/commerceService";
import { CheckoutPanel } from "@/components/commerce/CheckoutPanel";
import type { Game } from "@/types/game";

export const metadata: Metadata = {
  title: "Checkout — GameVault 2.0",
  description: "Review your order and complete purchase via Razorpay.",
};

interface CheckoutPageProps {
  searchParams: Promise<{
    gameId?: string;
    gameIds?: string;
  }>;
}

function parseRequestedGameIds(params: {
  gameId?: string;
  gameIds?: string;
}): number[] {
  const rawTokens: string[] = [];
  if (params.gameId) rawTokens.push(params.gameId);
  if (params.gameIds) {
    rawTokens.push(...params.gameIds.split(","));
  }

  const unique: number[] = [];
  const seen = new Set<number>();

  for (const token of rawTokens) {
    const trimmed = token.trim();
    if (!/^\d+$/.test(trimmed)) continue;
    const id = Number(trimmed);
    if (Number.isInteger(id) && id > 0 && !seen.has(id)) {
      seen.add(id);
      unique.push(id);
    }
  }

  return unique;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const resolvedParams = await searchParams;
  const requestedIds = parseRequestedGameIds(resolvedParams);

  const redirectQuery =
    requestedIds.length === 1
      ? `/checkout?gameId=${requestedIds[0]}`
      : requestedIds.length > 1
        ? `/checkout?gameIds=${requestedIds.join(",")}`
        : "/checkout";

  const user = await requireAuthenticatedUser(redirectQuery);
  const readiness = getRazorpayReadiness();

  let games: Game[] = [];
  let ownedIds: number[] = [];
  let loadError = false;

  if (requestedIds.length > 0) {
    try {
      games = await resolveCheckoutGames(requestedIds);
      const ownedSet = await getOwnedGameIds(
        user.id,
        games.map((g) => g.id)
      );
      ownedIds = Array.from(ownedSet);
    } catch {
      games = [];
      loadError = true;
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-vault-text">
          Checkout
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Signed in as{" "}
          <span className="font-medium text-slate-200">
            {user.email ?? "Vault Member"}
          </span>
          . Prices are verified in INR on the server.
        </p>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-crimson/40 bg-crimson/10 px-4 py-3 text-sm text-red-200"
        >
          Unable to load checkout catalog items right now. Please try again.
        </div>
      ) : null}

      <CheckoutPanel
        initialGames={games}
        initialOwnedGameIds={ownedIds}
        userEmail={user.email}
        razorpayConfigured={readiness.checkoutConfigured}
        databaseConfigured={readiness.databaseConfigured}
      />
    </div>
  );
}
