import catalogData from "@/data/games.normalized.json";
import type { Game } from "@/types/game";

export type PriceFilter =
  | "all"
  | "free"
  | "under-1000"
  | "under-2500"
  | "under-5000"
  | "discounted";

export type SortOption =
  | "popular"
  | "rating"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "title-asc";

export interface CatalogFilterOptions {
  genre?: string;
  search?: string;
  maxPricePaise?: number;
  limit?: number;
}

export interface CatalogQueryOptions extends CatalogFilterOptions {
  price?: PriceFilter;
  sort?: SortOption;
  page?: number;
  pageSize?: number;
}

export interface CatalogQueryResult {
  items: Game[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableGenres: string[];
}

const VALID_PRICE_FILTERS = new Set<PriceFilter>([
  "all",
  "free",
  "under-1000",
  "under-2500",
  "under-5000",
  "discounted",
]);

const VALID_SORT_OPTIONS = new Set<SortOption>([
  "popular",
  "rating",
  "price-asc",
  "price-desc",
  "newest",
  "title-asc",
]);

const CATALOG: readonly Game[] = catalogData as Game[];

const GAME_BY_ID = new Map<number, Game>(
  CATALOG.map((game) => [game.id, game])
);

const GENRES_CACHE: string[] = Array.from(
  new Set(CATALOG.flatMap((game) => game.genre))
).sort((a, b) => a.localeCompare(b));

const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function parsePriceFilter(value?: string | null): PriceFilter {
  if (value && VALID_PRICE_FILTERS.has(value as PriceFilter)) {
    return value as PriceFilter;
  }
  return "all";
}

export function parseSortOption(value?: string | null): SortOption {
  if (value && VALID_SORT_OPTIONS.has(value as SortOption)) {
    return value as SortOption;
  }
  return "popular";
}

/**
 * Formats an integer INR paise amount into a display string (e.g. 299900 -> "₹2,999").
 * Never converts twice: expects canonical integer paise from `game.price.amountPaise`.
 */
export function formatInrFromPaise(amountPaise: number): string {
  if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
    return "Free";
  }

  const rupees = Math.round(amountPaise / 100);
  return INR_FORMATTER.format(rupees);
}

function matchesSearch(game: Game, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  if (game.title.toLowerCase().includes(q)) return true;
  if (game.developer?.toLowerCase().includes(q)) return true;
  if (game.publisher?.toLowerCase().includes(q)) return true;
  if (game.genre.some((g) => g.toLowerCase().includes(q))) return true;
  if (game.tags.some((t) => t.toLowerCase().includes(q))) return true;
  return false;
}

function matchesPriceFilter(game: Game, price: PriceFilter): boolean {
  switch (price) {
    case "free":
      return game.price.isFree || game.price.amountPaise === 0;
    case "under-1000":
      return game.price.amountPaise <= 100_000;
    case "under-2500":
      return game.price.amountPaise <= 250_000;
    case "under-5000":
      return game.price.amountPaise <= 500_000;
    case "discounted":
      return game.price.discountPercent > 0;
    case "all":
    default:
      return true;
  }
}

function compareReleaseDateDesc(a: Game, b: Game): number {
  if (a.releaseDate && b.releaseDate) {
    const diff = b.releaseDate.localeCompare(a.releaseDate);
    if (diff !== 0) return diff;
  } else if (a.releaseDate && !b.releaseDate) {
    return -1;
  } else if (!a.releaseDate && b.releaseDate) {
    return 1;
  }
  return b.id - a.id;
}

