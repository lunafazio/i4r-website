import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import { buildGameDocs, upsertGameEvents } from "@/lib/sync-games"

// Triggered by the Google Apps Script on the Replication Games sheet (same
// x-sync-secret pattern as /api/sync-reports). Reads both tabs, merge-upserts
// the sheet-owned fields into Sanity (descriptions are preserved), revalidates.
export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get("x-sync-secret")
    if (secret !== process.env.SYNC_API_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 })
    }

    const { docs, skipped } = await buildGameDocs()
    const written = await upsertGameEvents(docs)

    revalidateTag("gameEvent", "default")

    return NextResponse.json({ success: true, written, skipped })
  } catch (err) {
    console.error("[sync-games]", err)
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ message }, { status: 500 })
  }
}
