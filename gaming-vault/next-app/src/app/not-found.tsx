import Link from "next/link";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-vault-bg px-4 py-16 text-vault-text">
      <div className="w-full max-w-lg rounded-2xl border border-vault-border bg-vault-surface p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
          Error 404
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-vault-text sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          The page or game title you requested could not be found in the
          GameVault catalog.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-4 py-2.5 text-sm font-semibold text-vault-bg transition-opacity hover:opacity-90"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Storefront
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-lg border border-vault-border bg-vault-elevated px-4 py-2.5 text-sm font-medium text-vault-text transition-colors hover:border-electric-blue/50"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore Games
          </Link>
        </div>
      </div>
    </main>
  );
}
