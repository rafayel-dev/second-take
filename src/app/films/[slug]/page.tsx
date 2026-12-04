import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Film } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { ReviewSection } from "@/components/reviews/ReviewSection";
import { getAllMovieSlugs, getMovieBySlug } from "@/lib/sanity/fetchers";
import { resolveFilmImage } from "@/lib/sanity/image";
import { siteUrl } from "@/lib/siteUrl";

interface FilmDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllMovieSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: FilmDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const film = await getMovieBySlug(slug);

  if (!film) {
    return {
      title: "Film Not Found",
    };
  }

  const title = film.seoTitle || `${film.title} (${film.releaseYear})`;
  const description = film.seoDescription || film.synopsis;
  const ogImage = resolveFilmImage(
    film.heroImage ?? film.poster,
    `${film.title} film still`,
    { width: 1200, height: 630 }
  );

  return {
    title,
    description,
    alternates: {
      canonical: `/films/${film.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/films/${film.slug}`,
      images: ogImage ? [{ url: ogImage.src, alt: ogImage.alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage.src] : undefined,
    },
  };
}

export default async function FilmDetailPage({ params }: FilmDetailPageProps) {
  const { slug } = await params;
  const film = await getMovieBySlug(slug);

  if (!film) {
    notFound();
  }

  const heroVisual = resolveFilmImage(
    film.heroImage ?? film.poster,
    `${film.title} (${film.releaseYear}) film still`,
    { width: 1248, height: 782 }
  );

  const metaParts = [
    String(film.releaseYear),
    film.genre?.name,
    film.runtime ? `${film.runtime} min` : null,
  ].filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: film.title,
    description: film.synopsis,
    datePublished: String(film.releaseYear),
    genre: film.genre?.name,
    duration: film.runtime ? `PT${film.runtime}M` : undefined,
    image: heroVisual
      ? heroVisual.src.startsWith("/")
        ? `${siteUrl}${heroVisual.src}`
        : heroVisual.src
      : undefined,
    url: `${siteUrl}/films/${film.slug}`,
    ...(film.averageRating !== null && film.scoredReviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: film.averageRating,
            bestRating: 5,
            worstRating: 0.5,
            ratingCount: film.scoredReviewCount,
          },
        }
      : {}),
  };

  return (
    <>
      <Header activePath="detail" />
      <main id="main-content">
        <article className="mx-auto max-w-[1152px] px-6 pb-8 pt-6 md:pb-10 md:pt-8">
          <div>
            <Link
              href="/films"
              className="focus-ring inline-flex h-[42px] items-center gap-2 rounded-[4px] border border-rule bg-surface px-4 text-[13px] font-medium leading-none text-ink transition-colors hover:bg-surface-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5 translate-y-[0.5px]" aria-hidden="true" />
              <span>Back to films</span>
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-y-5 md:mt-10 md:grid-cols-[minmax(0,1fr)_55%] md:grid-rows-[auto_1fr] md:items-start md:gap-x-10 md:gap-y-5 lg:grid-cols-[minmax(0,1fr)_624px] lg:gap-x-12">
            {/* Title + meta */}
            <div className="md:col-start-1 md:row-start-1 md:pt-4">
              <h1 className="font-serif text-[40px] leading-[1.03] tracking-[-0.015em] text-ink md:max-w-[300px] md:text-[56px]">
                {film.title}
              </h1>
              <p className="mt-3.5 text-[14px] text-ink-secondary md:mt-4">
                {metaParts.join(" · ")}
              </p>
            </div>

            {/* Hero image (between meta and synopsis on mobile, right col on desktop) */}
            <div className="md:col-start-2 md:row-span-2 md:row-start-1">
              <div className="overflow-hidden bg-surface-muted">
                {heroVisual ? (
                  <div className="relative aspect-[1264/848] w-full md:aspect-[624/391]">
                    <Image
                      src={heroVisual.src}
                      alt={heroVisual.alt}
                      fill
                      preload
                      fetchPriority="high"
                      sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1152px) 55vw, 624px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[624/391] w-full flex-col items-center justify-center gap-2 border border-rule bg-surface-muted text-ink-secondary">
                    <Film className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />
                    <span className="text-[13px]">Archival still unavailable</span>
                  </div>
                )}
              </div>
            </div>

            {/* Synopsis */}
            <div className="md:col-start-1 md:row-start-2">
              <p className="max-w-[400px] text-[15px] leading-[1.6] text-ink">
                {film.synopsis}
              </p>
            </div>
          </div>
        </article>

        <ReviewSection
          reviews={film.reviews}
          averageRating={film.averageRating}
          scoredReviewCount={film.scoredReviewCount}
          editorialNote={film.editorialNote}
        />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
