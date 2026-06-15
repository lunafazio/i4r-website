import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import { buildGameDocs, upsertGameEvents } from "@/lib/sync-games"

export async function GET(req: NextRequest) {
  try {
    const secret = req.headers.get("authorization")
    if (secret !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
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
