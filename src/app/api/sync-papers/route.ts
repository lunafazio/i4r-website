import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import { syncPapers } from "@/lib/sync-papers"

/**
 * Keeps /papers in step with the I4R Discussion Paper series on RePEc.
 *
 * GET   — the Vercel cron in vercel.json. Authenticated by CRON_SECRET, which
 *         Vercel sends itself.
 * POST  — run it on demand (e.g. right after a new paper goes up on RePEc).
 *         Authenticated by SYNC_API_SECRET in the x-sync-secret header, the
 *         same as the other sync routes.
 */

async function run() {
  const result = await syncPapers()
  if (result.created.length || result.updated.length) revalidateTag("paper", "default")
  console.log(
    `[sync-papers] ${result.found} on RePEc (${result.pages} pages): ` +
      `${result.created.length} created, ${result.updated.length} updated, ${result.unchanged} unchanged` +
      (result.orphans.length ? `, ${result.orphans.length} in Sanity but not on RePEc` : "")
  )
  return result
}

export async function GET(req: NextRequest) {
  try {
    if (!process.env.CRON_SECRET) {
      return NextResponse.json({ message: "CRON_SECRET is not set on the server" }, { status: 500 })
    }
    if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.json({ success: true, mode: "cron", ...(await run()) })
  } catch (err) {
    console.error("[sync-papers] cron failed", err)
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.SYNC_API_SECRET) {
      return NextResponse.json({ message: "SYNC_API_SECRET is not set on the server" }, { status: 500 })
    }
    if (req.headers.get("x-sync-secret") !== process.env.SYNC_API_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 })
    }
    return NextResponse.json({ success: true, mode: "manual", ...(await run()) })
  } catch (err) {
    console.error("[sync-papers]", err)
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ message }, { status: 500 })
  }
}
