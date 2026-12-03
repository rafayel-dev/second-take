"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-[640px] flex-col justify-center px-6 py-16">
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
          <button
            type="button"
            onClick={reset}
            className="focus-ring inline-flex h-10 cursor-pointer items-center justify-center rounded-[4px] bg-accent px-5 text-[13px] font-medium text-surface transition-colors hover:bg-accent-hover"
          >
            Try again
          </button>
          <Link
            href="/"
            className="focus-ring inline-flex h-10 items-center justify-center rounded-[4px] border border-rule bg-surface px-5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-muted"
          >
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
