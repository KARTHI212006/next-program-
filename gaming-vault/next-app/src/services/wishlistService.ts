import { getCurrentUserOptional } from "@/lib/auth/server";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Checks whether the currently authenticated user has wishlisted the given game.
 * Degrades gracefully to `false` when unauthenticated, unconfigured, or on query failure.
 */
export async function isGameWishlisted(gameId: number): Promise<boolean> {
  if (!Number.isInteger(gameId) || gameId <= 0) {
    return false;
  }

  if (!hasPublicSupabaseEnv()) {
    return false;
  }

  try {
    const user = await getCurrentUserOptional();
    if (!user) {
      return false;
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", user.id)
      .eq("game_id", gameId)
      .maybeSingle();

    if (error) {
      return false;
    }

    return Boolean(data);
  } catch {
    return false;
  }
}

/**
 * Returns the list of game IDs wishlisted by the currently authenticated user,
 * ordered from most recently added to oldest.
 * Degrades gracefully to `[]` when unauthenticated, unconfigured, or on query failure.
 */
export async function getUserWishlistGameIds(): Promise<number[]> {
  if (!hasPublicSupabaseEnv()) {
    return [];
  }

  try {
    const user = await getCurrentUserOptional();
    if (!user) {
      return [];
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("wishlists")
      .select("game_id")
      .eq("user_id", user.id)
      .order("added_at", { ascending: false });

    if (error || !Array.isArray(data)) {
      return [];
    }

    return data
      .map((row) => Number(row.game_id))
      .filter((id) => Number.isInteger(id) && id > 0);
  } catch {
    return [];
  }
}
