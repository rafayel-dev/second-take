interface RatingStarsProps {
  rating: number | null | undefined;
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "default" | "on-accent";
  showUnratedText?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: "h-3 w-3",
  sm: "h-[14px] w-[14px]",
  md: "h-4 w-4",
  lg: "h-5 w-5",
} as const;

const GAP_MAP = {
  xs: "gap-[3px]",
  sm: "gap-1",
  md: "gap-1.5",
  lg: "gap-1.5",
} as const;

function StarShape({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2.25l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.15l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.25z" />
    </svg>
  );
}

export function RatingStars({
  rating,
  size = "sm",
  variant = "default",
  showUnratedText = true,
  className = "",
}: RatingStarsProps) {
  if (rating === null || rating === undefined || Number.isNaN(rating)) {
    if (!showUnratedText) {
      return null;
    }
    return (
      <span
        className={`text-[13px] font-normal ${
          variant === "on-accent" ? "text-surface/85" : "text-ink-secondary"
        } ${className}`}
      >
        Unrated
      </span>
    );
  }

  const clamped = Math.min(5, Math.max(0, rating));
  const rounded = Math.round(clamped * 2) / 2;
  const formatted = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1);
  const sizeClass = SIZE_MAP[size];
  const gapClass = GAP_MAP[size];

  return (
    <div
      role="img"
      aria-label={`Rated ${formatted} out of 5 stars`}
      className={`inline-flex items-center ${gapClass} ${className}`}
    >
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const diff = rounded - (starIndex - 1);
        const fillAmount = diff >= 1 ? 1 : diff >= 0.5 ? 0.5 : 0;

        return (
          <span
            key={starIndex}
            className={`relative inline-block shrink-0 ${sizeClass}`}
          >
            {/* Empty / base star */}
            {variant === "on-accent" ? (
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={`${sizeClass} fill-none stroke-surface/80 stroke-[1.75]`}
              >
                <path d="M12 2.25l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.15l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.25z" />
              </svg>
            ) : (
              <StarShape
                className={`${sizeClass} fill-star-empty stroke-rule/60 stroke-[0.75]`}
              />
            )}

            {/* Filled overlay (full or crisp 50% left half) */}
            {fillAmount > 0 && (
              <span
                className={`absolute inset-y-0 left-0 overflow-hidden ${
                  fillAmount === 0.5 ? "w-1/2" : "w-full"
                }`}
              >
                <StarShape
                  className={`${sizeClass} ${
                    variant === "on-accent"
                      ? "fill-surface stroke-surface stroke-[0.75]"
                      : "fill-accent stroke-accent stroke-[0.75]"
                  }`}
                />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
