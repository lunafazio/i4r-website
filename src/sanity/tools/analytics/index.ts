import { ChartUpwardIcon } from "@sanity/icons"
import type { Tool } from "sanity"
import { AnalyticsTool } from "./AnalyticsTool"

/** Adds an "Analytics" tab to Studio (at /studio/analytics). */
export const analyticsTool: Tool = {
  name: "analytics",
  title: "Analytics",
  icon: ChartUpwardIcon,
  component: AnalyticsTool,
}
