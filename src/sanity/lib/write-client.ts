import { createClient } from "@sanity/client"

/**
 * Server-only Sanity client with write access.
 *
 * Uses the same SANITY_API_TOKEN the sync routes rely on, but lives here so
 * routes that only need to write a document don't pull in googleapis.
 * Never import this from a "use client" component.
 */
export function getWriteClient() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
  const token = process.env.SANITY_API_TOKEN

  if (!projectId) throw new Error("NEXT_PUBLIC_SANITY_PROJECT_ID not set")
  if (!token) throw new Error("SANITY_API_TOKEN not set")

  return createClient({ projectId, dataset, token, apiVersion: "2024-01-01", useCdn: false })
}
