"use client";

import type { FilmItem } from "@/lib/sanity/types";
import { TicketFilmCard } from "./TicketFilmCard";

interface FilmGridProps {
  films: FilmItem[];
  highlightedFilmId?: string | null;
  onOpenNote: (film: FilmItem) => void;
}

export function FilmGrid({
  films,
  highlightedFilmId = null,
  onOpenNote,
}: FilmGridProps) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {films.map((film) => (
        <TicketFilmCard
          key={film._id}
          film={film}
          isHighlighted={
            highlightedFilmId ? film._id === highlightedFilmId : Boolean(film.editorPick)
          }
          onOpenNote={onOpenNote}
          sizes="(max-width: 639px) calc(100vw - 48px), (max-width: 1023px) calc(50vw - 36px), 320px"
        />
      ))}
    </div>
  );
}
