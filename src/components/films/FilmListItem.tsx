import Link from "next/link";
import { resolveFilmImage } from "@/lib/sanity/image";
import type { FilmItem } from "@/lib/sanity/types";
import { FilmStill } from "./FilmStill";
import { RatingStars } from "./RatingStars";

interface FilmListItemProps {
  film: FilmItem;
}

export function FilmListItem({ film }: FilmListItemProps) {
  const thumb = resolveFilmImage(
    film.poster ?? film.heroImage,
    `${film.title} (${film.releaseYear}) still`,
    { width: 264, height: 176 }
  );

  const meta = [String(film.releaseYear), film.genre?.name]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="border-b border-rule">
      <Link
        href={`/films/${film.slug}`}
        className="focus-ring group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-surface/60 md:gap-6 md:px-1 md:py-[18px]"
      >
        <div className="flex min-w-0 items-center gap-4 md:gap-5">
          <div className="w-[88px] shrink-0 overflow-hidden bg-surface-muted">
            <FilmStill
              image={thumb}
              aspectClass="h-[58px]"
              sizes="88px"
              imageClassName="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              fallbackClassName="border border-rule text-ink-secondary"
              compact
            />
          </div>

          <div className="min-w-0">
            <h3 className="font-serif text-[22px] leading-[1.15] tracking-[-0.01em] text-ink transition-colors group-hover:text-accent md:text-[26px]">
              {film.title}
            </h3>
            <p className="mt-1 text-[13px] text-ink-secondary">{meta}</p>
          </div>
        </div>

        <div className="shrink-0 pl-2">
          <RatingStars rating={film.averageRating} size="sm" />
        </div>
      </Link>
    </li>
  );
}
