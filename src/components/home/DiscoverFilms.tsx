"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import type {
  CollectionLayout,
  FilmItem,
  FilmSortOption,
  Genre,
} from "@/lib/sanity/types";
import { FilmFilters } from "../films/FilmFilters";
import { FilmGrid } from "../films/FilmGrid";
import { FilmPagination } from "../films/FilmPagination";

const FilmList = dynamic(() =>
  import("../films/FilmList").then((mod) => mod.FilmList)
);
const FilmReel = dynamic(() =>
  import("../films/FilmReel").then((mod) => mod.FilmReel)
);
const FilmNoteModal = dynamic(() =>
  import("../films/FilmNoteModal").then((mod) => mod.FilmNoteModal)
);

interface DiscoverFilmsProps {
  heading?: string;
  subtitle?: string | null;
  layout?: CollectionLayout;
  films: FilmItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  genres: Genre[];
  years: number[];
  selectedGenre: string;
  selectedYear: string;
  selectedSort: FilmSortOption;
  showFilters?: boolean;
  showPagination?: boolean;
}

export function DiscoverFilms({
  heading = "Discover films",
  subtitle,
  layout = "grid",
  films,
  totalCount,
  page,
  pageSize,
  totalPages,
  genres,
  years,
  selectedGenre,
  selectedYear,
  selectedSort,
  showFilters = true,
  showPagination = true,
}: DiscoverFilmsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [optimisticFilters, setOptimisticFilters] = useOptimistic({
    genre: selectedGenre,
    year: selectedYear,
    sort: selectedSort,
    page,
  });

  const latestFilterRef = useRef({
    genre: selectedGenre,
    year: selectedYear,
    sort: selectedSort,
    page,
  });

  useEffect(() => {
    latestFilterRef.current = {
      genre: selectedGenre,
      year: selectedYear,
      sort: selectedSort,
      page,
    };
  }, [selectedGenre, selectedYear, selectedSort, page]);

  // Default selected card matches Figma prototype (Editor's Pick or first film on page 1)
  const initialSelectedId =
    films.find((film) => film.editorPick)?._id ?? films[0]?._id ?? null;

  const [selectedFilmId, setSelectedFilmId] = useState<string | null>(
    initialSelectedId
  );
  const [activeNoteFilm, setActiveNoteFilm] = useState<FilmItem | null>(null);

  const effectiveSelectedId = films.some((f) => f._id === selectedFilmId)
    ? selectedFilmId
    : films.find((film) => film.editorPick)?._id ?? films[0]?._id ?? null;

  const updateQueryParams = (updates: {
    genre?: string;
    year?: string;
    sort?: FilmSortOption;
    page?: number;
  }) => {
    const nextState = {
      genre: updates.genre ?? latestFilterRef.current.genre,
      year: updates.year ?? latestFilterRef.current.year,
      sort: updates.sort ?? latestFilterRef.current.sort,
      page: updates.page ?? latestFilterRef.current.page,
    };

    latestFilterRef.current = nextState;

    const next = new URLSearchParams();
    if (nextState.genre !== "all") next.set("genre", nextState.genre);
    if (nextState.year !== "all") next.set("year", nextState.year);
    if (nextState.sort !== "highest-rated") next.set("sort", nextState.sort);
    if (nextState.page > 1) next.set("page", String(nextState.page));

    const queryString = next.toString();
    const targetUrl = queryString ? `${pathname}?${queryString}` : pathname;

    startTransition(() => {
      setOptimisticFilters(nextState);
      router.push(targetUrl, { scroll: false });
    });
  };

  const handleToggleSelect = (filmId: string) => {
    setSelectedFilmId((prev) => (prev === filmId ? null : filmId));
  };

  const resetAllFilters = () => {
    const reset = {
      genre: "all",
      year: "all",
      sort: "highest-rated" as FilmSortOption,
      page: 1,
    };
    latestFilterRef.current = reset;
    startTransition(() => {
      setOptimisticFilters(reset);
      router.push(pathname, { scroll: false });
    });
  };

  const resolvedSubtitle =
    layout === "reel" ? (
      <>
        <span className="hidden md:inline">
          {subtitle || "Auto-looping reel · Hover to pause"}
        </span>
        <span className="md:hidden">
          Auto-looping reel · Use arrows to step
        </span>
      </>
    ) : (
      subtitle
    );

  return (
    <section
      aria-labelledby="discover-films-heading"
      className="mx-auto max-w-[1152px] px-6 pb-16 md:pb-20"
    >
      {showFilters ? (
        <FilmFilters
          heading={heading}
          subtitle={resolvedSubtitle}
          genres={genres}
          years={years}
          selectedGenre={optimisticFilters.genre}
          selectedYear={optimisticFilters.year}
          selectedSort={optimisticFilters.sort}
          onGenreChange={(value) => updateQueryParams({ genre: value, page: 1 })}
          onYearChange={(value) => updateQueryParams({ year: value, page: 1 })}
          onSortChange={(value) => updateQueryParams({ sort: value, page: 1 })}
          isPending={isPending}
        />
      ) : (
        <div>
          <h2
            id="discover-films-heading"
            className="font-serif text-[30px] leading-[1.12] tracking-[-0.015em] text-ink md:text-[34px]"
          >
            {heading}
          </h2>
          {resolvedSubtitle && (
            <p className="mt-1 text-[13px] text-ink-secondary">
              {resolvedSubtitle}
            </p>
          )}
        </div>
      )}

      {films.length === 0 ? (
        <div className="mt-8 rounded-[4px] border border-rule bg-surface px-6 py-12 text-center">
          <h3 className="font-serif text-[26px] text-ink">
            No films match these filters
          </h3>
          <p className="mt-2 text-[14px] text-ink-secondary">
            Try clearing your genre or release year selection to browse the full catalog.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="focus-ring mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-[4px] bg-accent px-5 text-[13px] font-medium text-surface transition-colors hover:bg-accent-hover"
          >
            Reset filters
          </button>
        </div>
      ) : layout === "list" ? (
        <>
          <FilmList films={films} />
          {showPagination && (
            <FilmPagination
              page={page}
              pageSize={pageSize}
              totalCount={totalCount}
              totalPages={totalPages}
              onPageChange={(nextPage) => updateQueryParams({ page: nextPage })}
            />
          )}
        </>
      ) : layout === "reel" ? (
        <FilmReel
          films={films}
          selectedFilmId={effectiveSelectedId}
          onSelectFilm={handleToggleSelect}
          onOpenNote={setActiveNoteFilm}
        />
      ) : (
        <>
          <FilmGrid
            films={films}
            selectedFilmId={effectiveSelectedId}
            onSelectFilm={handleToggleSelect}
            onOpenNote={setActiveNoteFilm}
          />
          {showPagination && (
            <FilmPagination
              page={page}
              pageSize={pageSize}
              totalCount={totalCount}
              totalPages={totalPages}
              onPageChange={(nextPage) => updateQueryParams({ page: nextPage })}
            />
          )}
        </>
      )}

      {activeNoteFilm && (
        <FilmNoteModal
          film={activeNoteFilm}
          onClose={() => setActiveNoteFilm(null)}
        />
      )}
    </section>
  );
}
