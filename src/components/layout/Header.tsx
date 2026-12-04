import Link from "next/link";
import { Container } from "../ui/Container";

interface HeaderProps {
  activePath?: "home" | "films" | "reel" | "detail";
}

export function Header({ activePath = "home" }: HeaderProps) {
  return (
    <header className="border-b border-rule bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[4px] focus:bg-accent focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-surface"
      >
        Skip to main content
      </a>
      <Container className="flex h-16 items-center justify-between md:h-[72px]">
        <Link
          href="/"
          className="focus-ring rounded-sm font-serif text-[26px] leading-none tracking-[-0.015em] text-ink transition-colors hover:text-accent md:text-[30px]"
        >
          Second Take
        </Link>
        <nav aria-label="Primary navigation" className="flex items-center gap-6">
          <Link
            href="/films"
            aria-current={activePath === "films" ? "page" : undefined}
            className={`focus-ring rounded-sm px-1 py-0.5 text-[14px] font-medium transition-colors ${
              activePath === "films"
                ? "text-accent underline underline-offset-4"
                : "text-ink hover:text-accent"
            }`}
          >
            Films
          </Link>
        </nav>
      </Container>
    </header>
  );
}
