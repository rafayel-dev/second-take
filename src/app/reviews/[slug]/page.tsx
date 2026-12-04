import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RatingStars } from "@/components/films/RatingStars";
import { Header } from "@/components/layout/Header";
import { PortableBody } from "@/components/reviews/PortableBody";
import { SpoilerToggle } from "@/components/reviews/SpoilerToggle";
import { getAllReviewSlugs, getReviewBySlug } from "@/lib/sanity/fetchers";
import { resolveFilmImage } from "@/lib/sanity/image";

interface ReviewDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllReviewSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ReviewDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const review = await getReviewBySlug(slug);

  if (!review) {
    return {
      title: "Review Not Found",
    };
  }

  const title = review.movie
    ? `${review.title} — ${review.movie.title} Review`
    : review.title;

  return {
    title,
    description: review.excerpt,
    alternates: {
      canonical: `/reviews/${review.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description: review.excerpt,
      url: `/reviews/${review.slug}`,
    },
  };
}

export default async function ReviewDetailPage({
  params,
}: ReviewDetailPageProps) {
  const { slug } = await params;
  const review = await getReviewBySlug(slug);

  if (!review) {
    notFound();
  }

  const still = review.movie
    ? resolveFilmImage(
        review.movie.heroImage ?? review.movie.poster,
        `${review.movie.title} still`,
        { width: 960, height: 640 }
      )
    : null;

  const publishedLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(review.publishedAt));

  return (
    <>
      <Header activePath="detail" />
      <main id="main-content" className="mx-auto max-w-[880px] px-6 pb-20 pt-8">
        <div>
          <Link
            href={
              review.movie ? `/films/${review.movie.slug}` : "/films"
            }
            className="focus-ring inline-flex h-[42px] items-center gap-2 rounded-[4px] border border-rule bg-surface px-4 text-[13px] font-medium leading-none text-ink transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5 translate-y-[0.5px]" aria-hidden="true" />
            <span>
              {review.movie
                ? `Back to ${review.movie.title}`
                : "Back to films"}
            </span>
          </Link>
        </div>

        <article className="mt-8 rounded-[4px] border border-rule bg-surface p-6 md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]">
            <span className="font-medium text-accent">
              {review.author?.name ?? "Staff Critic"}
            </span>
            <time dateTime={review.publishedAt} className="text-ink-secondary">
              {publishedLabel}
            </time>
          </div>

          <h1 className="mt-2 font-serif text-[36px] leading-[1.08] tracking-[-0.015em] text-ink md:text-[48px]">
            {review.title}
          </h1>

          {review.movie && (
            <p className="mt-3 text-[14px] text-ink-secondary">
              On{" "}
              <Link
                href={`/films/${review.movie.slug}`}
                className="focus-ring font-medium text-ink underline underline-offset-4 hover:text-accent"
              >
                {review.movie.title}
              </Link>{" "}
              ({review.movie.releaseYear}
              {review.movie.genre?.name ? ` · ${review.movie.genre.name}` : ""}
              {review.movie.runtime ? ` · ${review.movie.runtime} min` : ""})
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-rule py-4">
            <div className="flex items-center gap-2.5 text-[13px] text-ink-secondary">
              <span className="font-medium text-ink">Overall</span>
              <RatingStars rating={review.rating} size="sm" />
            </div>
            {typeof review.storyRating === "number" && (
              <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
                <span>Story</span>
                <RatingStars
                  rating={review.storyRating}
                  size="xs"
                  showUnratedText={false}
                />
              </div>
            )}
            {typeof review.performancesRating === "number" && (
              <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
                <span>Performances</span>
                <RatingStars
                  rating={review.performancesRating}
                  size="xs"
                  showUnratedText={false}
                />
              </div>
            )}
            {typeof review.visualsRating === "number" && (
              <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
                <span>Visuals</span>
                <RatingStars
                  rating={review.visualsRating}
                  size="xs"
                  showUnratedText={false}
                />
              </div>
            )}
          </div>

          {still && (
            <div className="mt-6 border border-rule bg-surface-muted p-2">
              <div className="relative aspect-[1264/848] w-full overflow-hidden">
                <Image
                  src={still.src}
                  alt={still.alt}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 880px) calc(100vw - 80px), 780px"
                  className="object-cover"
                />
              </div>
            </div>
          )}

          <div className="mt-6">
            <PortableBody blocks={review.reviewBody} />
          </div>

          {review.spoilerText && (
            <SpoilerToggle spoilerText={review.spoilerText} />
          )}

          {review.author && (
            <footer className="mt-8 border-t border-rule pt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                About the Critic
              </p>
              <p className="mt-1 font-serif text-[22px] text-ink">
                {review.author.name}
              </p>
              <p className="mt-1 text-[14px] leading-relaxed text-ink-secondary">
                {review.author.biography}
              </p>
            </footer>
          )}
        </article>
      </main>
    </>
  );
}
