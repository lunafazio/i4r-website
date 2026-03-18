import { defineField, defineType } from "sanity"

export const gameEvent = defineType({
  name: "gameEvent",
  title: "Game Event",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "date", title: "Date", type: "string", validation: (r) => r.required() }),
    defineField({ name: "location", title: "Location", type: "string" }),
    defineField({ name: "organizers", title: "Organizers", type: "string" }),
    defineField({ name: "deadline", title: "Registration Deadline", type: "string" }),
    defineField({ name: "registrationUrl", title: "Registration URL", type: "url" }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: ["upcoming", "past"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "description", title: "Description", type: "text", rows: 4 }),
  ],
})
