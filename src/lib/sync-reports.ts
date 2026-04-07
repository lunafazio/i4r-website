import { createClient } from "@sanity/client"
import { google } from "googleapis"

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Sanity doc IDs: only [a-zA-Z0-9_.-], max 128 chars */
function safeId(prefix: string, slug: string): string {
  const clean = slug.replace(/[^a-zA-Z0-9_.-]/g, "").replace(/^[-.]|[-.]$/g, "")
  const maxSlugLen = 128 - prefix.length - 1
  const truncated = clean.slice(0, maxSlugLen).replace(/[-.]$/, "")
  return `${prefix}-${truncated}`
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface SheetRow {
  series: string
  title: string
  replicationStatus: string
  link: string
}

interface SanityReportDoc {
  _id: string
  _type: "replicationReport"
  title: string
  slug: { _type: "slug"; current: string }
  journal: string | null
  status: string | null
  reportUrl: string | null
}

// ── Constants ────────────────────────────────────────────────────────────────

const VALID_JOURNALS = [
  "AEJ: Applied",
  "AEJ: Econ Policy",
  "AEJ: Macro",
  "AER",
  "AER: Insights",
  "AJPS",
  "APSR",
  "EJ",
  "JOP",
  "JPE",
  "Nature Human Behaviour",
  "Psychological Science",
  "QJE",
  "Restat",
  "Restud",
]

// ── Mapping ──────────────────────────────────────────────────────────────────

export function mapSheetRowToSanityDoc(row: SheetRow): SanityReportDoc {
  const slug = slugify(row.title)
  const journal = VALID_JOURNALS.includes(row.series) ? row.series : null
  if (!journal) console.warn(`[sync] Unknown journal "${row.series}" for "${row.title}"`)

  const reportUrl = row.link?.startsWith("http") ? row.link : null
  const status = row.replicationStatus
    ? row.replicationStatus.charAt(0).toUpperCase() + row.replicationStatus.slice(1).toLowerCase()
    : null

  return {
    _id: safeId("report", slug),
    _type: "replicationReport",
    title: row.title,
    slug: { _type: "slug", current: slug },
    journal,
    status,
    reportUrl,
  }
}

// ── Sanity Client ────────────────────────────────────────────────────────────

export function getWriteClient() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
  const token = process.env.SANITY_API_TOKEN

  if (!projectId) throw new Error("NEXT_PUBLIC_SANITY_PROJECT_ID not set")
  if (!token) throw new Error("SANITY_API_TOKEN not set")

  return createClient({ projectId, dataset, token, apiVersion: "2024-01-01", useCdn: false })
}

// ── Insert Reports ───────────────────────────────────────────────────────────

export async function insertNewReports(docs: SanityReportDoc[]): Promise<number> {
  if (docs.length === 0) return 0

  const client = getWriteClient()
  let inserted = 0

  // Batch in chunks of 50
  for (let i = 0; i < docs.length; i += 50) {
    const batch = docs.slice(i, i + 50)
    const tx = client.transaction()
    for (const doc of batch) {
      tx.createIfNotExists(doc)
    }
    await tx.commit()
    inserted += batch.length
  }

  return inserted
}

// ── Google Sheets ────────────────────────────────────────────────────────────

export async function fetchAllSheetRows(): Promise<SheetRow[]> {
  const sheetId = process.env.GOOGLE_SHEETS_ID
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n")

  if (!sheetId) throw new Error("GOOGLE_SHEETS_ID not set")
  if (!email || !key) throw new Error("Google service account credentials not set")

  const auth = new google.auth.JWT({
    email,
    key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  })

  const sheets = google.sheets({ version: "v4", auth })
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: "report!A:D",
  })

  const rows = res.data.values
  if (!rows || rows.length < 2) return []

  // First row is headers, rest is data
  const headers = rows[0].map((h: string) => h.trim().toLowerCase())
  const seriesIdx = headers.indexOf("series")
  const titleIdx = headers.indexOf("title")
  const statusIdx = headers.indexOf("replicationstatus")
  const linkIdx = headers.indexOf("link")

  return rows.slice(1).map((row: string[]) => ({
    series: row[seriesIdx] ?? "",
    title: row[titleIdx] ?? "",
    replicationStatus: row[statusIdx] ?? "",
    link: row[linkIdx] ?? "",
  })).filter((r: SheetRow) => r.title.trim() !== "")
}
