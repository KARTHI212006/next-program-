"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShoppingBag, Sparkles } from "lucide-react";
import { formatInrFromPaise } from "@/services/gameService";

export interface BuyButtonProps {
  gameId: number;
  pricePaise: number;
  isFree?: boolean;
  isOwned?: boolean;
  isAuthenticated?: boolean;
  className?: string;
}

export function BuyButton({
  gameId,
  pricePaise,
  isFree = false,
  isOwned = false,
  isAuthenticated = true,
  className = "",
}: BuyButtonProps) {
  const router = useRouter();
  const freeTitle = isFree || pricePaise <= 0;

  if (isOwned) {
    return (
      <Link
        href="/library"
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-5 py-2.5 text-sm font-semibold text-emerald-300 transition-colors duration-150 hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${className}`.trim()}
      >
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        <span>In Library</span>
      </Link>
    );
  }

  function handleCheckoutClick() {
    const checkoutPath = `/checkout?gameId=${encodeURIComponent(String(gameId))}`;
    if (!isAuthenticated) {
      router.push(`/login?redirectTo=${encodeURIComponent(checkoutPath)}`);
      return;
    }
    router.push(checkoutPath);
  }

  return (
    <button
      type="button"
      onClick={handleCheckoutClick}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-electric-blue px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-electric-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue ${className}`.trim()}
    >
      {freeTitle ? (
        <Sparkles className="h-4 w-4" aria-hidden="true" />
      ) : (
        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
      )}
      <span>
        {freeTitle
          ? "Claim Free"
          : `Buy Now — ${formatInrFromPaise(pricePaise)}`}
      </span>
    </button>
  );
}
