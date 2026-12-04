"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "../ui/Button";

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
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-[13px] text-ink-secondary">
          Showing {startItem}–{endItem} of {totalCount}{" "}
          {totalCount === 1 ? "film" : "films"}
        </p>

        {totalPages > 1 && (
          <nav
            aria-label="Film catalog pagination"
            className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start"
          >
            <Button
              variant="outline"
              size="square-sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              aria-label="Previous page"
              className="gap-1.5 sm:w-auto sm:px-3.5"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 sm:-translate-y-1"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Previous</span>
            </Button>

            <div className="flex items-center gap-2">
              {pages.map((pageNum) => {
                const isActive = pageNum === page;
                return (
                  <Button
                    key={pageNum}
                    variant={isActive ? "accent-square" : "outline"}
                    size="square-sm"
                    onClick={() => onPageChange(pageNum)}
                    aria-label={`Page ${pageNum}`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="square-sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              aria-label="Next page"
              className="gap-1.5 sm:w-auto sm:px-3.5"
            >
              <span className="hidden sm:inline">Next</span>
              <ArrowRight
                className="h-3.5 w-3.5 sm:-translate-y-1"
                aria-hidden="true"
              />
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
