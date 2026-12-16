import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Library } from "lucide-react";
import { LibraryBrowser } from "@/components/library/LibraryBrowser";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { getLibraryPageData } from "@/services/libraryService";

export const metadata: Metadata = {
  title: "My Library | GameVault 2.0",
  description:
    "Access your owned PC games, free claims, and verified order receipts in GameVault 2.0.",
};

export default async function LibraryPage() {
  await requireAuthenticatedUser("/library");

  const { entries, orders, isDbConfigured } = await getLibraryPageData();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-3 border-b border-vault-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-electric-blue">
            <Library className="h-4 w-4" aria-hidden="true" />
            <span>Digital Vault</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-vault-text sm:text-4xl">
            My Library
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {entries.length === 0
              ? "Your owned games and purchase receipts appear here."
              : `${entries.length} ${entries.length === 1 ? "game" : "games"} in your vault · ${orders.length} ${orders.length === 1 ? "order" : "orders"} recorded.`}
          </p>
        </div>

        <Link
          href="/explore"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-vault-border bg-vault-surface px-4 py-2 text-sm font-medium text-vault-text transition-colors duration-150 hover:border-electric-blue/60 hover:bg-vault-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue sm:self-auto"
        >
          <Compass className="h-4 w-4 text-electric-blue" aria-hidden="true" />
          <span>Browse Catalog</span>
        </Link>
      </header>

      <LibraryBrowser
        entries={entries}
        orders={orders}
        isDbConfigured={isDbConfigured}
      />
    </div>
  );
}
