import { type SchemaTypeDefinition } from "sanity";
import { authorSchema } from "./author";
import { editorialTextBlockSchema } from "./blocks/editorialTextBlock";
import { featuredFilmsBlockSchema } from "./blocks/featuredFilmsBlock";
import { filmCollectionBlockSchema } from "./blocks/filmCollectionBlock";
import { heroBlockSchema } from "./blocks/heroBlock";
import { latestReviewsBlockSchema } from "./blocks/latestReviewsBlock";
import { editorialPageSchema } from "./editorialPage";
import { genreSchema } from "./genre";
import { movieSchema } from "./movie";
import { reviewSchema } from "./review";

export const schemaTypes: SchemaTypeDefinition[] = [
  // Documents
  movieSchema,
  reviewSchema,
  authorSchema,
  genreSchema,
  editorialPageSchema,
  // Reusable Blocks
  heroBlockSchema,
  filmCollectionBlockSchema,
  featuredFilmsBlockSchema,
  latestReviewsBlockSchema,
  editorialTextBlockSchema,
];
