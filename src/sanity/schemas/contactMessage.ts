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
      name: "spam",
      title: "Flagged as spam",
      type: "boolean",
      readOnly: true,
      initialValue: false,
      description:
        "The hidden anti-bot field was filled in. Usually a bot — but browser autofill can trip it, so skim these before ignoring them.",
    }),
    defineField({
      name: "emailStatus",
      title: "Email alert",
      type: "string",
      readOnly: true,
      options: {
        list: [
          { title: "Sent", value: "sent" },
          { title: "Failed", value: "failed" },
          { title: "Not configured", value: "not_configured" },
          { title: "Pending", value: "pending" },
        ],
      },
      description:
        "Whether the notification email went out. 'Not configured' means the site's email settings are missing.",
    }),
    defineField({
      name: "emailError",
      title: "Email error detail",
      type: "text",
      rows: 3,
      readOnly: true,
      description: "Why the alert failed, if it did.",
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
    {
      title: "Unhandled first",
      name: "unhandledFirst",
      by: [
        { field: "handled", direction: "asc" },
        { field: "submittedAt", direction: "desc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "subject",
      name: "name",
      date: "submittedAt",
      handled: "handled",
      spam: "spam",
      emailStatus: "emailStatus",
    },
    prepare({ title, name, date, handled, spam, emailStatus }) {
      const when = date ? new Date(date).toLocaleDateString() : "no date"
      const flags = [
        handled ? "✓" : "",
        spam ? "⚠ spam?" : "",
        emailStatus && emailStatus !== "sent" ? "✉ no alert" : "",
      ]
        .filter(Boolean)
        .join(" ")
      return {
        title: `${flags ? `${flags} ` : ""}${title || "(no subject)"}`,
        subtitle: `${name || "Unknown"} — ${when}`,
      }
    },
  },
})
