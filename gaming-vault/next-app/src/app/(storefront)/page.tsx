import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Flame,
  Gamepad2,
  Sparkles,
  Star,
  Tag,
} from "lucide-react";
import { GameCard } from "@/components/store/GameCard";
import { RevealSection } from "@/components/ui/RevealSection";
import {
  formatInrFromPaise,
  getAvailableGenres,
  getFeaturedGames,
  getPopularGames,
  getRecentlyAddedGames,
} from "@/services/gameService";

export default async function HomeStorefrontPage() {
  const [featuredGames, popularGames, recentlyAddedGames, genres] =
    await Promise.all([
      getFeaturedGames(5),
      getPopularGames(4),
      getRecentlyAddedGames(4),
      getAvailableGenres(),
    ]);

  const heroGame = featuredGames[0] ?? null;
  const featuredRail =
    featuredGames.length > 1 ? featuredGames.slice(1, 5) : featuredGames;
  const heroImage =
    heroGame?.media.backgroundImage ?? heroGame?.media.coverImage ?? null;
  const displayGenres = genres.slice(0, 12);

  return (
    <div className="pb-16">
      {/* Cinematic Hero */}
      <section
        aria-label="Featured spotlight"
        className="relative overflow-hidden border-b border-vault-border bg-vault-surface"
      >
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          {heroGame && heroImage && (
            <div className="pointer-events-none absolute inset-0">
              <Image
                src={heroImage}
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover object-center opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-vault-bg via-vault-bg/85 to-vault-bg/30" />
              <div className="absolute inset-0 bg-gradient-to-t from-vault-bg via-transparent to-vault-bg/60" />
            </div>
          )}

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-electric-blue/35 bg-vault-bg/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-electric-blue">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {heroGame ? "Featured Spotlight" : "GameVault 2.0 Storefront"}
            </div>

            {heroGame ? (
              <>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-vault-text sm:text-5xl">
                  {heroGame.title}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                  {heroGame.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-vault-border bg-vault-surface px-3 py-1 font-medium text-slate-200">
                    <Star
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                      aria-hidden="true"
                    />
                    {heroGame.rating.toFixed(1)}
                    <span className="text-slate-400">
                      ({heroGame.ratingCount.toLocaleString("en-IN")})
                    </span>
                  </span>

                  {heroGame.genre.slice(0, 3).map((genre) => (
                    <span
                      key={genre}
                      className="rounded-lg border border-vault-border bg-vault-surface px-3 py-1 text-xs font-medium text-slate-300"
                    >
                      {genre}
                    </span>
                  ))}

                  <span className="rounded-lg border border-electric-blue/30 bg-vault-surface px-3 py-1 font-bold text-vault-text">
                    {formatInrFromPaise(heroGame.price.amountPaise)}
                  </span>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/games/${heroGame.id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-electric-blue px-6 py-3 text-sm font-semibold text-vault-bg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
                  >
                    View Game Details
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/explore"
                    className="inline-flex items-center gap-2 rounded-xl border border-vault-border bg-vault-surface px-6 py-3 text-sm font-semibold text-vault-text transition-colors hover:border-electric-blue/50 focus-visible:outline-2 focus-visible:outline-electric-blue"
                  >
                    <Compass className="h-4 w-4 text-electric-blue" aria-hidden="true" />
                    Explore Catalog
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-vault-text sm:text-5xl">
                  Discover Your Next PC Classic
                </h1>
                <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                  Browse our INR-normalized PC game catalog, compare prices,
                  and curate your personal wishlist.
                </p>
                <div className="mt-8">
                  <Link
                    href="/explore"
                    className="inline-flex items-center gap-2 rounded-xl bg-electric-blue px-6 py-3 text-sm font-semibold text-vault-bg transition-opacity hover:opacity-90"
                  >
                    Explore Catalog
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-12 sm:px-6 lg:px-8">
        {/* Featured Games */}
        <section aria-labelledby="featured-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-electric-blue">
                Curated Picks
              </p>
              <h2
                id="featured-heading"
                className="mt-1 text-2xl font-bold tracking-tight text-vault-text"
              >
                Featured Games
              </h2>
            </div>
            <Link
              href="/explore?sort=rating"
              className="inline-flex items-center gap-1 text-sm font-medium text-electric-blue hover:underline"
            >
              View all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {featuredRail.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredRail.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          ) : (
            <EmptySectionNotice message="Featured games are currently unavailable." />
          )}
        </section>

        {/* Popular Games */}
        <RevealSection
          aria-label="Popular games"
          className="[content-visibility:auto] [contain-intrinsic-size:auto_420px]"
        >
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-crimson">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                Community Favorites
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-vault-text">
                Popular Games
              </h2>
            </div>
            <Link
              href="/explore?sort=popular"
              className="inline-flex items-center gap-1 text-sm font-medium text-electric-blue hover:underline"
            >
              See top rated
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {popularGames.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {popularGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          ) : (
            <EmptySectionNotice message="Popular games could not be loaded." />
          )}
        </RevealSection>

        {/* Recently Added */}
        <RevealSection
          aria-label="Recently added games"
          className="[content-visibility:auto] [contain-intrinsic-size:auto_420px]"
        >
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-electric-blue">
                Latest Releases
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-vault-text">
                Recently Added
              </h2>
            </div>
            <Link
              href="/explore?sort=newest"
              className="inline-flex items-center gap-1 text-sm font-medium text-electric-blue hover:underline"
            >
              Browse newest
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {recentlyAddedGames.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {recentlyAddedGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          ) : (
            <EmptySectionNotice message="No recent releases found." />
          )}
        </RevealSection>

        {/* Browse by Category */}
        <RevealSection
          aria-label="Browse by category"
          className="[content-visibility:auto] [contain-intrinsic-size:auto_260px]"
        >
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-electric-blue">
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                Genres
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-vault-text">
                Browse by Category
              </h2>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 text-sm font-medium text-electric-blue hover:underline"
            >
              All genres
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {displayGenres.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {displayGenres.map((genre) => (
                <Link
                  key={genre}
                  href={`/explore?genre=${encodeURIComponent(genre)}`}
                  className="flex items-center justify-between rounded-xl border border-vault-border bg-vault-surface px-4 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-electric-blue/50 hover:bg-vault-elevated hover:text-electric-blue focus-visible:outline-2 focus-visible:outline-electric-blue"
                >
                  <span className="truncate">{genre}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-500"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          ) : (
            <EmptySectionNotice message="No categories available." />
          )}
        </RevealSection>

        {/* Explore Games CTA */}
        <RevealSection
          aria-label="Explore full catalog"
          className="rounded-2xl border border-vault-border bg-vault-surface p-8 sm:p-10"
        >
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-electric-blue">
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                Full Discovery Catalog
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-vault-text sm:text-3xl">
                Filter by INR Budget, Genre &amp; Deals
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Search across all curated PC titles, find free-to-play gems or
                active discounts, and save your favorites to your GameVault
                wishlist.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/explore?price=free"
                className="inline-flex items-center gap-2 rounded-xl border border-vault-border bg-vault-elevated px-5 py-3 text-sm font-semibold text-vault-text transition-colors hover:border-electric-blue/50"
              >
                Free Games
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-electric-blue px-6 py-3 text-sm font-semibold text-vault-bg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
              >
                Explore All Games
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </RevealSection>
      </div>
    </div>
  );
}

function EmptySectionNotice({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-vault-border bg-vault-surface p-8 text-center text-sm text-slate-400">
      {message}
    </div>
  );
}
