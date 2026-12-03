"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FilmItem } from "@/lib/sanity/types";
import { TicketFilmCard } from "./TicketFilmCard";

interface FilmReelProps {
  films: FilmItem[];
  selectedFilmId: string | null;
  onSelectFilm: (filmId: string) => void;
  onOpenNote: (film: FilmItem) => void;
}

export function FilmReel({
  films,
  selectedFilmId,
  onSelectFilm,
  onOpenNote,
}: FilmReelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = films.length > 0 ? activeIndex % films.length : 0;

  const indicatorCount = Math.min(4, Math.max(1, films.length));
  const activeIndicator = useMemo(() => {
    if (films.length <= 1) return 0;
    return Math.min(
      indicatorCount - 1,
      Math.floor((safeIndex / films.length) * indicatorCount)
    );
  }, [films.length, indicatorCount, safeIndex]);

  const handleStep = useCallback(
    (delta: number) => {
      if (films.length <= 1) return;
      setActiveIndex((prev) => (prev + delta + films.length) % films.length);
    },
    [films.length]
  );

  useEffect(() => {
    if (films.length <= 1 || isPaused) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % films.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [films.length, isPaused]);

  const orderedFilms = useMemo(() => {
    if (films.length === 0) return [];
    return [...films.slice(safeIndex), ...films.slice(0, safeIndex)];
  }, [films, safeIndex]);

  const jumpToBucket = (bucketIndex: number) => {
    if (films.length <= 1) return;
    const target = Math.floor((bucketIndex / indicatorCount) * films.length);
    setActiveIndex(target);
  };

  return (
    <div
      className="mt-6 border-t border-rule pt-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Discover films reel"
    >
      <div className="relative flex items-center gap-4">
        {/* Desktop left arrow */}
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Previous film in reel"
          disabled={films.length <= 1}
          className="focus-ring hidden h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-surface text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50 md:inline-flex"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Reel track */}
        <div className="min-w-0 flex-1 overflow-hidden py-2">
          <div className="flex gap-4 md:gap-6">
            {orderedFilms.slice(0, 4).map((film, index) => (
              <div
                key={`${film._id}-${index}`}
                className="w-[82%] shrink-0 sm:w-[48%] md:w-[340px]"
              >
                <TicketFilmCard
                  film={film}
                  isSelected={film._id === selectedFilmId}
                  onSelect={onSelectFilm}
                  onOpenNote={onOpenNote}
                  sizes="(max-width: 767px) 82vw, 340px"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Desktop right arrow */}
        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Next film in reel"
          disabled={films.length <= 1}
          className="focus-ring hidden h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-surface text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50 md:inline-flex"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Indicators + Mobile arrows */}
      <div className="mt-5 flex items-center justify-between border-b border-rule pb-8 md:pl-[58px]">
        <div className="flex items-center gap-2" role="tablist" aria-label="Reel position">
          {Array.from({ length: indicatorCount }).map((_, idx) => {
            const active = idx === activeIndicator;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Jump to reel section ${idx + 1}`}
                onClick={() => jumpToBucket(idx)}
                className={`focus-ring h-[3px] cursor-pointer rounded-full transition-all ${
                  active ? "w-6 bg-accent" : "w-2.5 bg-rule hover:bg-ink-secondary"
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous film in reel"
            disabled={films.length <= 1}
            className="focus-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-surface text-ink transition-colors hover:bg-surface-muted disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next film in reel"
            disabled={films.length <= 1}
            className="focus-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-surface text-ink transition-colors hover:bg-surface-muted disabled:opacity-50"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
