import type { FilmItem } from "@/lib/sanity/types";
import { FilmListItem } from "./FilmListItem";

interface FilmListProps {
  films: FilmItem[];
}

export function FilmList({ films }: FilmListProps) {
  return (
    <ul className="mt-6 border-t border-rule" aria-label="Films directory">
      {films.map((film) => (
        <FilmListItem key={film._id} film={film} />
      ))}
    </ul>
  );
}
