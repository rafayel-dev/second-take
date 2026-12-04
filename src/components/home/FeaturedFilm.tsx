import Link from "next/link";
import { resolveFilmImage } from "@/lib/sanity/image";
import type { FilmItem } from "@/lib/sanity/types";
import { FilmStill } from "../films/FilmStill";
import { RatingStars } from "../films/RatingStars";
import { buttonStyles } from "../ui/Button";
import { Container } from "../ui/Container";

interface FeaturedFilmProps {
  film: FilmItem;
  eyebrow?: string;
  ctaLabel?: string;
}

export function FeaturedFilm({
  film,
  eyebrow = "EDITOR'S PICK",
  ctaLabel = "Read reviews",
}: FeaturedFilmProps) {
  const heroVisual = resolveFilmImage(
    film.heroImage ?? film.poster,
    `${film.title} (${film.releaseYear}) film still`,
    { width: 1248, height: 782 }
  );

  const metaParts = [
    String(film.releaseYear),
    film.genre?.name,
    film.runtime ? `${film.runtime} min` : null,
  ].filter(Boolean);

  const reviewHref = `/films/${film.slug}#reviews`;

  return (
    <Container
      as="section"
      aria-labelledby="featured-film-heading"
      className="pb-10 pt-8 md:pb-12 md:pt-12"
    >
      <div className="grid grid-cols-1 gap-y-5 md:grid-cols-[minmax(0,1fr)_55%] md:grid-rows-[auto_auto] md:content-center md:items-center md:gap-x-10 md:gap-y-4 lg:grid-cols-[minmax(0,1fr)_624px] lg:gap-x-12">
        <div className="md:col-start-1 md:row-start-1 md:self-end">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
            {eyebrow}
          </p>
          <h1
            id="featured-film-heading"
            className="mt-2.5 font-serif text-[42px] leading-[1.03] tracking-[-0.015em] text-ink md:mt-3 md:max-w-[300px] md:text-[56px]"
          >
            <Link
              href={`/films/${film.slug}`}
              className="focus-ring rounded-sm transition-colors hover:text-accent"
            >
              {film.title}
            </Link>
          </h1>
          <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-ink-secondary md:mt-4">
            <span>{metaParts.join(" · ")}</span>
            <span aria-hidden="true" className="h-3.5 w-px bg-rule" />
            <RatingStars rating={film.averageRating} size="sm" />
          </div>
        </div>

        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <Link
            href={`/films/${film.slug}`}
            className="focus-ring group block overflow-hidden bg-surface-muted"
            aria-label={`Open ${film.title} film details`}
          >
            <FilmStill
              image={heroVisual}
              aspectClass="aspect-[1264/848] md:aspect-[624/391]"
              sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1152px) 55vw, 624px"
              preload
              imageClassName="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
              fallbackClassName="border border-rule bg-surface-muted text-ink-secondary"
            />
          </Link>
        </div>

        <div className="md:col-start-1 md:row-start-2 md:self-start">
          <p className="max-w-[360px] text-[15px] leading-[1.58] text-ink">
            {film.synopsis}
          </p>
          <div className="mt-6">
            <Link
              href={reviewHref}
              className={buttonStyles({
                variant: "primary",
                size: "lg",
                fullWidth: true,
              })}
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </div>

      <hr className="mt-10 border-t border-rule md:mt-12" />
    </Container>
  );
}
