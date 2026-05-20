import { defineField, defineType } from "sanity"

export const teamMember = defineType({
  name: "teamMember",
  title: "Team Member",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
      options: { list: ["leadership", "board", "scientist"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "jobTitle", title: "Job Title", type: "string" }),
    defineField({ name: "institution", title: "Institution", type: "string" }),
    defineField({ name: "url", title: "Profile URL", type: "url" }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", type: "string", title: "Alt text" })],
    }),
    defineField({ name: "order", title: "Sort Order", type: "number" }),
  ],
  orderings: [{ title: "Order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
})
