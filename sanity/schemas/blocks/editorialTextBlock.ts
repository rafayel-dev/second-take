import { defineArrayMember, defineField, defineType } from "sanity";

export const editorialTextBlockSchema = defineType({
  name: "editorialTextBlock",
  title: "Editorial Text Block",
  type: "object",
  fields: [
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "body",
      title: "Editorial Copy",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      title: "heading",
    },
    prepare({ title }) {
      return {
        title: title || "Editorial Text",
        subtitle: "Editorial text block",
      };
    },
  },
});
