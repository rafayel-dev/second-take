"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Film, X } from "lucide-react";
import { resolveFilmImage } from "@/lib/sanity/image";
import type { FilmItem } from "@/lib/sanity/types";
import { RatingStars } from "./RatingStars";

interface FilmNoteModalProps {
  film: FilmItem | null;
  onClose: () => void;
}

export function FilmNoteModal({ film, onClose }: FilmNoteModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!film) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previouslyFocused?.focus?.();
    };
  }, [film, onClose]);

  if (!film) {
    return null;
  }

  const posterVisual = resolveFilmImage(
    film.poster ?? film.heroImage,
    `${film.title} (${film.releaseYear}) still`,
    { width: 800, height: 536 }
  );

  const metaParts = [
    String(film.releaseYear),
    film.genre?.name,
    film.runtime ? `${film.runtime} min` : null,
  ].filter(Boolean);

  const noteText =
    film.editorialNote?.trim() ||
    film.reviews[0]?.excerpt ||
    film.synopsis;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[1px]"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="film-note-modal-title"
        className="w-full max-w-[540px] rounded-[4px] border border-rule bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              Editorial Note
            </p>
            <h3
              id="film-note-modal-title"
              className="mt-1 font-serif text-[30px] leading-tight text-ink"
            >
              {film.title}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-secondary">
              <span>{metaParts.join(" · ")}</span>
              <span aria-hidden="true" className="h-3 w-px bg-rule" />
              <RatingStars rating={film.averageRating} size="xs" />
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close editorial note"
            className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-rule bg-surface text-ink transition-colors hover:bg-surface-muted cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4">
          <div className="border border-rule bg-surface-muted p-2">
            {posterVisual ? (
              <div className="relative aspect-[1264/848] w-full overflow-hidden">
                <Image
                  src={posterVisual.src}
                  alt={posterVisual.alt}
                  fill
                  sizes="(max-width: 600px) calc(100vw - 64px), 480px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[1264/848] w-full flex-col items-center justify-center gap-2 text-ink-secondary">
                <Film className="h-7 w-7 stroke-[1.5]" aria-hidden="true" />
                <span className="text-[12px]">Archival still unavailable</span>
              </div>
            )}
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-ink">
            {noteText}
          </p>
          {film.editorialNote && film.editorialNote !== film.synopsis && (
            <p className="mt-2.5 text-[14px] leading-relaxed text-ink-secondary">
              {film.synopsis}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-rule pt-4">
          <button
            type="button"
            onClick={onClose}
            className="focus-ring inline-flex h-10 items-center justify-center rounded-[4px] border border-rule bg-surface px-4 text-[13px] font-medium text-ink transition-colors hover:bg-surface-muted cursor-pointer"
          >
            Close
          </button>
          <Link
            href={
              film.reviewCount > 0
                ? `/films/${film.slug}#reviews`
                : `/films/${film.slug}`
            }
            onClick={onClose}
            className="focus-ring inline-flex h-10 items-center justify-center rounded-[4px] bg-accent px-5 text-[13px] font-medium text-surface transition-colors hover:bg-accent-hover"
          >
            {film.reviewCount > 0 ? "Read full review" : "Open film page"}
          </Link>
        </div>
      </div>
    </div>
  );
}
