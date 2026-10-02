import { defineField, defineType } from "sanity"

export const replicationReport = defineType({
  name: "replicationReport",
  title: "Replication Report",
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
    defineField({
      name: "journal",
      title: "Journal",
      type: "string",
      options: {
        list: [
          "AEJ: Applied",
          "AEJ: Econ Policy",
          "AEJ: Macro",
          "AER",
          "AER: Insights",
          "AJPS",
          "APSR",
          "EJ",
          "JOP",
          "JPE",
          "Nature Human Behaviour",
          "Political Analysis",
          "Psychological Science",
          "QJE",
          "Restat",
          "Restud",
        ],
      },
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: ["Completed"] },
    }),
    defineField({ name: "reportUrl", title: "Report URL", type: "url" }),
  ],
  orderings: [{ title: "Title A-Z", name: "titleAsc", by: [{ field: "title", direction: "asc" }] }],
})
