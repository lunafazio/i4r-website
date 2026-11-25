import { defineField, defineType } from "sanity"

// Game events are owned by the "Replication Games" Google Sheet and written by
// /api/sync-games (src/lib/sync-games.ts). Every sheet-owned field is read-only
// here: edits made in Studio would be overwritten on the next sync anyway.
// Only `description` (not in the sheet) is authored in Studio.
// Creating, duplicating, deleting and unpublishing game events is disabled in
// sanity.config.ts. To add, change or remove a game, edit the sheet.
const SHEET_OWNED = "Managed in the Replication Games sheet — edit it there."

export const gameEvent = defineType({
  name: "gameEvent",
  title: "Game Event",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", readOnly: true, description: SHEET_OWNED, validation: (r) => r.required() }),
    defineField({ name: "date", title: "Date", type: "string", readOnly: true, validation: (r) => r.required() }),
    defineField({ name: "location", title: "Location", type: "string", readOnly: true }),
    defineField({ name: "organizers", title: "Organizers", type: "string", readOnly: true }),
    defineField({ name: "deadline", title: "Registration Deadline", type: "string", readOnly: true }),
    defineField({ name: "registrationUrl", title: "Registration URL", type: "url", readOnly: true }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      readOnly: true,
      options: { list: ["upcoming", "past"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "description", title: "Description", type: "text", rows: 4 }),
  ],
})
