"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FilmItem } from "@/lib/sanity/types";
import { Button } from "../ui/Button";
import { TicketFilmCard } from "./TicketFilmCard";

interface FilmReelProps {
  films: FilmItem[];
  highlightedFilmId?: string | null;
  onOpenNote: (film: FilmItem) => void;
}

export function FilmReel({
  films,
  highlightedFilmId = null,
  onOpenNote,
}: FilmReelProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [animateTrack, setAnimateTrack] = useState(true);
  const [stepPx, setStepPx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const safeIndex = films.length > 0 ? trackIndex % films.length : 0;

  const indicatorCount = Math.min(4, Math.max(1, films.length));
  const activeIndicator = useMemo(() => {
    if (films.length <= 1) return 0;
    return Math.min(
      indicatorCount - 1,
      Math.floor((safeIndex / films.length) * indicatorCount)
    );
  }, [films.length, indicatorCount, safeIndex]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || films.length <= 1) return;

    const measure = () => {
      const first = track.children[0] as HTMLElement | undefined;
      const second = track.children[1] as HTMLElement | undefined;
      if (first && second) {
        const nextStep =
          second.getBoundingClientRect().left -
          first.getBoundingClientRect().left;
        if (nextStep > 0) {
          setStepPx(nextStep);
        }
      }
    };

    const rafId = window.requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(track);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [films.length]);

  const handleStep = useCallback(
    (delta: number) => {
      if (films.length <= 1) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        setAnimateTrack(false);
        setTrackIndex((prev) => ((prev % films.length) + delta + films.length) % films.length);
        return;
      }

      if (delta > 0) {
        setAnimateTrack(true);
        setTrackIndex((prev) => (prev >= films.length ? films.length : prev + 1));
        return;
      }

      if (trackIndex <= 0) {
        setAnimateTrack(false);
        setTrackIndex(films.length);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            setAnimateTrack(true);
            setTrackIndex(films.length - 1);
          });
        });
        return;
      }

      setAnimateTrack(true);
      setTrackIndex((prev) => Math.max(0, prev - 1));
    },
    [films.length, trackIndex]
  );

  useEffect(() => {
    if (films.length <= 1 || isPaused) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setAnimateTrack(true);
      setTrackIndex((prev) => (prev >= films.length ? films.length : prev + 1));
    }, 4500);

    return () => window.clearInterval(timer);
  }, [films.length, isPaused]);

  const trackItems = useMemo(() => {
    const firstFilm = films[0];
    if (!firstFilm) return [];
    if (films.length === 1) {
      return [{ film: firstFilm, key: firstFilm._id }];
    }

    const tailClones: FilmItem[] = [];
    const minClones = 4;
    while (tailClones.length < minClones) {
      for (const film of films) {
        tailClones.push(film);
        if (tailClones.length >= minClones) break;
      }
    }

    return [
      ...films.map((film) => ({ film, key: film._id })),
      ...tailClones.map((film, i) => ({
        film,
        key: `${film._id}-clone-${i}`,
      })),
    ];
  }, [films]);

  const handleTrackTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target !== trackRef.current || event.propertyName !== "transform") {
      return;
    }
    if (trackIndex >= films.length && films.length > 1) {
      setAnimateTrack(false);
      setTrackIndex(0);
    }
  };

  const jumpToBucket = (bucketIndex: number) => {
    if (films.length <= 1) return;
    const target = Math.floor((bucketIndex / indicatorCount) * films.length);
    setAnimateTrack(true);
    setTrackIndex(target);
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
        <Button
          variant="outline"
          size="square-md"
          onClick={() => handleStep(-1)}
          aria-label="Previous film in reel"
          disabled={films.length <= 1}
          className="hidden shrink-0 md:inline-flex"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>

        {/* Reel track */}
        <div className="-mx-0.5 min-w-0 flex-1 overflow-hidden px-0.5 py-2">
          <div
            ref={trackRef}
            onTransitionEnd={handleTrackTransitionEnd}
            style={{
              transform: `translate3d(-${trackIndex * stepPx}px, 0, 0)`,
            }}
            className={`relative flex gap-4 will-change-transform md:gap-6 ${
              animateTrack
                ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                : "transition-none"
            }`}
          >
            {trackItems.map(({ film, key }) => (
              <div
                key={key}
                className="w-[82%] shrink-0 sm:w-[48%] md:w-[340px]"
              >
                <TicketFilmCard
                  film={film}
                  isHighlighted={
                    highlightedFilmId
                      ? film._id === highlightedFilmId
                      : Boolean(film.editorPick)
                  }
                  onOpenNote={onOpenNote}
                  sizes="(max-width: 767px) 82vw, 340px"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Desktop right arrow */}
        <Button
          variant="outline"
          size="square-md"
          onClick={() => handleStep(1)}
          aria-label="Next film in reel"
          disabled={films.length <= 1}
          className="hidden shrink-0 md:inline-flex"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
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
          <Button
            variant="outline"
            size="square-sm"
            onClick={() => handleStep(-1)}
            aria-label="Previous film in reel"
            disabled={films.length <= 1}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="square-sm"
            onClick={() => handleStep(1)}
            aria-label="Next film in reel"
            disabled={films.length <= 1}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
