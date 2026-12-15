import { GameCardSkeleton } from "@/components/store/GameCardSkeleton";

export default function StorefrontLoading() {
  return (
    <div className="pb-16" aria-busy="true" aria-label="Loading storefront">
      <section className="border-b border-vault-border bg-vault-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <div className="max-w-2xl space-y-4">
            <div className="h-6 w-40 animate-pulse rounded-full bg-vault-elevated" />
            <div className="h-12 w-3/4 animate-pulse rounded-lg bg-vault-elevated" />
            <div className="h-5 w-full animate-pulse rounded bg-vault-elevated" />
            <div className="h-5 w-5/6 animate-pulse rounded bg-vault-elevated" />
            <div className="flex gap-3 pt-4">
              <div className="h-11 w-40 animate-pulse rounded-xl bg-vault-elevated" />
              <div className="h-11 w-36 animate-pulse rounded-xl bg-vault-elevated" />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-12 sm:px-6 lg:px-8">
        {[1, 2, 3].map((section) => (
          <section key={section}>
            <div className="mb-6 space-y-2">
              <div className="h-3.5 w-24 animate-pulse rounded bg-vault-elevated" />
              <div className="h-7 w-48 animate-pulse rounded bg-vault-elevated" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((card) => (
                <GameCardSkeleton key={card} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
