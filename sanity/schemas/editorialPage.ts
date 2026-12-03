import { defineArrayMember, defineField, defineType } from "sanity";

export const editorialPageSchema = defineType({
  name: "editorialPage",
  title: "Editorial Page",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Page Title",
      type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "slug",
      title: "Page Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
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
    defineField({
      name: "sections",
      title: "Content Blocks",
      type: "array",
      of: [
        defineArrayMember({ type: "heroBlock" }),
        defineArrayMember({ type: "filmCollectionBlock" }),
        defineArrayMember({ type: "featuredFilmsBlock" }),
        defineArrayMember({ type: "latestReviewsBlock" }),
        defineArrayMember({ type: "editorialTextBlock" }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      title: "title",
      slug: "slug.current",
    },
    prepare({ title, slug }) {
      return {
        title: title || "Untitled Page",
        subtitle: slug ? `/${slug === "home" ? "" : slug}` : undefined,
      };
    },
  },
});
