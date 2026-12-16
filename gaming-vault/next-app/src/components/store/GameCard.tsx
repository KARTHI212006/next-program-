import Image from "next/image";
import Link from "next/link";
import { Gamepad2, Star } from "lucide-react";
import { formatInrFromPaise } from "@/services/gameService";
import type { Game } from "@/types/game";

interface GameCardProps {
  game: Game;
  priority?: boolean;
}

export function GameCard({ game, priority = false }: GameCardProps) {
  const hasDiscount =
    game.price.discountPercent > 0 &&
    game.price.originalAmountPaise > game.price.amountPaise;
  const formattedPrice = formatInrFromPaise(game.price.amountPaise);
  const formattedOriginal = hasDiscount
    ? formatInrFromPaise(game.price.originalAmountPaise)
    : null;

  return (
    <Link
      href={`/games/${game.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-vault-border bg-vault-surface transition-transform duration-200 hover:-translate-y-0.5 hover:border-electric-blue/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-vault-elevated">
        {game.media.coverImage ? (
          <Image
            src={game.media.coverImage}
            alt={game.title}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading={priority ? undefined : "lazy"}
            priority={priority}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center">
            <Gamepad2
              className="h-8 w-8 text-slate-500"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-slate-400">
              Artwork unavailable
            </span>
          </div>
        )}

        {hasDiscount && (
          <span className="absolute top-2.5 right-2.5 rounded-md bg-[#c81e2b] px-2 py-0.5 text-xs font-bold text-white">
            -{game.price.discountPercent}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        {game.genre.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {game.genre.slice(0, 2).map((genre) => (
              <span
                key={genre}
                className="rounded-md border border-vault-border bg-vault-elevated px-2 py-0.5 text-[11px] font-medium text-slate-300"
              >
                {genre}
              </span>
            ))}
          </div>
        )}

        <h3 className="line-clamp-1 text-base font-semibold text-vault-text transition-colors group-hover:text-electric-blue">
          {game.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
          {game.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-vault-border/80 pt-3.5">
          <span
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-300"
            aria-label={`Rated ${game.rating.toFixed(1)} out of 5`}
          >
            <Star
              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
              aria-hidden="true"
            />
            {game.rating.toFixed(1)}
          </span>

          <div className="flex items-baseline gap-2">
            {formattedOriginal && (
              <span className="text-xs text-slate-400 line-through">
                {formattedOriginal}
              </span>
            )}
            <span
              className={`text-sm font-bold ${
                game.price.isFree ? "text-emerald-400" : "text-vault-text"
              }`}
            >
              {formattedPrice}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
