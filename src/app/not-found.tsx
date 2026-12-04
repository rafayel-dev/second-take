import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <>
      <Header />
      <Container as="main" id="main-content" size="compact" className="py-20">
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
              className={buttonStyles({ variant: "primary", size: "lg" })}
            >
              Go to homepage
            </Link>
            <Link
              href="/films"
              className={buttonStyles({ variant: "outline", size: "lg" })}
            >
              Browse films
            </Link>
          </div>
        </div>
      </Container>
    </>
  );
}
