"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/app/(storefront)/wishlist/actions";

export interface WishlistButtonProps {
  gameId: number;
  initialWishlisted: boolean;
  isAuthenticated: boolean;
  redirectTo: string;
  className?: string;
}

export function WishlistButton({
  gameId,
  initialWishlisted,
  isAuthenticated,
  redirectTo,
  className = "",
}: WishlistButtonProps) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setWishlisted(initialWishlisted);
  }, [initialWishlisted]);

  function handleClick() {
    setErrorMessage(null);

    if (!isAuthenticated) {
      router.push(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
      return;
    }

    const previousState = wishlisted;
    const optimisticNext = !previousState;
    setWishlisted(optimisticNext);

    startTransition(async () => {
      try {
        const result = await toggleWishlistAction(gameId);
        if (!result.ok) {
          setWishlisted(previousState);
          setErrorMessage(result.error ?? "Could not update wishlist.");
          return;
        }
        setWishlisted(result.wishlisted);
      } catch {
        setWishlisted(previousState);
        setErrorMessage("Could not update wishlist.");
      }
    });
  }

  return (
    <div className="flex flex-col items-start sm:items-end">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={wishlisted}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue disabled:cursor-not-allowed disabled:opacity-60 ${
          wishlisted
            ? "border-crimson/50 bg-crimson/15 text-vault-text hover:bg-crimson/25"
            : "border-vault-border bg-vault-elevated text-vault-text hover:border-electric-blue/60 hover:bg-vault-elevated/80"
        } ${className}`.trim()}
      >
        <Heart
          className={`h-4 w-4 ${
            wishlisted ? "fill-crimson text-crimson" : "text-slate-300"
          }`}
          aria-hidden="true"
        />
        <span>{wishlisted ? "Wishlisted" : "Add to Wishlist"}</span>
      </button>

      {errorMessage && (
        <p role="alert" className="mt-1.5 text-xs text-crimson">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
