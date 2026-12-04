import { Suspense } from "react";
import Link from "next/link";
import {
  getDiscoverMovies,
  getEditorPickMovie,
  getLatestReviews,
} from "@/lib/sanity/fetchers";
import { normalizeMovie } from "@/lib/sanity/ratings";
import type {
  CollectionLayout,
  EditorialPageData,
  FilmQueryParams,
  FilmSortOption,
  HeroBlockData,
} from "@/lib/sanity/types";
import { RatingStars } from "../films/RatingStars";
import { DiscoverFilms } from "../home/DiscoverFilms";
import { FeaturedFilm } from "../home/FeaturedFilm";
import { PortableBody } from "../reviews/PortableBody";
import { Container } from "../ui/Container";

interface PageRendererProps {
  pageData: EditorialPageData;
  defaultLayout: CollectionLayout;
  filterState: {
    queryParams: FilmQueryParams;
    selectedGenre: string;
    selectedYear: string;
    selectedSort: FilmSortOption;
  };
}

function DiscoverSkeleton() {
  return (
    <Container
      aria-busy="true"
      aria-label="Loading films"
      className="pb-16"
    >
      <div className="h-9 w-48 rounded bg-surface-muted" />
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-[340px] rounded-[4px] border border-rule bg-surface"
          />
        ))}
      </div>
    </Container>
  );
}

export async function PageRenderer({
  pageData,
  defaultLayout,
  filterState,
}: PageRendererProps) {
  const editorPickFallback = await getEditorPickMovie();
  const heroOverrideId =
    pageData.sections.find(
      (section): section is HeroBlockData => section._type === "heroBlock"
    )?.featuredMovie?._id ?? null;

  return (
    <>
      {pageData.sections.map(async (section) => {
        switch (section._type) {
          case "heroBlock": {
            const heroMovie = section.featuredMovie
              ? normalizeMovie(section.featuredMovie)
              : editorPickFallback;

            if (!heroMovie) {
              return null;
            }

            return (
              <FeaturedFilm
                key={section._key}
                film={heroMovie}
                eyebrow={section.eyebrow}
                ctaLabel={section.ctaLabel}
              />
            );
          }

          case "filmCollectionBlock": {
            const layout = section.layout ?? defaultLayout;
            const pageSize =
              layout === "reel"
                ? 18
                : section.itemsPerPage || filterState.queryParams.pageSize || 6;

            const result = await getDiscoverMovies({
              ...filterState.queryParams,
              pageSize,
            });

            return (
              <Suspense key={section._key} fallback={<DiscoverSkeleton />}>
                <DiscoverFilms
                  heading={section.heading}
                  subtitle={section.subtitle}
                  layout={layout}
                  films={result.films}
                  totalCount={result.totalCount}
                  page={result.page}
                  pageSize={result.pageSize}
                  totalPages={result.totalPages}
                  genres={result.availableGenres}
                  years={result.availableYears}
                  selectedGenre={filterState.selectedGenre}
                  selectedYear={filterState.selectedYear}
                  selectedSort={filterState.selectedSort}
                  showFilters={section.showFilters ?? true}
                  showPagination={section.showPagination ?? true}
                  highlightedFilmId={heroOverrideId}
                />
              </Suspense>
            );
          }

          case "featuredFilmsBlock": {
            const films = (section.films ?? []).map(normalizeMovie);
            if (films.length === 0) return null;
            return (
              <Container as="section" key={section._key} className="py-10">
                <h2 className="font-serif text-[30px] text-ink">
                  {section.heading}
                </h2>
                {section.subheading && (
                  <p className="mt-1 text-[14px] text-ink-secondary">
                    {section.subheading}
                  </p>
                )}
                <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {films.map((film) => (
                    <li
                      key={film._id}
                      className="rounded-[4px] border border-rule bg-surface p-4"
                    >
                      <Link
                        href={`/films/${film.slug}`}
                        className="focus-ring font-serif text-[22px] text-ink hover:text-accent"
                      >
                        {film.title}
                      </Link>
                      <p className="mt-1 text-[13px] text-ink-secondary">
                        {[film.releaseYear, film.genre?.name]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </li>
                  ))}
                </ul>
              </Container>
            );
          }

          case "latestReviewsBlock": {
            const reviews = await getLatestReviews(section.limit || 4);
            if (reviews.length === 0) return null;
            return (
              <Container as="section" key={section._key} className="py-10">
                <h2 className="font-serif text-[30px] text-ink">
                  {section.heading}
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {reviews.map((review) => (
                    <article
                      key={review._id}
                      className="rounded-[4px] border border-rule bg-surface p-5"
                    >
                      <p className="text-[12px] font-medium text-accent">
                        {review.author?.name ?? "Staff Critic"}
                      </p>
                      <h3 className="mt-1 font-serif text-[24px] text-ink">
                        <Link
                          href={`/reviews/${review.slug}`}
                          className="focus-ring hover:text-accent"
                        >
                          {review.title}
                        </Link>
                      </h3>
                      <div className="mt-2">
                        <RatingStars rating={review.rating} size="xs" />
                      </div>
                      <p className="mt-3 text-[14px] leading-relaxed text-ink-secondary">
                        {review.excerpt}
                      </p>
                    </article>
                  ))}
                </div>
              </Container>
            );
          }

          case "editorialTextBlock": {
            return (
              <Container as="section" key={section._key} className="py-10">
                <div className="rounded-[4px] border border-rule bg-surface p-6 md:p-8">
                  <h2 className="font-serif text-[28px] text-ink">
                    {section.heading}
                  </h2>
                  <div className="mt-4">
                    <PortableBody blocks={section.body} />
                  </div>
                </div>
              </Container>
            );
          }

          default:
            return null;
        }
      })}
    </>
  );
}
