import Image from "next/image";
import Link from "next/link";
import { Film } from "lucide-react";
import { resolveFilmImage } from "@/lib/sanity/image";
import type { FilmItem } from "@/lib/sanity/types";
import { RatingStars } from "../films/RatingStars";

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
    <section
      aria-labelledby="featured-film-heading"
      className="mx-auto max-w-[1152px] px-6 pb-10 pt-8 md:pb-12 md:pt-12"
    >
      <div className="grid grid-cols-1 gap-y-5 md:grid-cols-[minmax(0,1fr)_55%] md:grid-rows-[auto_auto] md:content-center md:items-center md:gap-x-10 md:gap-y-4 lg:grid-cols-[minmax(0,1fr)_624px] lg:gap-x-12">
        {/* Top editorial header & metadata */}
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
            <span
              aria-hidden="true"
              className="h-3.5 w-px bg-rule"
            />
            <RatingStars rating={film.averageRating} size="sm" />
          </div>
        </div>

        {/* Hero image (2nd visually on mobile, right column spanning both rows on desktop) */}
        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <Link
            href={`/films/${film.slug}`}
            className="focus-ring group block overflow-hidden bg-surface-muted"
            aria-label={`Open ${film.title} film details`}
          >
            {heroVisual ? (
              <div className="relative aspect-[1264/848] w-full md:aspect-[624/391]">
                <Image
                  src={heroVisual.src}
                  alt={heroVisual.alt}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1152px) 55vw, 624px"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                />
              </div>
            ) : (
              <div className="flex aspect-[624/391] w-full flex-col items-center justify-center gap-2 border border-rule bg-surface-muted text-ink-secondary">
                <Film className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />
                <span className="text-[13px]">Archival still unavailable</span>
              </div>
            )}
          </Link>
        </div>

        {/* Synopsis & CTA (below image on mobile, below metadata on desktop) */}
        <div className="md:col-start-1 md:row-start-2 md:self-start">
          <p className="max-w-[390px] text-[15px] leading-[1.58] text-ink">
            {film.synopsis}
          </p>
          <div className="mt-6">
            <Link
              href={reviewHref}
              className="focus-ring inline-flex h-11 w-full items-center justify-center rounded-[4px] bg-accent px-6 text-[14px] font-medium text-surface transition-colors hover:bg-accent-hover md:w-auto"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </div>

      {/* Section bottom rule */}
      <hr className="mt-10 border-t border-rule md:mt-12" />
    </section>
  );
}
