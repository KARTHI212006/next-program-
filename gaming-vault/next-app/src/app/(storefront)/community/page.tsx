import type { Metadata } from "next";
import { CommunityFeed } from "@/components/community/CommunityFeed";
import { getCurrentUserOptional } from "@/lib/auth/server";
import { listCommunityPosts } from "@/services/communityService";
import { getCatalogGames } from "@/services/gameService";

export const metadata: Metadata = {
  title: "Community | GameVault 2.0",
  description:
    "Join GameVault discussions, guides, showcases, and player Q&A.",
};

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: string;
    page?: string;
    gameId?: string;
  }>;
}) {
  const params = await searchParams;
  const category = params.category ?? "all";
  const search = params.q ?? "";
  const sort = params.sort === "popular" ? "popular" : "recent";
  const page = Number(params.page ?? "1") || 1;
  const gameId = params.gameId ? Number(params.gameId) : null;

  const user = await getCurrentUserOptional();

  const [hydratedPosts, allGames] = await Promise.all([
    listCommunityPosts({
      page,
      pageSize: 12,
      category,
      search,
      sort,
      gameId: gameId && Number.isInteger(gameId) ? gameId : null,
      viewerUserId: user?.id ?? null,
    }),
    getCatalogGames(),
  ]);

  const gameOptions = allGames
    .map((g) => ({ id: g.id, title: g.title }))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 border-b border-[#262936] pb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#547cff]">
          GameVault Community
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-[#f5f5f5] sm:text-4xl">
          Player Hub &amp; Discussions
        </h1>
        <p className="max-w-2xl text-sm text-zinc-400">
          Share build guides, showcase your screenshots, ask questions, and
          connect with fellow Vault players.
        </p>
      </div>

      <CommunityFeed
        initialPosts={hydratedPosts.items}
        initialTotal={hydratedPosts.total}
        initialPage={hydratedPosts.page}
        initialTotalPages={hydratedPosts.totalPages}
        initialCategory={category}
        initialSearch={search}
        initialSort={sort}
        games={gameOptions}
        currentUserId={user?.id ?? null}
      />
    </div>
  );
}
