"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-vault-bg px-4 py-16 text-vault-text">
      <div className="w-full max-w-lg rounded-2xl border border-crimson/40 bg-vault-surface p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-crimson/40 bg-crimson/10 text-crimson">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-vault-text sm:text-3xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          An unexpected error occurred while loading this page. You can try
          again or return to the storefront.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-4 py-2.5 text-sm font-semibold text-vault-bg transition-opacity hover:opacity-90"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-vault-border bg-vault-elevated px-4 py-2.5 text-sm font-medium text-vault-text transition-colors hover:border-electric-blue/50"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
