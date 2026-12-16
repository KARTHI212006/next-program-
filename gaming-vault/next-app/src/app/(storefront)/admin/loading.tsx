export default function AdminLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 border-b border-vault-border pb-6">
        <div className="mb-2 h-4 w-40 animate-pulse rounded bg-vault-elevated" />
        <div className="h-9 w-64 animate-pulse rounded bg-vault-elevated" />
        <div className="mt-2 h-4 w-72 animate-pulse rounded bg-vault-elevated" />
      </div>

      <div className="mb-8 flex gap-2 border-b border-vault-border pb-3">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-9 w-28 animate-pulse rounded-lg border border-vault-border bg-vault-surface"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-xl border border-vault-border bg-vault-surface p-5"
          />
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-xl border border-vault-border bg-vault-surface" />
        <div className="h-64 animate-pulse rounded-xl border border-vault-border bg-vault-surface" />
      </div>
    </div>
  );
}
