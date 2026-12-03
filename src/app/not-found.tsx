import Link from "next/link";
import { Header } from "@/components/layout/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" className="mx-auto max-w-[680px] px-6 py-20">
        <div className="rounded-[4px] border border-rule bg-surface p-8 text-center md:p-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
            404 · Not Found
          </p>
          <h1 className="mt-2 font-serif text-[40px] leading-tight text-ink">
            This reel is missing from the archive
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
            The film or review you requested could not be found or has not been
            published yet.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="focus-ring inline-flex h-11 items-center justify-center rounded-[4px] bg-accent px-6 text-[14px] font-medium text-surface transition-colors hover:bg-accent-hover"
            >
              Go to homepage
            </Link>
            <Link
              href="/films"
              className="focus-ring inline-flex h-11 items-center justify-center rounded-[4px] border border-rule bg-surface px-6 text-[14px] font-medium text-ink transition-colors hover:bg-surface-muted"
            >
              Browse films
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
