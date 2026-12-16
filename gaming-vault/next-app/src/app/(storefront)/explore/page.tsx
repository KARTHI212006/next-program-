import type { Metadata } from "next";
import Link from "next/link";
import { Compass, RotateCcw } from "lucide-react";
import { ExploreFilters } from "@/components/explore/ExploreFilters";
import { Pagination } from "@/components/explore/Pagination";
import { GameCard } from "@/components/store/GameCard";
import {
  parsePriceFilter,
  parseSortOption,
  queryCatalogGames,
} from "@/services/gameService";

export const metadata: Metadata = {
  title: "Explore Games | GameVault",
  description:
    "Browse, search, and filter the GameVault catalog by genre, INR price, and player rating.",
};

interface ExplorePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(
  value: string | string[] | undefined
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const raw = await searchParams;
  const search = firstParam(raw.q)?.trim() ?? "";
  const genre = firstParam(raw.genre)?.trim() ?? "all";
  const price = parsePriceFilter(firstParam(raw.price));
  const sort = parseSortOption(firstParam(raw.sort));
  const pageParam = Number(firstParam(raw.page) ?? "1");
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const result = await queryCatalogGames({
    search,
    genre,
    price,
    sort,
    page,
    pageSize: 12,
  });

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#547CFF]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Catalog Discovery</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#F5F5F5] sm:text-4xl">
            Explore Games
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Search and filter {result.total > 0 ? "verified" : "catalog"} titles
            with canonical INR pricing.
          </p>
        </div>

        {result.totalPages > 1 && (
          <p className="text-xs font-medium text-neutral-400">
            Page {result.page} of {result.totalPages}
          </p>
        )}
      </header>

      <ExploreFilters
        availableGenres={result.availableGenres}
        initialSearch={search}
        initialGenre={genre}
        initialPrice={price}
        initialSort={sort}
        totalResults={result.total}
      />

      {result.items.length === 0 ? (
        <div
          role="status"
          className="mt-10 flex flex-col items-center justify-center rounded-xl border border-[#262936] bg-[#14151B] px-6 py-16 text-center"
        >
          <Compass
            className="mb-3 h-10 w-10 text-neutral-500"
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-[#F5F5F5]">
            No games match your filters
          </h2>
          <p className="mt-1 max-w-md text-sm text-neutral-400">
            Try clearing your search query or broadening the genre and INR price
            filters.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#547CFF] px-4 py-2.5 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#6B8FFF] focus:outline-none focus:ring-2 focus:ring-[#547CFF] focus:ring-offset-2 focus:ring-offset-[#08090D]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset all filters
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.items.map((game, index) => (
              <GameCard key={game.id} game={game} priority={index < 4} />
            ))}
          </div>

          <Pagination
            currentPage={result.page}
            totalPages={result.totalPages}
            basePath="/explore"
            queryParams={{
              q: search || undefined,
              genre: genre !== "all" ? genre : undefined,
              price: price !== "all" ? price : undefined,
              sort: sort !== "popular" ? sort : undefined,
            }}
          />
        </>
      )}
    </div>
  );
}
