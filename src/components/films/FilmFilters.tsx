"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { FilmSortOption, Genre } from "@/lib/sanity/types";

interface FilmFiltersProps {
  heading?: string;
  subtitle?: ReactNode;
  genres: Genre[];
  years: number[];
  selectedGenre: string;
  selectedYear: string;
  selectedSort: FilmSortOption;
  onGenreChange: (value: string) => void;
  onYearChange: (value: string) => void;
  onSortChange: (value: FilmSortOption) => void;
  isPending?: boolean;
}

const SORT_OPTIONS: Array<{ value: FilmSortOption; label: string }> = [
  { value: "highest-rated", label: "Highest rated" },
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title-asc", label: "Title (A–Z)" },
  { value: "featured", label: "Editor's order" },
];

export function FilmFilters({
  heading = "Discover films",
  subtitle,
  genres,
  years,
  selectedGenre,
  selectedYear,
  selectedSort,
  onGenreChange,
  onYearChange,
  onSortChange,
  isPending = false,
}: FilmFiltersProps) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-6">
      <div>
        <h2
          id="discover-films-heading"
          className="font-serif text-[30px] leading-[1.12] tracking-[-0.015em] text-ink md:text-[34px]"
        >
          {heading}
        </h2>
        {subtitle && (
          <p className="mt-1 text-[13px] text-ink-secondary">{subtitle}</p>
        )}
      </div>

      <div
        className={`grid grid-cols-2 gap-3 md:flex md:items-end md:gap-3 ${
          isPending ? "opacity-75 transition-opacity" : ""
        }`}
      >
        <div className="flex flex-col md:w-[160px]">
          <label
            htmlFor="filter-genre"
            className="mb-1.5 text-[12px] font-normal text-ink-secondary"
          >
            Genre
          </label>
          <div className="relative">
            <select
              id="filter-genre"
              name="genre"
              value={selectedGenre}
              onChange={(e) => onGenreChange(e.target.value)}
              className="focus-ring h-[42px] w-full cursor-pointer appearance-none rounded-[4px] border border-rule bg-surface pl-3.5 pr-9 text-[14px] text-ink transition-colors hover:border-ink-secondary"
            >
              <option value="all">All genres</option>
              {genres.map((genre) => (
                <option key={genre._id} value={genre.slug}>
                  {genre.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex flex-col md:w-[178px]">
          <label
            htmlFor="filter-year"
            className="mb-1.5 text-[12px] font-normal text-ink-secondary"
          >
            Release year
          </label>
          <div className="relative">
            <select
              id="filter-year"
              name="year"
              value={selectedYear}
              onChange={(e) => onYearChange(e.target.value)}
              className="focus-ring h-[42px] w-full cursor-pointer appearance-none rounded-[4px] border border-rule bg-surface pl-3.5 pr-9 text-[14px] text-ink transition-colors hover:border-ink-secondary"
            >
              <option value="all">All years</option>
              {years.map((year) => (
                <option key={year} value={String(year)}>
                  {year}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="col-span-2 flex flex-col md:col-span-1 md:w-[184px]">
          <label
            htmlFor="filter-sort"
            className="mb-1.5 text-[12px] font-normal text-ink-secondary"
          >
            Sort
          </label>
          <div className="relative">
            <select
              id="filter-sort"
              name="sort"
              value={selectedSort}
              onChange={(e) => onSortChange(e.target.value as FilmSortOption)}
              className="focus-ring h-[42px] w-full cursor-pointer appearance-none rounded-[4px] border border-rule bg-surface pl-3.5 pr-9 text-[14px] text-ink transition-colors hover:border-ink-secondary"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
