export interface ImageDimensions {
  width: number;
  height: number;
}

export interface SanityImageAssetRef {
  _id: string;
  url: string;
  metadata?: {
    dimensions?: ImageDimensions;
  };
}

export interface SanityCrop {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface SanityHotspot {
  x: number;
  y: number;
  height: number;
  width: number;
}

export interface FilmImageField {
  alt?: string | null;
  asset?: SanityImageAssetRef | null;
  crop?: SanityCrop | null;
  hotspot?: SanityHotspot | null;
}

export interface Genre {
  _id: string;
  name: string;
  slug: string;
  description?: string | null;
}

export interface Author {
  _id: string;
  name: string;
  slug: string;
  biography: string;
  avatar?: FilmImageField | null;
}

export interface PortableTextSpan {
  _type: "span";
  _key: string;
  text: string;
  marks?: string[];
}

export interface PortableTextMarkDef {
  _key: string;
  _type: string;
  href?: string;
}

export interface PortableTextBlock {
  _type: "block";
  _key: string;
  style?: "normal" | "h2" | "h3" | "h4" | "blockquote" | string;
  listItem?: "bullet" | "number" | string;
  level?: number;
  markDefs?: PortableTextMarkDef[];
  children: PortableTextSpan[];
}

export type ReviewStatus = "published" | "draft" | "archived";

export interface ReviewItem {
  _id: string;
  title?: string;
  slug: string;
  rating: number | null;
  storyRating?: number | null;
  performancesRating?: number | null;
  visualsRating?: number | null;
  excerpt: string;
  reviewBody?: PortableTextBlock[];
  spoilerText?: string | null;
  publishedAt?: string;
  featured: boolean;
  status: ReviewStatus;
  author?: Author | null;
  movie?: {
    _id: string;
    title: string;
    slug: string;
    releaseYear: number;
    runtime?: number | null;
    synopsis: string;
    genre: Genre | null;
    poster: FilmImageField | null;
    heroImage?: FilmImageField | null;
  } | null;
}

export interface RawMovieResult {
  _id: string;
  title: string;
  slug: string;
  releaseYear: number;
  runtime?: number | null;
  synopsis: string;
  editorialNote?: string | null;
  featured: boolean;
  editorPick: boolean;
  displayOrder: number;
  publishedAt: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  poster?: FilmImageField | null;
  heroImage?: FilmImageField | null;
  genre: Genre | null;
  reviews?: ReviewItem[];
}

export interface FilmItem extends RawMovieResult {
  averageRating: number | null;
  scoredReviewCount: number;
  reviewCount: number;
  primaryReviewSlug: string | null;
  reviews: ReviewItem[];
}

export type CollectionLayout = "grid" | "list" | "reel";

export interface HeroBlockData {
  _key: string;
  _type: "heroBlock";
  eyebrow: string;
  ctaLabel: string;
  featuredMovie?: RawMovieResult | null;
}

export interface FilmCollectionBlockData {
  _key: string;
  _type: "filmCollectionBlock";
  heading: string;
  subtitle?: string | null;
  layout: CollectionLayout;
  itemsPerPage: number;
  showFilters: boolean;
  showPagination: boolean;
}

export interface FeaturedFilmsBlockData {
  _key: string;
  _type: "featuredFilmsBlock";
  heading: string;
  subheading?: string | null;
  films?: RawMovieResult[] | null;
}

export interface LatestReviewsBlockData {
  _key: string;
  _type: "latestReviewsBlock";
  heading: string;
  limit: number;
}

export interface EditorialTextBlockData {
  _key: string;
  _type: "editorialTextBlock";
  heading: string;
  body: PortableTextBlock[];
}

export type PageSectionBlock =
  | HeroBlockData
  | FilmCollectionBlockData
  | FeaturedFilmsBlockData
  | LatestReviewsBlockData
  | EditorialTextBlockData;

export interface EditorialPageData {
  _id: string;
  title: string;
  slug: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  sections: PageSectionBlock[];
}

export type FilmSortOption =
  | "highest-rated"
  | "newest"
  | "oldest"
  | "title-asc"
  | "featured";

export interface FilmQueryParams {
  genre?: string;
  year?: number | null;
  sort?: FilmSortOption;
  page?: number;
  pageSize?: number;
}

export interface PaginatedFilmsResult {
  films: FilmItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableGenres: Genre[];
  availableYears: number[];
}
