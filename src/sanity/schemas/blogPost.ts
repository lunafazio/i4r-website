import { defineField, defineType } from "sanity"

export const blogPost = defineType({
  name: "blogPost",
  title: "Blog Post",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "date", title: "Date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "author", title: "Author", type: "string" }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          "Discussion Papers",
          "Funding",
          "I4R Publication",
          "News",
          "Publishing",
          "Replication Games",
          "Research",
        ],
      },
    }),
    defineField({ name: "excerpt", title: "Excerpt", type: "text", rows: 3 }),
    defineField({
      name: "featuredImage",
      title: "Featured Image",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", type: "string", title: "Alt text" })],
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [
        { type: "block" },
        {
          type: "image",
          options: { hotspot: true },
          fields: [defineField({ name: "alt", type: "string", title: "Alt text" })],
        },
        {
          type: "object",
          name: "youtube",
          title: "YouTube Video",
          fields: [
            defineField({
              name: "url",
              type: "url",
              title: "YouTube URL",
              validation: (r) => r.required(),
            }),
          ],
          preview: {
            select: { url: "url" },
            prepare: ({ url }) => ({ title: "YouTube Video", subtitle: url }),
          },
        },
      ],
    }),
  ],
  orderings: [{ title: "Date, New", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
})
