import { defineArrayMember, defineField, defineType, type NumberRule } from "sanity";

const halfStepRatingValidation = (rule: NumberRule) => rule.min(0.5).max(5);

export const reviewSchema = defineType({
  name: "review",
  title: "Review",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Headline",
      type: "string",
      validation: (rule) => rule.required().min(3).max(140),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "movie",
      title: "Movie",
      type: "reference",
      to: [{ type: "movie" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "rating",
      title: "Overall Rating (0.5–5.0)",
      description: "Leave blank for unrated editorial dispatches.",
      type: "number",
      validation: (rule) => halfStepRatingValidation(rule),
    }),
    defineField({
      name: "storyRating",
      title: "Story Rating",
      type: "number",
      validation: (rule) => halfStepRatingValidation(rule),
    }),
    defineField({
      name: "performancesRating",
      title: "Performances Rating",
      type: "number",
      validation: (rule) => halfStepRatingValidation(rule),
    }),
    defineField({
      name: "visualsRating",
      title: "Visuals Rating",
      type: "number",
      validation: (rule) => halfStepRatingValidation(rule),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required().min(15).max(320),
    }),
    defineField({
      name: "reviewBody",
      title: "Review Body",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Subheading", value: "h3" },
            { title: "Pull Quote", value: "blockquote" },
          ],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "spoilerText",
      title: "Spoiler Commentary",
      description: "Hidden behind the 'Show spoilers' button until expanded by the reader.",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "featured",
      title: "Featured Review",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "status",
      title: "Publication Status",
      type: "string",
      options: {
        list: [
          { title: "Published", value: "published" },
          { title: "Draft", value: "draft" },
          { title: "Archived", value: "archived" },
        ],
        layout: "radio",
      },
      initialValue: "published",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "title",
      movieTitle: "movie.title",
      authorName: "author.name",
      rating: "rating",
      status: "status",
    },
    prepare({ title, movieTitle, authorName, rating, status }) {
      const score = typeof rating === "number" ? `${rating}/5` : "Unrated";
      return {
        title: title || "Untitled Review",
        subtitle: [movieTitle, authorName, score, status].filter(Boolean).join(" · "),
      };
    },
  },
});
