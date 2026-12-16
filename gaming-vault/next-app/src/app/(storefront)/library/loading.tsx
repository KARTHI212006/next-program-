export default function LibraryLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading library"
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col gap-3 border-b border-vault-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-4 w-28 animate-pulse rounded bg-vault-elevated" />
          <div className="h-9 w-48 animate-pulse rounded bg-vault-elevated" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-vault-elevated" />
        </div>
        <div className="h-10 w-36 animate-pulse rounded-lg bg-vault-elevated" />
      </div>

      {/* Tabs Skeleton */}
      <div className="mb-6 flex items-center justify-between">
        <div className="h-11 w-72 animate-pulse rounded-xl bg-vault-surface" />
        <div className="hidden h-8 w-44 animate-pulse rounded-lg bg-vault-surface sm:block" />
      </div>

      {/* Filter Bar Skeleton */}
      <div className="mb-6 rounded-xl border border-vault-border bg-vault-surface p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="h-11 animate-pulse rounded-lg bg-vault-elevated md:col-span-6" />
          <div className="h-11 animate-pulse rounded-lg bg-vault-elevated md:col-span-3" />
          <div className="h-11 animate-pulse rounded-lg bg-vault-elevated md:col-span-3" />
        </div>
      </div>

      {/* Cards Skeleton */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-xl border border-vault-border bg-vault-surface"
          >
            <div className="aspect-[16/9] w-full animate-pulse bg-vault-elevated" />
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <div className="h-5 w-20 animate-pulse rounded bg-vault-elevated" />
                <div className="h-4 w-24 animate-pulse rounded bg-vault-elevated" />
              </div>
              <div className="h-5 w-3/4 animate-pulse rounded bg-vault-elevated" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-vault-elevated" />
              <div className="flex items-center justify-between border-t border-vault-border pt-3">
                <div className="h-4 w-20 animate-pulse rounded bg-vault-elevated" />
                <div className="h-7 w-24 animate-pulse rounded bg-vault-elevated" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
