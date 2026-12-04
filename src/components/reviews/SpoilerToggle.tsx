"use client";

import { useState } from "react";
import { Button } from "../ui/Button";

interface SpoilerToggleProps {
  spoilerText: string;
}

export function SpoilerToggle({ spoilerText }: SpoilerToggleProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="mt-6">
      <Button
        variant="outline"
        size="md"
        fullWidth
        aria-expanded={revealed}
        onClick={() => setRevealed((prev) => !prev)}
      >
        {revealed ? "Hide spoilers" : "Show spoilers"}
      </Button>

      <div
        aria-hidden={!revealed}
        className={`grid transition-[grid-template-rows,opacity,margin-top] duration-250 ease-out motion-reduce:transition-none ${
          revealed
            ? "mt-4 grid-rows-[1fr] opacity-100"
            : "pointer-events-none invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="rounded-[4px] border border-rule bg-background p-4 text-[14px] leading-[1.6] text-ink">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              Spoiler Discussion
            </p>
            <p>{spoilerText}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
