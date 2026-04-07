import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import {
  fetchAllSheetRows,
  insertNewReports,
  mapSheetRowToSanityDoc,
  type SheetRow,
} from "@/lib/sync-reports"

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get("x-sync-secret")
    if (secret !== process.env.SYNC_API_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 })
    }

    const mode = req.nextUrl.searchParams.get("mode")
    let rows: SheetRow[]

    if (mode === "full") {
      rows = await fetchAllSheetRows()
    } else {
      const body = (await req.json()) as { rows?: SheetRow[] }
      if (!body.rows || !Array.isArray(body.rows)) {
        return NextResponse.json({ message: "Missing rows array in body" }, { status: 400 })
      }
      rows = body.rows
    }

    const docs = rows.map(mapSheetRowToSanityDoc)
    const count = await insertNewReports(docs)

    revalidateTag("replicationReport", "default")

    return NextResponse.json({ success: true, processed: count, mode: mode ?? "webhook" })
  } catch (err) {
    console.error("[sync-reports]", err)
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ message }, { status: 500 })
  }
}
