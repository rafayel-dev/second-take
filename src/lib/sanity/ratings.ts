import type {
  FilmItem,
  FilmQueryParams,
  FilmSortOption,
  Genre,
  PaginatedFilmsResult,
  RawMovieResult,
  ReviewItem,
} from "./types";

/**
 * Resolve a single review's effective half-star score from its overall rating
 * or the rounded average of its Story / Performances / Visuals sub-ratings.
 */
export function getEffectiveReviewRating(
  review: Pick<
    ReviewItem,
    "rating" | "storyRating" | "performancesRating" | "visualsRating"
  >
): number | null {
  if (typeof review.rating === "number" && !Number.isNaN(review.rating)) {
    return review.rating;
  }

  const subRatings = [
    review.storyRating,
    review.performancesRating,
    review.visualsRating,
  ].filter(
    (value): value is number => typeof value === "number" && !Number.isNaN(value)
  );

  if (subRatings.length === 0) {
    return null;
  }

  const mean =
    subRatings.reduce((sum, value) => sum + value, 0) / subRatings.length;
  return Math.round(mean * 2) / 2;
}

/**
 * Compute an averaged half-star score from published, scored reviews.
 * Returns `null` when no scored review exists (preserving the "Unrated" state).
 */
export function computeMovieRating(reviews: ReviewItem[] | undefined): {
  averageRating: number | null;
  scoredReviewCount: number;
  reviewCount: number;
  primaryReviewSlug: string | null;
} {
  const publishedReviews = (reviews ?? []).filter(
    (review) => review.status === "published"
  );

  const scoredValues = publishedReviews
    .map((review) => getEffectiveReviewRating(review))
    .filter((value): value is number => value !== null);

  const averageRating =
    scoredValues.length > 0
      ? Math.round(
          (scoredValues.reduce((sum, value) => sum + value, 0) /
            scoredValues.length) *
            2
        ) / 2
      : null;

  const primaryReview =
    publishedReviews.find((review) => review.featured) ??
    publishedReviews[0] ??
    null;

  return {
    averageRating,
    scoredReviewCount: scoredValues.length,
    reviewCount: publishedReviews.length,
    primaryReviewSlug: primaryReview?.slug ?? null,
  };
}

export function normalizeMovie(raw: RawMovieResult): FilmItem {
  const reviews = (raw.reviews ?? []).filter(
    (review) => review.status === "published"
  );
  const { averageRating, scoredReviewCount, reviewCount, primaryReviewSlug } =
    computeMovieRating(reviews);

  return {
    ...raw,
    reviews,
    averageRating,
    scoredReviewCount,
    reviewCount,
    primaryReviewSlug,
  };
}

export function sortFilms(films: FilmItem[], sort: FilmSortOption): FilmItem[] {
  const copy = [...films];

  copy.sort((a, b) => {
    switch (sort) {
      case "highest-rated": {
        const aRated = a.averageRating !== null;
        const bRated = b.averageRating !== null;
        if (aRated !== bRated) {
          // Rated films always sort before unrated films
          return aRated ? -1 : 1;
        }
        if (a.averageRating !== null && b.averageRating !== null) {
          if (b.averageRating !== a.averageRating) {
            return b.averageRating - a.averageRating;
          }
        }
        return a.displayOrder - b.displayOrder;
      }
      case "newest": {
        if (b.releaseYear !== a.releaseYear) {
          return b.releaseYear - a.releaseYear;
        }
        return a.displayOrder - b.displayOrder;
      }
      case "oldest": {
        if (a.releaseYear !== b.releaseYear) {
          return a.releaseYear - b.releaseYear;
        }
        return a.displayOrder - b.displayOrder;
      }
      case "title-asc": {
        return a.title.localeCompare(b.title);
      }
      case "featured": {
        if (a.editorPick !== b.editorPick) return a.editorPick ? -1 : 1;
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.displayOrder - b.displayOrder;
      }
      default:
        return a.displayOrder - b.displayOrder;
    }
  });

  return copy;
}

export function filterAndPaginateFilms(
  allFilms: FilmItem[],
  params: FilmQueryParams
): PaginatedFilmsResult {
  const pageSize = Math.max(1, params.pageSize ?? 6);
  const sort: FilmSortOption = params.sort ?? "highest-rated";

  const genreMap = new Map<string, Genre>();
  const yearSet = new Set<number>();

  for (const film of allFilms) {
    if (film.genre) {
      genreMap.set(film.genre.slug, film.genre);
    }
    yearSet.add(film.releaseYear);
  }

  const availableGenres = Array.from(genreMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  const availableYears = Array.from(yearSet).sort((a, b) => b - a);

  const filtered = allFilms.filter((film) => {
    if (params.genre && params.genre !== "all") {
      if (film.genre?.slug !== params.genre) {
        return false;
      }
    }
    if (params.year && Number.isFinite(params.year)) {
      if (film.releaseYear !== params.year) {
        return false;
      }
    }
    return true;
  });

  const sorted = sortFilms(filtered, sort);
  const totalCount = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const requestedPage = params.page ?? 1;
  const safePage = Math.min(Math.max(1, requestedPage), totalPages);

  const startIndex = (safePage - 1) * pageSize;
  const pagedFilms = sorted.slice(startIndex, startIndex + pageSize);

  return {
    films: pagedFilms,
    totalCount,
    page: safePage,
    pageSize,
    totalPages,
    availableGenres,
    availableYears,
  };
}
