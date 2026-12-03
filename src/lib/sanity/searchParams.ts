import type { FilmQueryParams, FilmSortOption } from "./types";

const VALID_SORTS = new Set<FilmSortOption>([
  "highest-rated",
  "newest",
  "oldest",
  "title-asc",
  "featured",
]);

export type RawSearchParams = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseFilmSearchParams(
  raw: RawSearchParams,
  defaultPageSize = 6
): {
  queryParams: FilmQueryParams;
  selectedGenre: string;
  selectedYear: string;
  selectedSort: FilmSortOption;
} {
  const genreRaw = firstParam(raw.genre)?.trim() || "all";
  const yearRaw = firstParam(raw.year)?.trim() || "all";
  const sortRaw = firstParam(raw.sort)?.trim() || "highest-rated";
  const pageRaw = firstParam(raw.page);

  const selectedSort: FilmSortOption = VALID_SORTS.has(
    sortRaw as FilmSortOption
  )
    ? (sortRaw as FilmSortOption)
    : "highest-rated";

  const parsedYear =
    yearRaw !== "all" && /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : null;

  const parsedPage = pageRaw ? Number.parseInt(pageRaw, 10) : 1;
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  return {
    queryParams: {
      genre: genreRaw !== "all" ? genreRaw : undefined,
      year: parsedYear,
      sort: selectedSort,
      page,
      pageSize: defaultPageSize,
    },
    selectedGenre: genreRaw,
    selectedYear: parsedYear ? String(parsedYear) : "all",
    selectedSort,
  };
}
