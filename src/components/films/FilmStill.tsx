import Image from "next/image";
import { Film } from "lucide-react";
import type { ResolvedImage } from "@/lib/sanity/image";

interface FilmStillProps {
  image: ResolvedImage | null;
  aspectClass?: string;
  sizes: string;
  preload?: boolean;
  imageClassName?: string;
  fallbackClassName?: string;
  compact?: boolean;
}

export function FilmStill({
  image,
  aspectClass = "aspect-[1264/848]",
  sizes,
  preload = false,
  imageClassName = "object-cover",
  fallbackClassName = "text-ink-secondary",
  compact = false,
}: FilmStillProps) {
  if (!image) {
    return (
      <div
        className={`flex ${aspectClass} w-full flex-col items-center justify-center gap-2 ${fallbackClassName}`}
      >
        <Film
          className={compact ? "h-4 w-4 stroke-[1.5]" : "h-7 w-7 stroke-[1.5]"}
          aria-hidden="true"
        />
        {!compact && (
          <span className="text-[12px]">Archival still unavailable</span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative ${aspectClass} w-full overflow-hidden`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        {...(preload ? { preload: true, fetchPriority: "high" as const } : {})}
        sizes={sizes}
        className={imageClassName}
      />
    </div>
  );
}
