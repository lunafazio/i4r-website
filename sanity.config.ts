import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { visionTool } from "@sanity/vision"
import { schemaTypes } from "./src/sanity/schemas"
import { apiVersion, dataset, projectId } from "./src/sanity/env"
import { analyticsTool } from "./src/sanity/tools/analytics"

// Types whose documents are created/removed only by a sync from a sheet.
// Studio may edit their non-sheet fields (see readOnly in each schema) but must
// not create, duplicate, delete or unpublish them, or it fights the sync.
const SHEET_SYNCED_TYPES = new Set(["gameEvent"])
const BLOCKED_ACTIONS = new Set(["delete", "duplicate", "unpublish"])

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  apiVersion,
  plugins: [structureTool(), visionTool({ defaultApiVersion: apiVersion })],
  tools: (prev) => [...prev, analyticsTool],
  schema: { types: schemaTypes },
  document: {
    actions: (prev, { schemaType }) =>
      SHEET_SYNCED_TYPES.has(schemaType)
        ? prev.filter(({ action }) => !action || !BLOCKED_ACTIONS.has(action))
        : prev,
    newDocumentOptions: (prev) => prev.filter((item) => !SHEET_SYNCED_TYPES.has(item.templateId)),
  },
})
