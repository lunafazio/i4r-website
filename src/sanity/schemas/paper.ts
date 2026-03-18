import { defineField, defineType } from "sanity"

export const paper = defineType({
  name: "paper",
  title: "Discussion Paper",
  type: "document",
  fields: [
    defineField({ name: "number", title: "Paper Number", type: "number", validation: (r) => r.required() }),
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "authors", title: "Authors", type: "string", validation: (r) => r.required() }),
    defineField({ name: "repecUrl", title: "RePEc URL", type: "url" }),
  ],
  orderings: [{ title: "Number, Desc", name: "numberDesc", by: [{ field: "number", direction: "desc" }] }],
})
