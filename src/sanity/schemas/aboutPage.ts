import { defineField, defineType } from "sanity"

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About Page",
  type: "document",
  fields: [
    defineField({ name: "mainHeading", title: "Main Heading", type: "string" }),
    defineField({ name: "introParagraph", title: "Intro Paragraph", type: "text", rows: 5 }),
    defineField({ name: "secondaryParagraph", title: "Secondary Paragraph", type: "text", rows: 5 }),
  ],
})
