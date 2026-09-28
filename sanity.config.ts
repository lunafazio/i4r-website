import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { visionTool } from "@sanity/vision"
import { schemaTypes } from "./src/sanity/schemas"
import { apiVersion, dataset, projectId } from "./src/sanity/env"
import { analyticsTool } from "./src/sanity/tools/analytics"

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  apiVersion,
  plugins: [structureTool(), visionTool({ defaultApiVersion: apiVersion })],
  tools: (prev) => [...prev, analyticsTool],
  schema: { types: schemaTypes },
})
