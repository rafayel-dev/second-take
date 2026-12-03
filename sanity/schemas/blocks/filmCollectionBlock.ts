import { defineField, defineType } from "sanity";

export const filmCollectionBlockSchema = defineType({
  name: "filmCollectionBlock",
  title: "Film Collection Block",
  type: "object",
  fields: [
    defineField({
      name: "heading",
      title: "Section Heading",
      type: "string",
      initialValue: "Discover films",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      description: "Optional subtitle (used by the auto-looping reel layout).",
      type: "string",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "layout",
      title: "Presentation Layout",
      type: "string",
      options: {
        list: [
          { title: "Film Card Grid", value: "grid" },
          { title: "Editorial List", value: "list" },
          { title: "Auto-Looping Reel", value: "reel" },
        ],
        layout: "radio",
      },
      initialValue: "grid",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "itemsPerPage",
      title: "Items Per Page",
      type: "number",
      initialValue: 6,
      validation: (rule) => rule.required().integer().min(1).max(24),
    }),
    defineField({
      name: "showFilters",
      title: "Show Genre / Year / Sort Controls",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "showPagination",
      title: "Show Pagination",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "heading",
      layout: "layout",
    },
    prepare({ title, layout }) {
      return {
        title: title || "Film Collection",
        subtitle: `Layout: ${layout || "grid"}`,
      };
    },
  },
});
