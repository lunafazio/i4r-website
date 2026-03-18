import { defineField, defineType } from "sanity"

export const fellow = defineType({
  name: "fellow",
  title: "Fellow",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "institution", title: "Institution", type: "string" }),
    defineField({ name: "url", title: "Profile URL", type: "url" }),
  ],
  orderings: [{ title: "Name A-Z", name: "nameAsc", by: [{ field: "name", direction: "asc" }] }],
})
