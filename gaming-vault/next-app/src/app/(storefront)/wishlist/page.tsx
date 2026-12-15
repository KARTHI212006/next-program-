import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Heart, Trash2 } from "lucide-react";
import { removeFromWishlistAction } from "@/app/(storefront)/wishlist/actions";
import { GameCard } from "@/components/store/GameCard";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { getGamesByIds } from "@/services/gameService";
import { getUserWishlistGameIds } from "@/services/wishlistService";

export const metadata: Metadata = {
  title: "Wishlist | GameVault 2.0",
  description:
    "View and manage the PC games saved to your GameVault wishlist.",
};

export default async function WishlistPage() {
  await requireAuthenticatedUser("/wishlist");

  const wishlistIds = await getUserWishlistGameIds();
  const games = await getGamesByIds(wishlistIds);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-3 border-b border-vault-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-crimson">
            <Heart className="h-4 w-4 fill-crimson" aria-hidden="true" />
            <span>Saved Collection</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-vault-text sm:text-4xl">
            Your Wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {games.length === 0
              ? "Save games you want to track for deals and releases."
              : `${games.length} ${games.length === 1 ? "game" : "games"} saved to your wishlist.`}
          </p>
        </div>

        <Link
          href="/explore"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-vault-border bg-vault-surface px-4 py-2 text-sm font-medium text-vault-text transition-colors duration-150 hover:border-electric-blue/60 hover:bg-vault-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue sm:self-auto"
        >
          <Compass className="h-4 w-4 text-electric-blue" aria-hidden="true" />
          <span>Browse Catalog</span>
        </Link>
      </header>

      {games.length === 0 ? (
        <section
          aria-label="Empty wishlist"
          className="flex flex-col items-center justify-center rounded-xl border border-vault-border bg-vault-surface px-6 py-16 text-center"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-vault-border bg-vault-elevated">
            <Heart className="h-6 w-6 text-slate-400" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-vault-text">
            Your wishlist is empty
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-400">
            Explore the catalog and select &ldquo;Add to Wishlist&rdquo; on any
            game page to keep track of titles you want to play.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-electric-blue px-5 py-2.5 text-sm font-semibold text-vault-bg transition-colors duration-150 hover:bg-electric-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explore Games</span>
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {games.map((game) => (
            <div key={game.id} className="flex flex-col gap-2.5">
              <GameCard game={game} />
              <form
                action={async () => {
                  "use server";
                  await removeFromWishlistAction(game.id);
                }}
              >
                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-vault-border bg-vault-surface px-3 py-2 text-xs font-medium text-slate-300 transition-colors duration-150 hover:border-crimson/50 hover:bg-crimson/10 hover:text-vault-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                >
                  <Trash2 className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
                  <span>Remove from Wishlist</span>
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
