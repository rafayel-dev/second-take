"use client";

import { useState } from "react";

interface SpoilerToggleProps {
  spoilerText: string;
}

export function SpoilerToggle({ spoilerText }: SpoilerToggleProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="mt-6">
      <button
        type="button"
        aria-expanded={revealed}
        onClick={() => setRevealed((prev) => !prev)}
        className="focus-ring inline-flex h-[42px] w-full cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-surface px-5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-muted md:w-auto"
      >
        {revealed ? "Hide spoilers" : "Show spoilers"}
      </button>

      {revealed && (
        <div className="mt-4 rounded-[4px] border border-rule bg-background p-4 text-[14px] leading-[1.6] text-ink">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
            Spoiler Discussion
          </p>
          <p>{spoilerText}</p>
        </div>
      )}
    </div>
  );
}
