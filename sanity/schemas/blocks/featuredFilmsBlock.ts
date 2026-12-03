import { defineArrayMember, defineField, defineType } from "sanity";

export const featuredFilmsBlockSchema = defineType({
  name: "featuredFilmsBlock",
  title: "Featured Films Block",
  type: "object",
  fields: [
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "subheading",
      title: "Subheading",
      type: "string",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "films",
      title: "Selected Films",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "movie" }],
        }),
      ],
      validation: (rule) => rule.min(1).max(12),
    }),
  ],
  preview: {
    select: {
      title: "heading",
    },
    prepare({ title }) {
      return {
        title: title || "Featured Films",
        subtitle: "Curated film showcase",
      };
    },
  },
});
