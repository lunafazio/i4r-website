import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import { syncFellowsFromSurveyMonkey } from "@/lib/sync-fellows"

export async function GET(req: NextRequest) {
  try {
    const secret = req.headers.get("authorization")
    if (secret !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { synced, skipped } = await syncFellowsFromSurveyMonkey()

    revalidateTag("fellow", "default")

    return NextResponse.json({ success: true, synced, skipped })
  } catch (err) {
    console.error("[sync-fellows]", err)
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ message }, { status: 500 })
  }
}
