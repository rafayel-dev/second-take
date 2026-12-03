import { defineField, defineType } from "sanity";

export const latestReviewsBlockSchema = defineType({
  name: "latestReviewsBlock",
  title: "Latest Reviews Block",
  type: "object",
  fields: [
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      initialValue: "Latest reviews",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "limit",
      title: "Maximum Reviews",
      type: "number",
      initialValue: 4,
      validation: (rule) => rule.required().integer().min(1).max(12),
    }),
  ],
  preview: {
    select: {
      title: "heading",
      limit: "limit",
    },
    prepare({ title, limit }) {
      return {
        title: title || "Latest Reviews",
        subtitle: `Up to ${limit || 4} reviews`,
      };
    },
  },
});
