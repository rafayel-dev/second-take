"use client";

import Link from "next/link";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container
      as="main"
      size="compact"
      className="flex min-h-screen flex-col justify-center py-16"
    >
      <div className="rounded-[4px] border border-rule bg-surface p-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          Projection Error
        </p>
        <h1 className="mt-2 font-serif text-[36px] leading-tight text-ink">
          Unable to load editorial content
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-secondary">
          An unexpected error occurred while fetching from the content store.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={reset}
            className="px-5"
          >
            Try again
          </Button>
          <Link
            href="/"
            className={buttonStyles({ variant: "outline", size: "sm", className: "px-5" })}
          >
            Back home
          </Link>
        </div>
      </div>
    </Container>
  );
}
