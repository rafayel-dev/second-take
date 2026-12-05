import { defineField, defineType } from "sanity";

export const movieSchema = defineType({
  name: "movie",
  title: "Movie",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required().min(1).max(120),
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
      name: "poster",
      title: "Poster / Card Still",
      type: "image",
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "string",
          validation: (rule) => rule.required().max(160),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroImage",
      title: "Hero Still",
      description: "Optional wide hero still; falls back to Poster when omitted.",
      type: "image",
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "releaseYear",
      title: "Release Year",
      type: "number",
      validation: (rule) => rule.required().integer().min(1888).max(2100),
    }),
    defineField({
      name: "genre",
      title: "Genre",
      type: "reference",
      to: [{ type: "genre" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "runtime",
      title: "Runtime (minutes)",
      type: "number",
      validation: (rule) => rule.integer().min(1).max(600),
    }),
    defineField({
      name: "synopsis",
      title: "Synopsis",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().min(15).max(500),
    }),
    defineField({
      name: "editorialNote",
      title: "Editorial Note",
      description: "Short programmer note displayed in quick-view note dialogs.",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "featured",
      title: "Featured",
      description:
        "Prioritizes this film near the top when sorting by Editor's order.",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "editorPick",
      title: "Editor's Pick",
      description:
        "Sets this film as the Editor's Pick hero and highlighted terracotta card (most recently published Editor's Pick takes priority).",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "displayOrder",
      title: "Display Order",
      type: "number",
      initialValue: 100,
      validation: (rule) => rule.integer().min(1),
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seoTitle",
      title: "SEO Title",
      type: "string",
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO Description",
      type: "text",
      rows: 2,
      validation: (rule) => rule.max(160),
    }),
  ],
  orderings: [
    {
      title: "Display Order",
      name: "displayOrderAsc",
      by: [{ field: "displayOrder", direction: "asc" }],
    },
    {
      title: "Release Year (Newest)",
      name: "releaseYearDesc",
      by: [{ field: "releaseYear", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      year: "releaseYear",
      genre: "genre.name",
      media: "poster",
    },
    prepare({ title, year, genre, media }) {
      return {
        title: title || "Untitled Film",
        subtitle: [year, genre].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
