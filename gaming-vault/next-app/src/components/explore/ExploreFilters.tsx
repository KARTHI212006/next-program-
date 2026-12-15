"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { PriceFilter, SortOption } from "@/services/gameService";

interface ExploreFiltersProps {
  availableGenres: string[];
  initialSearch: string;
  initialGenre: string;
  initialPrice: PriceFilter;
  initialSort: SortOption;
  totalResults: number;
}

const PRICE_OPTIONS: { value: PriceFilter; label: string }[] = [
  { value: "all", label: "All Prices" },
  { value: "free", label: "Free to Play" },
  { value: "under-1000", label: "Under ₹1,000" },
  { value: "under-2500", label: "Under ₹2,500" },
  { value: "under-5000", label: "Under ₹5,000" },
  { value: "discounted", label: "On Sale" },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "popular", label: "Most Popular" },
  { value: "rating", label: "Highest Rated" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest Releases" },
  { value: "title-asc", label: "Title: A–Z" },
];

export function ExploreFilters({
  availableGenres,
  initialSearch,
  initialGenre,
  initialPrice,
  initialSort,
  totalResults,
}: ExploreFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [searchValue, setSearchValue] = useState(initialSearch);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchValue(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  function clearSearchDebounce() {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  }

  function pushParams(overrides: {
    q?: string;
    genre?: string;
    price?: PriceFilter;
    sort?: SortOption;
  }) {
    const nextQ = (overrides.q ?? searchValue).trim();
    const nextGenre = overrides.genre ?? initialGenre;
    const nextPrice = overrides.price ?? initialPrice;
    const nextSort = overrides.sort ?? initialSort;

    const params = new URLSearchParams();
    if (nextQ) params.set("q", nextQ);
    if (nextGenre && nextGenre !== "all") params.set("genre", nextGenre);
    if (nextPrice && nextPrice !== "all") params.set("price", nextPrice);
    if (nextSort && nextSort !== "popular") params.set("sort", nextSort);
    // Reset to page 1 on any filter/sort change
    const queryString = params.toString();
    const targetUrl = queryString ? `${pathname}?${queryString}` : pathname;

    startTransition(() => {
      router.push(targetUrl, { scroll: false });
    });
  }

  function handleSearchChange(value: string) {
    setSearchValue(value);
    clearSearchDebounce();
    debounceRef.current = setTimeout(() => {
      pushParams({ q: value });
    }, 250);
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    clearSearchDebounce();
    pushParams({ q: searchValue });
  }

  function handleClearAll() {
    clearSearchDebounce();
    setSearchValue("");
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  }

  const normalizedInitialGenre = initialGenre.trim().toLowerCase();
  const selectedGenre =
    !normalizedInitialGenre || normalizedInitialGenre === "all"
      ? "all"
      : (availableGenres.find(
          (genre) => genre.toLowerCase() === normalizedInitialGenre
        ) ?? "all");

  const hasActiveFilters =
    Boolean(initialSearch.trim()) ||
    (Boolean(initialGenre) && initialGenre !== "all") ||
    initialPrice !== "all" ||
    initialSort !== "popular";

  return (
    <section
      aria-label="Catalog filters"
      className="rounded-xl border border-[#262936] bg-[#14151B] p-4 sm:p-5"
    >
      <form
        onSubmit={handleSearchSubmit}
        className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end"
      >
        {/* Search Input */}
        <div className="md:col-span-5">
          <label
            htmlFor="explore-search"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Search Catalog
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            />
            <input
              id="explore-search"
              type="search"
              value={searchValue}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Title, genre, studio, or tag..."
              className="w-full rounded-lg border border-[#262936] bg-[#08090D] py-2.5 pl-9 pr-9 text-sm text-[#F5F5F5] placeholder:text-neutral-500 transition-colors focus:border-[#547CFF] focus:outline-none focus:ring-2 focus:ring-[#547CFF]/30"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => {
                  if (debounceRef.current) clearTimeout(debounceRef.current);
                  setSearchValue("");
                  pushParams({ q: "" });
                }}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-400 transition-colors hover:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#547CFF]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Genre Filter */}
        <div className="md:col-span-3">
          <label
            htmlFor="explore-genre"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Genre
          </label>
          <select
            id="explore-genre"
            value={selectedGenre}
            onChange={(e) => {
              clearSearchDebounce();
              pushParams({ genre: e.target.value });
            }}
            className="w-full rounded-lg border border-[#262936] bg-[#08090D] px-3 py-2.5 text-sm text-[#F5F5F5] transition-colors focus:border-[#547CFF] focus:outline-none focus:ring-2 focus:ring-[#547CFF]/30"
          >
            <option value="all">All Genres</option>
            {availableGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        {/* Price Filter */}
        <div className="md:col-span-2">
          <label
            htmlFor="explore-price"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Price (INR)
          </label>
          <select
            id="explore-price"
            value={initialPrice}
            onChange={(e) => {
              clearSearchDebounce();
              pushParams({ price: e.target.value as PriceFilter });
            }}
            className="w-full rounded-lg border border-[#262936] bg-[#08090D] px-3 py-2.5 text-sm text-[#F5F5F5] transition-colors focus:border-[#547CFF] focus:outline-none focus:ring-2 focus:ring-[#547CFF]/30"
          >
            {PRICE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="md:col-span-2">
          <label
            htmlFor="explore-sort"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Sort By
          </label>
          <select
            id="explore-sort"
            value={initialSort}
            onChange={(e) => {
              clearSearchDebounce();
              pushParams({ sort: e.target.value as SortOption });
            }}
            className="w-full rounded-lg border border-[#262936] bg-[#08090D] px-3 py-2.5 text-sm text-[#F5F5F5] transition-colors focus:border-[#547CFF] focus:outline-none focus:ring-2 focus:ring-[#547CFF]/30"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </form>

      {/* Status & Clear Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#262936] pt-3 text-xs text-neutral-400">
        <div className="flex items-center gap-2" aria-live="polite">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#547CFF]" aria-hidden="true" />
          <span>
            {isPending
              ? "Updating catalog..."
              : `Showing ${totalResults} ${totalResults === 1 ? "game" : "games"}`}
          </span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#262936] bg-[#1C1E26] px-2.5 py-1 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#547CFF] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#547CFF]"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
