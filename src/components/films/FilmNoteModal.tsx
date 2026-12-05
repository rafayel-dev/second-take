"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { resolveFilmImage } from "@/lib/sanity/image";
import type { FilmItem } from "@/lib/sanity/types";
import { Button, buttonStyles } from "../ui/Button";
import { FilmStill } from "./FilmStill";
import { RatingStars } from "./RatingStars";

interface FilmNoteModalProps {
  film: FilmItem | null;
  onClose: () => void;
}

export function FilmNoteModal({ film, onClose }: FilmNoteModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const isOpen = Boolean(film);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;

        const active = document.activeElement as HTMLElement | null;
        if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        } else if (
          event.shiftKey &&
          (active === first || !modalRef.current.contains(active))
        ) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      }
    };

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      const computedPaddingRight = Number.parseFloat(
        window.getComputedStyle(document.body).paddingRight || "0"
      );
      document.body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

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
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[1px]"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="film-note-modal-title"
        className="animate-modal-in max-h-[calc(100dvh-2rem)] w-full max-w-[540px] overflow-y-auto rounded-[4px] border border-rule bg-surface p-5 shadow-2xl sm:p-6"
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
            <FilmStill
              image={posterVisual}
              sizes="(max-width: 600px) calc(100vw - 64px), 480px"
            />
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
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Link
            href={
              film.reviewCount > 0
                ? `/films/${film.slug}#reviews`
                : `/films/${film.slug}`
            }
            onClick={onClose}
            className={buttonStyles({ variant: "primary", size: "sm", className: "px-5" })}
          >
            {film.reviewCount > 0 ? "Read full review" : "Open film page"}
          </Link>
        </div>
      </div>
    </div>
  );
}
