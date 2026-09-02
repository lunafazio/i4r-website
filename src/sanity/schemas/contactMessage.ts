import { defineField, defineType } from "sanity"

export const contactMessage = defineType({
  name: "contactMessage",
  title: "Contact Message",
  type: "document",
  // Messages are written by the /api/contact route, not typed in Studio.
  fields: [
    defineField({ name: "name", title: "Name", type: "string", readOnly: true }),
    defineField({ name: "email", title: "Email", type: "string", readOnly: true }),
    defineField({ name: "subject", title: "Subject", type: "string", readOnly: true }),
    defineField({ name: "message", title: "Message", type: "text", rows: 8, readOnly: true }),
    defineField({ name: "submittedAt", title: "Submitted at", type: "datetime", readOnly: true }),
    defineField({
      name: "handled",
      title: "Handled",
      type: "boolean",
      initialValue: false,
      description: "Tick this once someone has replied.",
    }),
    defineField({
      name: "notes",
      title: "Internal notes",
      type: "text",
      rows: 3,
      description: "Not visible to the sender.",
    }),
  ],
  orderings: [
    {
      title: "Newest first",
      name: "submittedAtDesc",
      by: [{ field: "submittedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "subject", name: "name", date: "submittedAt", handled: "handled" },
    prepare({ title, name, date, handled }) {
      const when = date ? new Date(date).toLocaleDateString() : "no date"
      return {
        title: `${handled ? "✓ " : ""}${title || "(no subject)"}`,
        subtitle: `${name || "Unknown"} — ${when}`,
      }
    },
  },
})
