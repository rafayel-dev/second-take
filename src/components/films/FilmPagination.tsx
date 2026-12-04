"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

interface FilmPaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export function FilmPagination({
  page,
  pageSize,
  totalCount,
  totalPages,
  onPageChange,
}: FilmPaginationProps) {
  if (totalCount === 0) {
    return null;
  }

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalCount);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="mt-8 border-t border-rule pt-6">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-[13px] text-ink-secondary">
          Showing {startItem}–{endItem} of {totalCount}{" "}
          {totalCount === 1 ? "film" : "films"}
        </p>

        {totalPages > 1 && (
          <nav
            aria-label="Film catalog pagination"
            className="flex items-center gap-2"
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              aria-label="Previous page"
              className={`focus-ring inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] border border-rule px-3 text-[13px] font-medium leading-none transition-colors sm:px-3.5 ${
                page <= 1
                  ? "cursor-not-allowed bg-surface-muted text-ink-secondary/75"
                  : "cursor-pointer bg-surface text-ink hover:bg-surface-muted"
              }`}
            >
              <ArrowLeft
                className="h-3.5 w-3.5 translate-y-[0.5px]"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <div className="flex items-center gap-2">
              {pages.map((pageNum) => {
                const isActive = pageNum === page;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => onPageChange(pageNum)}
                    aria-label={`Page ${pageNum}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`focus-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border text-[13px] font-medium transition-colors ${
                      isActive
                        ? "border-accent bg-accent text-surface"
                        : "border-rule bg-surface text-ink hover:bg-surface-muted"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              aria-label="Next page"
              className={`focus-ring inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] border border-rule px-3 text-[13px] font-medium leading-none transition-colors sm:px-3.5 ${
                page >= totalPages
                  ? "cursor-not-allowed bg-surface-muted text-ink-secondary/75"
                  : "cursor-pointer bg-surface text-ink hover:bg-surface-muted"
              }`}
            >
              <span className="hidden sm:inline">Next</span>
              <ArrowRight
                className="h-3.5 w-3.5 translate-y-[0.5px]"
                aria-hidden="true"
              />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
