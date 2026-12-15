"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export type WishlistActionResult = {
  ok: boolean;
  wishlisted: boolean;
  error?: string;
};

function isValidGameId(gameId: number): boolean {
  return Number.isInteger(gameId) && gameId > 0;
}

function revalidateWishlistPaths(gameId: number): void {
  revalidatePath("/wishlist");
  revalidatePath(`/games/${gameId}`);
}

export async function addToWishlistAction(
  gameId: number
): Promise<WishlistActionResult> {
  if (!isValidGameId(gameId)) {
    return {
      ok: false,
      wishlisted: false,
      error: "Invalid game identifier.",
    };
  }

  const user = await requireAuthenticatedUser(`/games/${gameId}`);

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("wishlists")
      .upsert(
        {
          user_id: user.id,
          game_id: gameId,
        },
        {
          onConflict: "user_id,game_id",
          ignoreDuplicates: true,
        }
      );

    if (error) {
      return {
        ok: false,
        wishlisted: false,
        error: "Unable to add game to wishlist.",
      };
    }

    revalidateWishlistPaths(gameId);
    return { ok: true, wishlisted: true };
  } catch {
    return {
      ok: false,
      wishlisted: false,
      error: "Unable to add game to wishlist.",
    };
  }
}

export async function removeFromWishlistAction(
  gameId: number
): Promise<WishlistActionResult> {
  if (!isValidGameId(gameId)) {
    return {
      ok: false,
      wishlisted: true,
      error: "Invalid game identifier.",
    };
  }

  const user = await requireAuthenticatedUser("/wishlist");

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("wishlists")
      .delete()
      .eq("user_id", user.id)
      .eq("game_id", gameId);

    if (error) {
      return {
        ok: false,
        wishlisted: true,
        error: "Unable to remove game from wishlist.",
      };
    }

    revalidateWishlistPaths(gameId);
    return { ok: true, wishlisted: false };
  } catch {
    return {
      ok: false,
      wishlisted: true,
      error: "Unable to remove game from wishlist.",
    };
  }
}

export async function toggleWishlistAction(
  gameId: number
): Promise<WishlistActionResult> {
  if (!isValidGameId(gameId)) {
    return {
      ok: false,
      wishlisted: false,
      error: "Invalid game identifier.",
    };
  }

  const user = await requireAuthenticatedUser(`/games/${gameId}`);

  try {
    const supabase = await createClient();
    const { data: existing, error: selectError } = await supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", user.id)
      .eq("game_id", gameId)
      .maybeSingle();

    if (selectError) {
      return {
        ok: false,
        wishlisted: false,
        error: "Unable to update wishlist.",
      };
    }

    if (existing) {
      const { error: deleteError } = await supabase
        .from("wishlists")
        .delete()
        .eq("user_id", user.id)
        .eq("game_id", gameId);

      if (deleteError) {
        return {
          ok: false,
          wishlisted: true,
          error: "Unable to remove game from wishlist.",
        };
      }

      revalidateWishlistPaths(gameId);
      return { ok: true, wishlisted: false };
    }

    const { error: insertError } = await supabase
      .from("wishlists")
      .insert({
        user_id: user.id,
        game_id: gameId,
      });

    if (insertError) {
      return {
        ok: false,
        wishlisted: false,
        error: "Unable to add game to wishlist.",
      };
    }

    revalidateWishlistPaths(gameId);
    return { ok: true, wishlisted: true };
  } catch {
    return {
      ok: false,
      wishlisted: false,
      error: "Unable to update wishlist.",
    };
  }
}
