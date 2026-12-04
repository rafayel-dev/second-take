import Link from "next/link";
import type { ReviewItem } from "@/lib/sanity/types";
import { RatingStars } from "../films/RatingStars";
import { Container } from "../ui/Container";
import { PortableBody } from "./PortableBody";
import { SpoilerToggle } from "./SpoilerToggle";

interface ReviewSectionProps {
  reviews: ReviewItem[];
  averageRating: number | null;
  scoredReviewCount: number;
  editorialNote?: string | null;
}

export function ReviewSection({
  reviews,
  averageRating,
  scoredReviewCount,
  editorialNote,
}: ReviewSectionProps) {
  const hasReviews = reviews.length > 0;
  const summaryLabel =
    scoredReviewCount === 0
      ? "Unrated · No scored reviews yet"
      : `Based on ${scoredReviewCount} scored ${
          scoredReviewCount === 1 ? "review" : "reviews"
        }`;

  return (
    <Container
      as="section"
      id="reviews"
      aria-labelledby="reviews-heading"
      className="pb-16 pt-2 md:pb-24"
    >
      <div className="rounded-[4px] border border-rule bg-surface p-6 md:p-9">
        <h2
          id="reviews-heading"
          className="font-serif text-[30px] leading-none tracking-[-0.015em] text-ink md:text-[34px]"
        >
          Reviews
        </h2>

        <hr className="mt-5 border-t border-rule" />

        {!hasReviews ? (
          <div className="grid grid-cols-1 gap-6 pt-6 md:grid-cols-[240px_1fr] md:gap-9">
            <div className="border-b border-rule pb-5 md:border-b-0 md:border-r md:pb-0 md:pr-8">
              <RatingStars rating={null} size="lg" />
              <p className="mt-2.5 text-[13px] text-ink-secondary">
                {summaryLabel}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                Editorial Note
              </p>
              <h3 className="mt-1.5 font-serif text-[24px] leading-snug text-ink">
                Full critical review pending
              </h3>
              <p className="mt-3 text-[15px] leading-[1.65] text-ink">
                {editorialNote ||
                  "This film has been cataloged in the Second Take archive ahead of full scored critical coverage."}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 pt-6 md:grid-cols-[240px_1fr] md:gap-10">
            {/* Left summary column */}
            <div className="border-b border-rule pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
              <RatingStars rating={averageRating} size="lg" />
              <p className="mt-2.5 text-[13px] text-ink-secondary">
                {summaryLabel}
              </p>
            </div>

            {/* Right reviews column */}
            <div className="space-y-10">
              {reviews.map((review, index) => {
                const hasSubRatings =
                  typeof review.storyRating === "number" ||
                  typeof review.performancesRating === "number" ||
                  typeof review.visualsRating === "number";

                return (
                  <article
                    key={review._id}
                    className={
                      index > 0 ? "border-t border-rule pt-8" : undefined
                    }
                  >
                    {review.author && (
                      <p className="text-[13px] font-medium text-accent">
                        {review.author.name}
                      </p>
                    )}

                    <h3 className="mt-1.5 font-serif text-[24px] leading-[1.2] text-ink md:text-[26px]">
                      <Link
                        href={`/reviews/${review.slug}`}
                        className="focus-ring rounded-sm transition-colors hover:text-accent"
                      >
                        {review.title}
                      </Link>
                    </h3>

                    {hasSubRatings && (
                      <div className="mt-4 flex flex-col gap-2.5 border-y border-rule py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-2">
                        {typeof review.storyRating === "number" && (
                          <div className="flex items-center gap-2.5 text-[13px] text-ink-secondary">
                            <span>Story</span>
                            <RatingStars
                              rating={review.storyRating}
                              size="xs"
                              showUnratedText={false}
                            />
                          </div>
                        )}
                        {typeof review.performancesRating === "number" && (
                          <div className="flex items-center gap-2.5 text-[13px] text-ink-secondary">
                            <span>Performances</span>
                            <RatingStars
                              rating={review.performancesRating}
                              size="xs"
                              showUnratedText={false}
                            />
                          </div>
                        )}
                        {typeof review.visualsRating === "number" && (
                          <div className="flex items-center gap-2.5 text-[13px] text-ink-secondary">
                            <span>Visuals</span>
                            <RatingStars
                              rating={review.visualsRating}
                              size="xs"
                              showUnratedText={false}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-5">
                      <PortableBody blocks={review.reviewBody} />
                    </div>

                    {review.spoilerText && (
                      <SpoilerToggle spoilerText={review.spoilerText} />
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
}