function sortGames(games: readonly Game[], sort: SortOption): Game[] {
  const copy = [...games];
  switch (sort) {
    case "rating":
      return copy.sort(
        (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount
      );
    case "price-asc":
      return copy.sort(
        (a, b) =>
          a.price.amountPaise - b.price.amountPaise ||
          b.ratingCount - a.ratingCount
      );
    case "price-desc":
      return copy.sort(
        (a, b) =>
          b.price.amountPaise - a.price.amountPaise ||
          b.ratingCount - a.ratingCount
      );
    case "newest":
      return copy.sort(compareReleaseDateDesc);
    case "title-asc":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "popular":
    default:
      return copy.sort(
        (a, b) => b.ratingCount - a.ratingCount || b.rating - a.rating
      );
  }
}

function applyCatalogFilters(options: CatalogQueryOptions): Game[] {
  const { search, genre, price = "all", maxPricePaise } = options;
  const normalizedGenre =
    genre && genre.trim().toLowerCase() !== "all"
      ? genre.trim().toLowerCase()
      : null;

  return CATALOG.filter((game) => {
    if (search && !matchesSearch(game, search)) {
      return false;
    }
    if (
      normalizedGenre &&
      !game.genre.some((g) => g.toLowerCase() === normalizedGenre)
    ) {
      return false;
    }
    if (!matchesPriceFilter(game, price)) {
      return false;
    }
    if (
      typeof maxPricePaise === "number" &&
      Number.isFinite(maxPricePaise) &&
      game.price.amountPaise > maxPricePaise
    ) {
      return false;
    }
    return true;
  });
}

/**
 * Returns the sorted list of all unique genres in the normalized catalog.
 */
export async function getAvailableGenres(): Promise<string[]> {
  return [...GENRES_CACHE];
}

/**
 * Returns catalog games matching optional simple filters.
 */
export async function getCatalogGames(
  filters: CatalogFilterOptions = {}
): Promise<Game[]> {
  const filtered = applyCatalogFilters(filters);
  if (typeof filters.limit === "number" && filters.limit > 0) {
    return filtered.slice(0, filters.limit);
  }
  return filtered;
}

/**
 * Queries the normalized catalog with search, genre, INR price filter, sort, and pagination.
 */
export async function queryCatalogGames(
  options: CatalogQueryOptions = {}
): Promise<CatalogQueryResult> {
  const sort = parseSortOption(options.sort);
  const price = parsePriceFilter(options.price);
  const rawPageSize = Number.isFinite(options.pageSize)
    ? Math.trunc(options.pageSize as number)
    : 12;
  const pageSize = Math.min(48, Math.max(1, rawPageSize || 12));

  const filtered = applyCatalogFilters({
    ...options,
    price,
  });
  const sorted = sortGames(filtered, sort);

  const total = sorted.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  const rawPage = Number.isFinite(options.page)
    ? Math.trunc(options.page as number)
    : 1;
  const page = totalPages === 0 ? 1 : Math.min(totalPages, Math.max(1, rawPage || 1));

  const start = (page - 1) * pageSize;
  const items = sorted.slice(start, start + pageSize);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    availableGenres: [...GENRES_CACHE],
  };
}

const FEATURED_GAMES_CACHE: readonly Game[] = CATALOG.filter(
  (game) =>
    Boolean(game.media.coverImage) && Boolean(game.media.backgroundImage)
).sort(
  (a, b) =>
    b.rating * Math.log10(b.ratingCount + 10) -
    a.rating * Math.log10(a.ratingCount + 10)
);

const POPULAR_GAMES_CACHE: readonly Game[] = sortGames(CATALOG, "popular");

const RECENTLY_ADDED_GAMES_CACHE: readonly Game[] = sortGames(CATALOG, "newest");

/**
 * Fetches a single game record by its canonical integer identifier.
 */
export async function getGameById(id: number | string): Promise<Game | null> {
  if (typeof id === "string") {
    if (!/^\d+$/.test(id)) {
      return null;
    }
  } else if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    return null;
  }
  const numericId = typeof id === "number" ? id : Number(id);
  if (!Number.isSafeInteger(numericId) || numericId <= 0) {
    return null;
  }
  return GAME_BY_ID.get(numericId) ?? null;
}

/**
 * Fetches a single game record by URL slug.
 */
export async function getGameBySlug(slug: string): Promise<Game | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  return CATALOG.find((game) => game.slug.toLowerCase() === normalized) ?? null;
}

/**
 * Fetches multiple games by IDs, preserving the order of the input IDs.
 */
export async function getGamesByIds(ids: number[]): Promise<Game[]> {
  if (!ids.length) return [];
  const results: Game[] = [];
  for (const id of ids) {
    const game = GAME_BY_ID.get(id);
    if (game) {
      results.push(game);
    }
  }
  return results;
}

/**
 * Curated featured games for the storefront hero and featured rail.
 * Prefers games with valid cover and background artwork.
 */
export async function getFeaturedGames(limit = 6): Promise<Game[]> {
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.trunc(limit)) : 6;
  return FEATURED_GAMES_CACHE.slice(0, safeLimit);
}

/**
 * Popular games sorted by rating count and rating score.
 */
export async function getPopularGames(limit = 8): Promise<Game[]> {
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.trunc(limit)) : 8;
  return POPULAR_GAMES_CACHE.slice(0, safeLimit);
}

/**
 * Recently released games sorted by ISO release date descending.
 */
export async function getRecentlyAddedGames(limit = 8): Promise<Game[]> {
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.trunc(limit)) : 8;
  return RECENTLY_ADDED_GAMES_CACHE.slice(0, safeLimit);
}
