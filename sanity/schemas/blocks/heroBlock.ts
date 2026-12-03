import { defineField, defineType } from "sanity";

export const heroBlockSchema = defineType({
  name: "heroBlock",
  title: "Hero Block (Editor's Pick)",
  type: "object",
  fields: [
    defineField({
      name: "eyebrow",
      title: "Eyebrow Label",
      type: "string",
      initialValue: "EDITOR'S PICK",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "ctaLabel",
      title: "CTA Label",
      type: "string",
      initialValue: "Read reviews",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "featuredMovie",
      title: "Featured Movie Override",
      description:
        "Optional override. When empty, the movie marked Editor's Pick is shown.",
      type: "reference",
      to: [{ type: "movie" }],
    }),
  ],
  preview: {
    select: {
      title: "eyebrow",
      movieTitle: "featuredMovie.title",
    },
    prepare({ title, movieTitle }) {
      return {
        title: title || "Hero Block",
        subtitle: movieTitle ? `Movie: ${movieTitle}` : "Auto: Editor's Pick",
      };
    },
  },
});
