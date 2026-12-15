import type { Game } from "@/types/game";

export interface CatalogFilterOptions {
  genre?: string;
  search?: string;
  maxPricePaise?: number;
  limit?: number;
}

/**
 * Formats an integer INR paise amount into a display string (e.g. 299900 -> "₹2,999").
 */
export function formatInrFromPaise(paise: number): string {
  if (!Number.isFinite(paise) || paise <= 0) {
    return "Free";
  }

  const rupees = Math.round(paise / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

/**
 * Sprint 1 skeleton service for game catalog queries.
 * Sprint 2 will wire this to Supabase `games` table and/or normalized catalog data.
 */
export async function getCatalogGames(
  _filters: CatalogFilterOptions = {}
): Promise<Game[]> {
  return [];
}

/**
 * Fetches a single game record by its canonical identifier.
 */
export async function getGameById(
  _id: Game["id"]
): Promise<Game | null> {
  return null;
}

/**
 * Fetches a single game record by URL slug, if supported by the canonical schema.
 */
export async function getGameBySlug(
  _slug: string
): Promise<Game | null> {
  return null;
}
