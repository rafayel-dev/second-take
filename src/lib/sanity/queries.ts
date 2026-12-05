export const IMAGE_PROJECTION = `{
  alt,
  hotspot,
  crop,
  "asset": asset->{
    _id,
    url,
    metadata {
      dimensions {
        width,
        height
      }
    }
  }
}`;

export const AUTHOR_PROJECTION = `{
  _id,
  name,
  "slug": slug.current,
  biography,
  "avatar": avatar${IMAGE_PROJECTION}
}`;

export const REVIEW_METRICS_PROJECTION = `{
  _id,
  "slug": slug.current,
  rating,
  storyRating,
  performancesRating,
  visualsRating,
  excerpt,
  featured,
  status
}`;

export const REVIEW_SUMMARY_PROJECTION = `{
  _id,
  title,
  "slug": slug.current,
  rating,
  storyRating,
  performancesRating,
  visualsRating,
  excerpt,
  reviewBody,
  spoilerText,
  publishedAt,
  featured,
  status,
  "author": author->${AUTHOR_PROJECTION}
}`;

export const MOVIE_CARD_PROJECTION = `{
  _id,
  title,
  "slug": slug.current,
  releaseYear,
  runtime,
  synopsis,
  editorialNote,
  featured,
  editorPick,
  displayOrder,
  publishedAt,
  "poster": poster${IMAGE_PROJECTION},
  "heroImage": heroImage${IMAGE_PROJECTION},
  "genre": genre->{
    _id,
    name,
    "slug": slug.current
  },
  "reviews": *[_type == "review" && movie._ref == ^._id && status == "published"] | order(featured desc, publishedAt desc)${REVIEW_METRICS_PROJECTION}
}`;

export const MOVIE_PROJECTION = `{
  _id,
  title,
  "slug": slug.current,
  releaseYear,
  runtime,
  synopsis,
  editorialNote,
  featured,
  editorPick,
  displayOrder,
  publishedAt,
  seoTitle,
  seoDescription,
  "poster": poster${IMAGE_PROJECTION},
  "heroImage": heroImage${IMAGE_PROJECTION},
  "genre": genre->{
    _id,
    name,
    "slug": slug.current,
    description
  },
  "reviews": *[_type == "review" && movie._ref == ^._id && status == "published"] | order(featured desc, publishedAt desc)${REVIEW_SUMMARY_PROJECTION}
}`;

export const ALL_MOVIES_QUERY = `*[_type == "movie" && defined(slug.current)] | order(displayOrder asc, publishedAt desc)${MOVIE_CARD_PROJECTION}`;

export const MOVIE_BY_SLUG_QUERY = `*[_type == "movie" && slug.current == $slug][0]${MOVIE_PROJECTION}`;

export const ALL_MOVIE_SLUGS_QUERY = `*[_type == "movie" && defined(slug.current)]{ "slug": slug.current }`;

export const EDITOR_PICK_QUERY = `*[_type == "movie" && editorPick == true && defined(slug.current)] | order(_updatedAt desc, displayOrder asc)[0]${MOVIE_CARD_PROJECTION}`;

export const ALL_GENRES_QUERY = `*[_type == "genre"] | order(name asc){
  _id,
  name,
  "slug": slug.current,
  description
}`;

export const EDITORIAL_PAGE_QUERY = `*[_type == "editorialPage" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  seoTitle,
  seoDescription,
  sections[]{
    _key,
    _type,
    eyebrow,
    ctaLabel,
    heading,
    subheading,
    subtitle,
    layout,
    itemsPerPage,
    showFilters,
    showPagination,
    limit,
    body,
    "featuredMovie": featuredMovie->${MOVIE_CARD_PROJECTION},
    "films": films[]->${MOVIE_CARD_PROJECTION}
  }
}`;

export const REVIEW_BY_SLUG_QUERY = `*[_type == "review" && slug.current == $slug && status == "published"][0]{
  _id,
  title,
  "slug": slug.current,
  rating,
  storyRating,
  performancesRating,
  visualsRating,
  excerpt,
  reviewBody,
  spoilerText,
  publishedAt,
  featured,
  status,
  "author": author->${AUTHOR_PROJECTION},
  "movie": movie->{
    _id,
    title,
    "slug": slug.current,
    releaseYear,
    runtime,
    synopsis,
    "genre": genre->{
      _id,
      name,
      "slug": slug.current,
      description
    },
    "poster": poster${IMAGE_PROJECTION},
    "heroImage": heroImage${IMAGE_PROJECTION}
  }
}`;

export const ALL_REVIEW_SLUGS_QUERY = `*[_type == "review" && status == "published" && defined(slug.current)]{ "slug": slug.current }`;

export const LATEST_REVIEWS_QUERY = `*[_type == "review" && status == "published" && defined(slug.current)] | order(publishedAt desc)[0...$limit]{
  _id,
  title,
  "slug": slug.current,
  rating,
  storyRating,
  performancesRating,
  visualsRating,
  excerpt,
  publishedAt,
  featured,
  status,
  "author": author->{
    _id,
    name,
    "slug": slug.current
  }
}`;
