import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath?: string;
  queryParams?: Record<string, string | undefined>;
}

function buildPageHref(
  basePath: string,
  page: number,
  queryParams: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(queryParams)) {
    if (
      value &&
      !((key === "genre" || key === "price") && value === "all") &&
      !(key === "sort" && value === "popular")
    ) {
      params.set(key, value);
    }
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function getPageNumbers(currentPage: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    pages.push("ellipsis");
  }
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < totalPages - 1) {
    pages.push("ellipsis");
  }
  pages.push(totalPages);

  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath = "/explore",
  queryParams = {},
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = getPageNumbers(currentPage, totalPages);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      {hasPrev ? (
        <Link
          href={buildPageHref(basePath, currentPage - 1, queryParams)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#262936] bg-[#14151B] px-3 py-2 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#547CFF] hover:bg-[#1C1E26] focus:outline-none focus:ring-2 focus:ring-[#547CFF]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg border border-[#262936]/60 bg-[#14151B]/50 px-3 py-2 text-sm font-medium text-neutral-600"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </span>
      )}

      <div className="flex items-center gap-1.5">
        {pages.map((entry, idx) =>
          entry === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="px-2 py-2 text-sm text-neutral-500"
            >
              …
            </span>
          ) : entry === currentPage ? (
            <span
              key={entry}
              aria-current="page"
              className="inline-flex min-w-9 items-center justify-center rounded-lg border border-[#547CFF] bg-[#547CFF]/20 px-3 py-2 text-sm font-semibold text-[#F5F5F5]"
            >
              {entry}
            </span>
          ) : (
            <Link
              key={entry}
              href={buildPageHref(basePath, entry, queryParams)}
              className="inline-flex min-w-9 items-center justify-center rounded-lg border border-[#262936] bg-[#14151B] px-3 py-2 text-sm font-medium text-neutral-300 transition-colors hover:border-[#547CFF] hover:bg-[#1C1E26] hover:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#547CFF]"
            >
              {entry}
            </Link>
          )
        )}
      </div>

      {hasNext ? (
        <Link
          href={buildPageHref(basePath, currentPage + 1, queryParams)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#262936] bg-[#14151B] px-3 py-2 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#547CFF] hover:bg-[#1C1E26] focus:outline-none focus:ring-2 focus:ring-[#547CFF]"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg border border-[#262936]/60 bg-[#14151B]/50 px-3 py-2 text-sm font-medium text-neutral-600"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
