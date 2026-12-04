import dynamic from "next/dynamic";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { isSanityConfigured } from "../../../../sanity/env";

const StudioClient = dynamic(() =>
  import("./StudioClient").then((mod) => mod.StudioClient)
);

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <>
        <Header />
        <Container
          as="main"
          id="main-content"
          size="compact"
          className="flex min-h-[calc(100vh-72px)] flex-col justify-center py-16"
        >
          <div className="rounded-[4px] border border-rule bg-surface p-8 md:p-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              Sanity Studio Configuration
            </p>
            <h1 className="mt-2 font-serif text-[36px] leading-tight text-ink">
              Connect your Sanity project to launch Studio
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
              Second Take is running in local GROQ seed-dataset mode because{" "}
              <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[13px] text-ink">
                NEXT_PUBLIC_SANITY_PROJECT_ID
              </code>{" "}
              is not yet configured.
            </p>
            <ol className="mt-6 list-decimal space-y-2.5 pl-5 text-[14px] leading-relaxed text-ink">
              <li>
                Copy{" "}
                <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[13px]">
                  .env.example
                </code>{" "}
                to{" "}
                <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[13px]">
                  .env.local
                </code>
                .
              </li>
              <li>
                Set{" "}
                <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[13px]">
                  NEXT_PUBLIC_SANITY_PROJECT_ID
                </code>{" "}
                and{" "}
                <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[13px]">
                  NEXT_PUBLIC_SANITY_DATASET
                </code>
                .
              </li>
              <li>
                Run{" "}
                <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[13px]">
                  npm run seed
                </code>{" "}
                with{" "}
                <code className="rounded bg-surface-muted px-1.5 py-0.5 text-[13px]">
                  SANITY_API_WRITE_TOKEN
                </code>{" "}
                to populate all 18 films, reviews, genres, authors, and editorial
                pages.
              </li>
            </ol>
            <div className="mt-7">
              <Link
                href="/"
                className={buttonStyles({ variant: "primary", size: "lg" })}
              >
                Return to Second Take
              </Link>
            </div>
          </div>
        </Container>
      </>
    );
  }

  return <StudioClient />;
}
