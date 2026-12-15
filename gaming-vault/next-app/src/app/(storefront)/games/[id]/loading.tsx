export default function GameDetailLoading() {
  return (
    <div
      className="min-h-screen bg-vault-bg text-vault-text"
      aria-busy="true"
      aria-label="Loading game details"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 h-5 w-32 rounded bg-vault-surface" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-video w-full animate-pulse rounded-xl border border-vault-border bg-vault-surface" />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="flex gap-2">
              <div className="h-6 w-20 animate-pulse rounded-md bg-vault-surface" />
              <div className="h-6 w-24 animate-pulse rounded-md bg-vault-surface" />
            </div>
            <div className="h-10 w-3/4 animate-pulse rounded-lg bg-vault-surface" />
            <div className="h-16 w-full animate-pulse rounded-lg bg-vault-surface" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-14 animate-pulse rounded-lg bg-vault-surface" />
              <div className="h-14 animate-pulse rounded-lg bg-vault-surface" />
            </div>
            <div className="h-16 animate-pulse rounded-xl bg-vault-surface" />
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="aspect-video w-full animate-pulse rounded-xl border border-vault-border bg-vault-surface" />
            <div className="h-48 w-full animate-pulse rounded-xl border border-vault-border bg-vault-surface" />
          </div>
          <div className="space-y-6 lg:col-span-4">
            <div className="h-48 w-full animate-pulse rounded-xl border border-vault-border bg-vault-surface" />
            <div className="h-64 w-full animate-pulse rounded-xl border border-vault-border bg-vault-surface" />
          </div>
        </div>
      </div>
    </div>
  );
}
