import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Cpu,
  ExternalLink,
  HardDrive,
  ImageOff,
  Info,
  MemoryStick,
  Monitor,
  Star,
} from "lucide-react";
import { ScreenshotGallery } from "@/components/games/ScreenshotGallery";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { getCurrentUserOptional } from "@/lib/auth/server";
import { formatInrFromPaise, getGameById } from "@/services/gameService";
import { isGameWishlisted } from "@/services/wishlistService";

interface GameDetailPageProps {
  params: Promise<{ id: string }>;
}

function stripHtmlToParagraphs(raw: string): string[] {
  if (!raw) return [];

  const withBreaks = raw
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(?:p|div|li|h[1-6]|tr)\s*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const decoded = withBreaks
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, " ");

  return decoded
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 0);
}

function formatReleaseDate(
  releaseDate: string | null,
  releaseDateRaw: string | null
): string {
  if (releaseDate) {
    const parsed = new Date(`${releaseDate}T00:00:00Z`);
    if (!Number.isNaN(parsed.getTime())) {
      return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(parsed);
    }
  }
  if (releaseDateRaw && releaseDateRaw.trim().length > 0) {
    return releaseDateRaw.trim();
  }
  return "Release date unavailable";
}

function buildExternalStoreLinks(title: string) {
  const encoded = encodeURIComponent(title);
  return [
    {
      name: "Steam",
      href: `https://store.steampowered.com/search/?term=${encoded}`,
    },
    {
      name: "Epic Games Store",
      href: `https://store.epicgames.com/en-US/browse?q=${encoded}`,
    },
    {
      name: "GOG",
      href: `https://www.gog.com/en/games?query=${encoded}`,
    },
  ];
}

