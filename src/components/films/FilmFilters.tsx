"use client";

import type { ReactNode } from "react";
import type { FilmSortOption, Genre } from "@/lib/sanity/types";
import { Select } from "../ui/Select";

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
  const genreOptions = [
    { value: "all", label: "All genres" },
    ...genres.map((genre) => ({ value: genre.slug, label: genre.name })),
  ];

  const yearOptions = [
    { value: "all", label: "All years" },
    ...years.map((year) => ({ value: String(year), label: String(year) })),
  ];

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
        <Select
          id="filter-genre"
          label="Genre"
          value={selectedGenre}
          options={genreOptions}
          onChange={onGenreChange}
          className="md:w-[160px]"
        />

        <Select
          id="filter-year"
          label="Release year"
          value={selectedYear}
          options={yearOptions}
          onChange={onYearChange}
          className="md:w-[178px]"
        />

        <Select
          id="filter-sort"
          label="Sort"
          value={selectedSort}
          options={SORT_OPTIONS}
          onChange={(value) => onSortChange(value as FilmSortOption)}
          className="col-span-2 md:col-span-1 md:w-[184px]"
        />
      </div>
    </div>
  );
}
