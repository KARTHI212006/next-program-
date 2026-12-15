export function GameCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-xl border border-vault-border bg-vault-surface"
    >
      <div className="aspect-video w-full animate-pulse bg-vault-elevated" />
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex gap-1.5">
          <div className="h-5 w-16 animate-pulse rounded-md bg-vault-elevated" />
          <div className="h-5 w-14 animate-pulse rounded-md bg-vault-elevated" />
        </div>
        <div className="h-5 w-3/4 animate-pulse rounded bg-vault-elevated" />
        <div className="mt-2 h-3.5 w-full animate-pulse rounded bg-vault-elevated" />
        <div className="mt-1.5 h-3.5 w-5/6 animate-pulse rounded bg-vault-elevated" />
        <div className="mt-4 flex items-center justify-between border-t border-vault-border/80 pt-3.5">
          <div className="h-4 w-10 animate-pulse rounded bg-vault-elevated" />
          <div className="h-4 w-16 animate-pulse rounded bg-vault-elevated" />
        </div>
      </div>
    </div>
  );
}