export async function generateMetadata({
  params,
}: GameDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const game = await getGameById(id);

  if (!game) {
    return {
      title: "Game Not Found | GameVault 2.0",
    };
  }

  return {
    title: `${game.title} | GameVault 2.0`,
    description: game.description,
  };
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  const { id } = await params;
  const game = await getGameById(id);

  if (!game) {
    notFound();
  }

  const user = await getCurrentUserOptional();
  let initialWishlisted = false;
  if (user) {
    try {
      initialWishlisted = await isGameWishlisted(game.id);
    } catch {
      initialWishlisted = false;
    }
  }

  const heroBackdrop = game.media.backgroundImage ?? game.media.coverImage;
  const paragraphs = stripHtmlToParagraphs(
    game.longDescription || game.description
  );
  const formattedDate = formatReleaseDate(
    game.releaseDate,
    game.releaseDateRaw
  );
  const storeLinks = buildExternalStoreLinks(game.title);

  const specRows: Array<{
    label: string;
    value: string | null;
    icon: typeof Monitor;
  }> = game.minRequirements
    ? [
        { label: "OS", value: game.minRequirements.os, icon: Monitor },
        { label: "Processor", value: game.minRequirements.cpu, icon: Cpu },
        {
          label: "Memory",
          value: game.minRequirements.ram,
          icon: MemoryStick,
        },
        { label: "Graphics", value: game.minRequirements.gpu, icon: Monitor },
        {
          label: "Storage",
          value: game.minRequirements.storage,
          icon: HardDrive,
        },
      ]
    : [];

  return (
    <div className="relative min-h-screen bg-vault-bg text-vault-text">
      {heroBackdrop && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden"
          aria-hidden="true"
        >
          <Image
            src={heroBackdrop}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-vault-bg/40 via-vault-bg/80 to-vault-bg" />
        </div>
      )}

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-electric-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded-md px-1 py-0.5"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Explore
          </Link>
        </div>

        {/* Hero Summary */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-vault-border bg-vault-surface">
              {game.media.coverImage ? (
                <Image
                  src={game.media.coverImage}
                  alt={`${game.title} cover artwork`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-vault-elevated px-6 text-center">
                  <ImageOff
                    className="mb-2 h-8 w-8 text-slate-500"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium text-slate-300">
                    Cover artwork unavailable
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="space-y-4">
              {game.genre.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {game.genre.map((g) => (
                    <Link
                      key={g}
                      href={`/explore?genre=${encodeURIComponent(g)}`}
                      className="rounded-md border border-vault-border bg-vault-surface px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-electric-blue hover:text-vault-text"
                    >
                      {g}
                    </Link>
                  ))}
                </div>
              )}

              <h1 className="text-3xl font-bold tracking-tight text-vault-text sm:text-4xl">
                {game.title}
              </h1>

              <p className="text-base leading-relaxed text-slate-300">
                {game.description}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
                <div className="flex items-center gap-1.5">
                  <Star
                    className="h-4 w-4 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-vault-text">
                    {game.rating.toFixed(1)}
                  </span>
                  <span className="text-slate-400">
                    ({game.ratingCount.toLocaleString("en-IN")} ratings)
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Calendar
                    className="h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>{formattedDate}</span>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 pt-1 text-sm sm:grid-cols-2">
                <div className="rounded-lg border border-vault-border bg-vault-surface px-3.5 py-2.5">
                  <dt className="text-xs text-slate-400">Developer</dt>
                  <dd className="mt-0.5 font-medium text-vault-text">
                    {game.developer ?? "Unavailable"}
                  </dd>
                </div>
                <div className="rounded-lg border border-vault-border bg-vault-surface px-3.5 py-2.5">
                  <dt className="text-xs text-slate-400">Publisher</dt>
                  <dd className="mt-0.5 font-medium text-vault-text">
                    {game.publisher ?? "Unavailable"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Price & Wishlist Actions */}
            <div className="flex flex-col gap-4 rounded-xl border border-vault-border bg-vault-surface p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold text-vault-text">
                  {formatInrFromPaise(game.price.amountPaise)}
                </span>
                {game.price.discountPercent > 0 && (
                  <>
                    <span className="text-sm text-slate-400 line-through">
                      {formatInrFromPaise(game.price.originalAmountPaise)}
                    </span>
                    <span className="rounded bg-crimson px-2 py-0.5 text-xs font-semibold text-white">
                      -{game.price.discountPercent}%
                    </span>
                  </>
                )}
              </div>

              <WishlistButton
                gameId={game.id}
                initialWishlisted={initialWishlisted}
                isAuthenticated={Boolean(user)}
                redirectTo={`/games/${game.id}`}
              />
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Screenshots */}
            <section aria-labelledby="screenshots-heading">
              <h2
                id="screenshots-heading"
                className="mb-4 text-xl font-semibold text-vault-text"
              >
                Screenshots
              </h2>
              <ScreenshotGallery
                title={game.title}
                screenshots={game.media.screenshots}
              />
            </section>

            {/* About */}
            <section aria-labelledby="about-heading">
              <h2
                id="about-heading"
                className="mb-4 text-xl font-semibold text-vault-text"
              >
                About This Game
              </h2>
              <div className="space-y-4 rounded-xl border border-vault-border bg-vault-surface p-6 text-sm leading-relaxed text-slate-300">
                {paragraphs.length > 0 ? (
                  paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))
                ) : (
                  <p className="text-slate-400">
                    No detailed description available.
                  </p>
                )}

                {game.tags.length > 0 && (
                  <div className="border-t border-vault-border pt-4">
                    <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                      Tags
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {game.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-vault-border bg-vault-elevated px-2.5 py-1 text-xs text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Reviews */}
            <section aria-labelledby="reviews-heading">
              <h2
                id="reviews-heading"
                className="mb-4 text-xl font-semibold text-vault-text"
              >
                Community Reviews
              </h2>
              {game.reviews.length > 0 ? (
                <div className="space-y-3">
                  {game.reviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-xl border border-vault-border bg-vault-surface p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-vault-text">
                          {review.author}
                        </span>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1 font-medium text-amber-400">
                            <Star
                              className="h-3.5 w-3.5 fill-amber-400"
                              aria-hidden="true"
                            />
                            {review.rating}/5
                          </span>
                          <span>{review.date}</span>
                        </div>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                        {review.text}
                      </p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-vault-border bg-vault-surface p-6 text-sm text-slate-400">
                  No community reviews available yet.
                </div>
              )}
            </section>
          </div>

          {/* Sidebar: External Store Links & System Requirements */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Verified External Store Links */}
            <section
              aria-labelledby="store-links-heading"
              className="rounded-xl border border-vault-border bg-vault-surface p-5"
            >
              <h2
                id="store-links-heading"
                className="text-lg font-semibold text-vault-text"
              >
                Official Storefronts
              </h2>
              <p className="mt-1.5 flex items-start gap-2 text-xs leading-relaxed text-slate-400">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-blue"
                  aria-hidden="true"
                />
                <span>
                  GameVault is a discovery catalog and does not own third-party
                  titles or provide direct downloads. Verify availability and
                  purchase directly on official stores:
                </span>
              </p>

              <div className="mt-4 space-y-2.5">
                {storeLinks.map((store) => (
                  <a
                    key={store.name}
                    href={store.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-between rounded-lg border border-vault-border bg-vault-elevated px-4 py-2.5 text-sm font-medium text-vault-text transition-colors hover:border-electric-blue hover:text-electric-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
                  >
                    <span>Search on {store.name}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>

            {/* System Requirements */}
            <section
              aria-labelledby="requirements-heading"
              className="rounded-xl border border-vault-border bg-vault-surface p-5"
            >
              <h2
                id="requirements-heading"
                className="text-lg font-semibold text-vault-text"
              >
                Minimum System Requirements
              </h2>

              {game.minRequirements === null ? (
                <p className="mt-3 text-sm text-slate-400">
                  Minimum system requirements are unavailable for this title.
                </p>
              ) : (
                <dl className="mt-4 space-y-3 text-sm">
                  {specRows.map(({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-lg border border-vault-border bg-vault-elevated px-3.5 py-2.5"
                    >
                      <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {label}
                      </dt>
                      <dd className="mt-1 text-sm text-vault-text">
                        {value ?? (
                          <span className="text-slate-400">Not specified</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
