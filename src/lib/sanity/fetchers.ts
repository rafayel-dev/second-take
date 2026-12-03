import { isSanityConfigured } from "../../../sanity/env";
import { sanityClient } from "./client";
import { evaluateLocalGroq } from "./localDataset";
import {
  ALL_GENRES_QUERY,
  ALL_MOVIES_QUERY,
  ALL_MOVIE_SLUGS_QUERY,
  ALL_REVIEW_SLUGS_QUERY,
  EDITORIAL_PAGE_QUERY,
  EDITOR_PICK_QUERY,
  LATEST_REVIEWS_QUERY,
  MOVIE_BY_SLUG_QUERY,
  REVIEW_BY_SLUG_QUERY,
} from "./queries";
import { filterAndPaginateFilms, normalizeMovie } from "./ratings";
import type {
  EditorialPageData,
  FilmItem,
  FilmQueryParams,
  Genre,
  PaginatedFilmsResult,
  RawMovieResult,
  ReviewItem,
} from "./types";

async function runSanityQuery<T>(
  query: string,
  params: Record<string, unknown> = {},
  tags: string[] = ["sanity"]
): Promise<T> {
  if (isSanityConfigured && sanityClient) {
    return sanityClient.fetch<T>(query, params, {
      next: {
        revalidate: process.env.NODE_ENV === "development" ? 0 : 60,
        tags,
      },
    });
  }

  return evaluateLocalGroq<T>(query, params);
}

export async function getAllMovies(): Promise<FilmItem[]> {
  const rawMovies = await runSanityQuery<RawMovieResult[] | null>(
    ALL_MOVIES_QUERY,
    {},
    ["movies", "reviews", "genres"]
  );
  return (rawMovies ?? []).map(normalizeMovie);
}

export async function getDiscoverMovies(
  params: FilmQueryParams
): Promise<PaginatedFilmsResult> {
  const allFilms = await getAllMovies();
  return filterAndPaginateFilms(allFilms, params);
}

export async function getEditorPickMovie(): Promise<FilmItem | null> {
  const rawMovie = await runSanityQuery<RawMovieResult | null>(
    EDITOR_PICK_QUERY,
    {},
    ["movies", "reviews", "genres"]
  );
  if (rawMovie) {
    return normalizeMovie(rawMovie);
  }
  const all = await getAllMovies();
  return all[0] ?? null;
}

export async function getMovieBySlug(slug: string): Promise<FilmItem | null> {
  const rawMovie = await runSanityQuery<RawMovieResult | null>(
    MOVIE_BY_SLUG_QUERY,
    { slug },
    ["movies", `movie:${slug}`, "reviews", "genres"]
  );
  return rawMovie ? normalizeMovie(rawMovie) : null;
}

export async function getAllMovieSlugs(): Promise<string[]> {
  const results = await runSanityQuery<Array<{ slug: string }> | null>(
    ALL_MOVIE_SLUGS_QUERY,
    {},
    ["movies"]
  );
  return (results ?? []).map((item) => item.slug).filter(Boolean);
}

export async function getAllGenres(): Promise<Genre[]> {
  const genres = await runSanityQuery<Genre[] | null>(
    ALL_GENRES_QUERY,
    {},
    ["genres"]
  );
  return genres ?? [];
}

export async function getEditorialPage(
  slug: string
): Promise<EditorialPageData | null> {
  const page = await runSanityQuery<EditorialPageData | null>(
    EDITORIAL_PAGE_QUERY,
    { slug },
    ["editorialPages", `editorialPage:${slug}`, "movies", "reviews"]
  );
  return page ?? null;
}

export async function getReviewBySlug(slug: string): Promise<ReviewItem | null> {
  const review = await runSanityQuery<ReviewItem | null>(
    REVIEW_BY_SLUG_QUERY,
    { slug },
    ["reviews", `review:${slug}`, "movies"]
  );
  return review ?? null;
}

export async function getAllReviewSlugs(): Promise<string[]> {
  const results = await runSanityQuery<Array<{ slug: string }> | null>(
    ALL_REVIEW_SLUGS_QUERY,
    {},
    ["reviews"]
  );
  return (results ?? []).map((item) => item.slug).filter(Boolean);
}

export async function getLatestReviews(limit = 4): Promise<ReviewItem[]> {
  const reviews = await runSanityQuery<ReviewItem[] | null>(
    LATEST_REVIEWS_QUERY,
    { limit },
    ["reviews", "movies"]
  );
  return reviews ?? [];
}
