"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, MoreVertical } from "lucide-react";
import { resolveFilmImage } from "@/lib/sanity/image";
import type { FilmItem } from "@/lib/sanity/types";
import { FilmStill } from "./FilmStill";
import { RatingStars } from "./RatingStars";

interface TicketFilmCardProps {
  film: FilmItem;
  isHighlighted?: boolean;
  onOpenNote: (film: FilmItem) => void;
  priority?: boolean;
  sizes?: string;
}

export function TicketFilmCard({
  film,
  isHighlighted,
  onOpenNote,
  priority = false,
  sizes = "(max-width: 767px) calc(100vw - 48px), (max-width: 1152px) 46vw, 320px",
}: TicketFilmCardProps) {
  const highlighted = isHighlighted ?? Boolean(film.editorPick);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const posterVisual = resolveFilmImage(
    film.poster ?? film.heroImage,
    `${film.title} (${film.releaseYear}) still`,
    { width: 720, height: 484 }
  );

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/films/${film.slug}`;
    let didCopy = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        didCopy = true;
      } else {
        const helper = document.createElement("textarea");
        helper.value = shareUrl;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(helper);
      }
    } catch {
      didCopy = false;
    }

    if (didCopy) {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        setMenuOpen(false);
      }, 1100);
    } else {
      setMenuOpen(false);
    }
  };

  const filmHref = `/films/${film.slug}`;
  const reviewHref = `/films/${film.slug}#reviews`;

  const stubMeta = highlighted && film.runtime
    ? [String(film.releaseYear), film.genre?.name, `${film.runtime} min`]
        .filter(Boolean)
        .join(" · ")
    : [String(film.releaseYear), film.genre?.name].filter(Boolean).join(" · ");

  return (
    <article
      data-highlighted={highlighted ? "true" : "false"}
      className={`relative flex flex-col gap-[5px] transition-[transform,filter] duration-300 ease-out motion-safe:hover:-translate-y-px ${
        highlighted
          ? "ticket-card-selected"
          : "hover:drop-shadow-[0_6px_14px_rgba(36,33,31,0.06)]"
      }`}
    >
      {/* Top chamfered frame */}
      <div
        className={`ticket-top-clip relative border px-4 pb-4 pt-3.5 transition-colors duration-200 ${
          highlighted
            ? "border-accent bg-accent text-surface"
            : "border-rule bg-surface text-ink"
        }`}
      >
        <div className="flex items-baseline justify-between gap-2 pb-3">
          <h3 className="min-w-0 truncate font-serif text-[22px] leading-[1.15] tracking-[-0.01em]">
            <Link
              href={filmHref}
              className={`focus-ring rounded-sm transition-opacity hover:opacity-80 ${
                highlighted ? "text-surface" : "text-ink"
              }`}
            >
              {film.title}
            </Link>
          </h3>
          <RatingStars
            rating={film.averageRating}
            size="xs"
            variant={highlighted ? "on-accent" : "default"}
            className="shrink-0"
          />
        </div>

        <Link
          href={filmHref}
          aria-label={`View ${film.title} (${film.releaseYear})`}
          className={`focus-ring group block border p-[7px] transition-colors duration-200 ${
            highlighted
              ? "border-surface/30 bg-accent-mat"
              : "border-rule bg-surface-muted"
          }`}
        >
          <FilmStill
            image={posterVisual}
            sizes={sizes}
            preload={priority}
            imageClassName="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            fallbackClassName={
              highlighted ? "text-surface/80" : "text-ink-secondary"
            }
          />
        </Link>
      </div>

      {/* Bottom chamfered ticket stub */}
      <div
        className={`ticket-stub-clip relative flex items-center justify-between gap-3 border px-4 py-3.5 transition-colors duration-200 ${
          highlighted
            ? "border-accent bg-accent text-surface"
            : "border-rule bg-surface text-ink"
        }`}
      >
        <div className="min-w-0">
          <p
            className={`truncate text-[13px] leading-snug ${
              highlighted ? "text-surface/90" : "text-ink-secondary"
            }`}
          >
            {stubMeta}
          </p>
          <div className="mt-1">
            {highlighted ? (
              <Link
                href={film.reviewCount > 0 ? reviewHref : filmHref}
                className="focus-ring inline-block rounded-sm text-[13px] font-medium text-surface underline underline-offset-4 transition-opacity hover:opacity-85"
              >
                {film.reviewCount > 0 ? "Read review" : "Open film"}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onOpenNote(film)}
                className="focus-ring inline-block cursor-pointer rounded-sm text-[13px] font-medium text-ink underline-offset-4 transition-colors hover:text-accent hover:underline"
              >
                View note
              </button>
            )}
          </div>
        </div>

        <div className="h-8 w-8 shrink-0" aria-hidden="true" />
      </div>

      {/* Overflow menu anchored outside clip-path stub so dropdown is never clipped */}
      <div
        ref={menuContainerRef}
        className="absolute bottom-3.5 right-3 z-20"
      >
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={`More actions for ${film.title}`}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className={`focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] transition-colors ${
            highlighted
              ? "text-surface/85 hover:bg-surface/15 hover:text-surface"
              : "text-rule hover:bg-surface-muted hover:text-ink"
          }`}
        >
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label={`Actions for ${film.title}`}
            className="animate-menu-in absolute bottom-full right-0 mb-1.5 w-48 rounded-[4px] border border-rule bg-surface py-1 shadow-lg"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenNote(film);
              }}
              className="focus-ring flex w-full cursor-pointer items-center px-3.5 py-2 text-left text-[13px] text-ink transition-colors hover:bg-surface-muted"
            >
              View editorial note
            </button>
            <Link
              role="menuitem"
              href={film.reviewCount > 0 ? reviewHref : filmHref}
              onClick={() => setMenuOpen(false)}
              className="focus-ring flex w-full items-center px-3.5 py-2 text-left text-[13px] text-ink transition-colors hover:bg-surface-muted"
            >
              {film.reviewCount > 0 ? "Read review" : "Film details"}
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleCopyLink}
              className="focus-ring flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-[13px] text-ink transition-colors hover:bg-surface-muted"
            >
              <span>{copied ? "Link copied" : "Copy link"}</span>
              {copied && (
                <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
