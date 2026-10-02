import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import { fetchAllSheetRows, syncReports, type SheetRow } from "@/lib/sync-reports"

/**
 * Keeps the reports page in step with the Google Sheet.
 *
 * GET   — the Vercel cron in vercel.json. Reads the whole sheet server-side and
 *         syncs it. Authenticated by CRON_SECRET, which Vercel sends itself, so
 *         this path needs nothing installed on the sheet and no Apps Script.
 *
 * POST  — the Apps Script on the sheet, for publishing immediately instead of
 *         waiting for the cron. Authenticated by SYNC_API_SECRET.
 *           ?mode=full   ignore the body, read the whole sheet server-side
 *           body         { rows: SheetRow[], complete?: boolean }
 *
 * `complete` matters: only a payload that is the entire sheet can tell us which
 * documents no longer have a row. A partial publish must not guess.
 *
 * The response is deliberately detailed. The previous version returned a bare
 * count, so a sync that quietly dropped rows looked exactly like one that worked.
 */

async function runFullSync() {
  const rows = await fetchAllSheetRows()
  const result = await syncReports(rows, { complete: true })
  revalidateTag("replicationReport", "default")
  return { received: rows.length, ...result }
}

export async function GET(req: NextRequest) {
  try {
    if (!process.env.CRON_SECRET) {
      return NextResponse.json({ message: "CRON_SECRET is not set on the server" }, { status: 500 })
    }
    if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const result = await runFullSync()
    // Surfaced in the Vercel cron log, which is the only place anyone will see
    // it, so the interesting parts go in the message rather than a status code.
    console.log(
      `[sync-reports] cron: wrote ${result.written}/${result.received}` +
        (result.skipped.length ? `, skipped ${result.skipped.length}` : "") +
        (result.unknownJournals.length ? `, unknown journals: ${result.unknownJournals.join(", ")}` : "") +
        (result.orphans?.length ? `, ${result.orphans.length} orphaned documents` : "")
    )
    return NextResponse.json({ success: true, mode: "cron", ...result })
  } catch (err) {
    console.error("[sync-reports] cron failed", err)
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.SYNC_API_SECRET) {
      // A misconfigured server, not a bad caller. Returning 401 here sends
      // people hunting for a wrong secret that was never set in the first place.
      return NextResponse.json(
        { message: "SYNC_API_SECRET is not set on the server" },
        { status: 500 }
      )
    }
    if (req.headers.get("x-sync-secret") !== process.env.SYNC_API_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 })
    }

    if (req.nextUrl.searchParams.get("mode") === "full") {
      return NextResponse.json({ success: true, mode: "full", ...(await runFullSync()) })
    }

    const body = (await req.json()) as { rows?: SheetRow[]; complete?: boolean }
    if (!body.rows || !Array.isArray(body.rows)) {
      return NextResponse.json({ message: "Missing rows array in body" }, { status: 400 })
    }

    const result = await syncReports(body.rows, { complete: body.complete === true })
    revalidateTag("replicationReport", "default")

    return NextResponse.json({
      success: true,
      mode: "webhook",
      received: body.rows.length,
      ...result,
    })
  } catch (err) {
    console.error("[sync-reports]", err)
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ message }, { status: 500 })
  }
}
