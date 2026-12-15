export default function ExploreLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading catalog"
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="mb-6 space-y-2">
        <div className="h-4 w-32 animate-pulse rounded bg-[#1C1E26]" />
        <div className="h-9 w-56 animate-pulse rounded bg-[#1C1E26]" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-[#1C1E26]" />
      </div>

      {/* Filter Bar Skeleton */}
      <div className="rounded-xl border border-[#262936] bg-[#14151B] p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="h-11 animate-pulse rounded-lg bg-[#1C1E26] md:col-span-5" />
          <div className="h-11 animate-pulse rounded-lg bg-[#1C1E26] md:col-span-3" />
          <div className="h-11 animate-pulse rounded-lg bg-[#1C1E26] md:col-span-2" />
          <div className="h-11 animate-pulse rounded-lg bg-[#1C1E26] md:col-span-2" />
        </div>
      </div>

      {/* Grid Skeleton */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-xl border border-[#262936] bg-[#14151B]"
          >
            <div className="aspect-[16/9] w-full animate-pulse bg-[#1C1E26]" />
            <div className="space-y-3 p-4">
              <div className="h-5 w-3/4 animate-pulse rounded bg-[#1C1E26]" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-[#1C1E26]" />
              <div className="flex items-center justify-between pt-2">
                <div className="h-5 w-20 animate-pulse rounded bg-[#1C1E26]" />
                <div className="h-4 w-12 animate-pulse rounded bg-[#1C1E26]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
