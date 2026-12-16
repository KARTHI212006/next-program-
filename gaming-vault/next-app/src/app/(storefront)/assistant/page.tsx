import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { GameAssistantPanel } from "@/components/ai/GameAssistantPanel";
import {
  getAvailableGenres,
  getCatalogGames,
  getGameById,
} from "@/services/gameService";

export const metadata: Metadata = {
  title: "AI Assistant | GameVault",
  description:
    "Discover games, compare titles, check minimum PC specs, and find INR deals grounded in the GameVault catalog.",
};

interface AssistantPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(
  value: string | string[] | undefined
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function AssistantPage({
  searchParams,
}: AssistantPageProps) {
  const raw = await searchParams;
  const gameIdParam = firstParam(raw.gameId);

  const [availableGenres, catalogGames, initialContextGame] = await Promise.all([
    getAvailableGenres(),
    getCatalogGames(),
    gameIdParam ? getGameById(gameIdParam) : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#547CFF]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Catalog-Grounded AI</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[#F5F5F5] sm:text-4xl">
          GameVault AI Assistant
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Get personalized game recommendations, side-by-side comparisons, INR
          budget picks, and minimum hardware checks grounded in our{" "}
          {catalogGames.length}-game catalog.
        </p>
      </header>

      <GameAssistantPanel
        availableGenres={availableGenres}
        totalCatalogGames={catalogGames.length}
        initialContextGame={initialContextGame}
      />
    </div>
  );
}
