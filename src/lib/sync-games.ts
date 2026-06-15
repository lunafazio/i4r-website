import { createClient } from "@sanity/client"
import { google } from "googleapis"

// Source: "Replication Games" spreadsheet. Two tabs feed the website:
//   - "Upcoming Games": has an "Is it Published?" gate; only "Published" rows sync.
//   - "old games": historical events, all treated as past.
// The two tabs have different column orders, so we map by (normalized) header
// name rather than fixed positions.
const UPCOMING_TAB = "Upcoming Games"
const PAST_TAB = "old games"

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

/** Lowercase, drop "(...)" annotations, collapse whitespace. */
function normHeader(h: string): string {
  return h
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
}

/** Expand a 2- or 4-digit year string to a 4-digit year ("25" → "2025"). */
function fullYear(y: string): string {
  return y.length === 2 ? `20${y}` : y
}

/**
 * Normalize the sheet's date strings to ISO `yyyy-mm-dd` (what the website's
 * `new Date()` / `formatDate()` expect). Handles, with optional "(...)" annotations:
 *   - "dd/mm/yyyy" or "dd/mm/yy", e.g. "04/06/2026 (June)", "17/11/25"
 *   - "d/Mon/yyyy" or "d/Mon/yy", e.g. "9/Oct/2025", "12/Dec/25"
 *   - "Month yyyy" (no day) → first of month, e.g. "February 2026"
 * Returns null for unparseable values (e.g. "TBD", "").
 */
export function normalizeDate(raw: string): string | null {
  const s = raw.replace(/\([^)]*\)/g, "").trim()
  if (!s) return null

  const numeric = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(s) // dd/mm/yy(yy)
  if (numeric) {
    const [, d, m, y] = numeric
    return `${fullYear(y)}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`
  }

  const named = /^(\d{1,2})\/([A-Za-z]{3,})\/(\d{2}|\d{4})$/.exec(s) // d/Mon/yy(yy)
  if (named) {
    const month = MONTHS[named[2].slice(0, 3).toLowerCase()]
    if (month) return `${fullYear(named[3])}-${String(month).padStart(2, "0")}-${named[1].padStart(2, "0")}`
  }

  const monthYear = /^([A-Za-z]{3,})\s+(\d{4})$/.exec(s) // "February 2026" → first of month
  if (monthYear) {
    const month = MONTHS[monthYear[1].slice(0, 3).toLowerCase()]
    if (month) return `${monthYear[2]}-${String(month).padStart(2, "0")}-01`
  }

  return null
}

// ── Types ────────────────────────────────────────────────────────────────────

interface SanityGameDoc {
  _id: string
  _type: "gameEvent"
  title: string
  date: string
  location?: string
  organizers?: string
  deadline?: string
  registrationUrl?: string
  status: "upcoming" | "past"
}

// ── Sanity Client ────────────────────────────────────────────────────────────

function getWriteClient() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
  const token = process.env.SANITY_API_TOKEN

  if (!projectId) throw new Error("NEXT_PUBLIC_SANITY_PROJECT_ID not set")
  if (!token) throw new Error("SANITY_API_TOKEN not set")

  return createClient({ projectId, dataset, token, apiVersion: "2024-01-01", useCdn: false })
}

export async function upsertGameEvents(docs: SanityGameDoc[]): Promise<number> {
  if (docs.length === 0) return 0

  const client = getWriteClient()
  let written = 0

  for (let i = 0; i < docs.length; i += 50) {
    const batch = docs.slice(i, i + 50)
    const tx = client.transaction()
    for (const doc of batch) {
      tx.createOrReplace(doc)
    }
    await tx.commit()
    written += batch.length
  }

  return written
}

// ── Google Sheets ────────────────────────────────────────────────────────────

function getGoogleAuth() {
  const credsJson = process.env.GOOGLE_SHEETS_CREDENTIALS
  if (!credsJson) throw new Error("GOOGLE_SHEETS_CREDENTIALS not set")

  const creds = JSON.parse(credsJson) as { client_email: string; private_key: string }
  return new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  })
}

async function fetchTab(tab: string): Promise<Record<string, string>[]> {
  const sheetId = process.env.GAMES_SHEETS_ID
  if (!sheetId) throw new Error("GAMES_SHEETS_ID not set")

  const sheets = google.sheets({ version: "v4", auth: getGoogleAuth() })
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${tab}!A:Z`,
  })

  const rows = res.data.values
  if (!rows || rows.length < 2) return []

  const headers = rows[0].map((h: string) => normHeader(h))
  return rows.slice(1).map((row: string[]) => {
    const rec: Record<string, string> = {}
    headers.forEach((h, i) => {
      if (h) rec[h] = (row[i] ?? "").trim()
    })
    return rec
  })
}

// ── Mapping ──────────────────────────────────────────────────────────────────

function rowToDoc(rec: Record<string, string>, status: "upcoming" | "past"): SanityGameDoc | null {
  const title = rec["title"] ?? ""
  if (!title) return null

  const date = normalizeDate(rec["event date"] ?? "")
  if (!date) {
    console.warn(`[sync-games] skipping "${title}" — unparseable date "${rec["event date"] ?? ""}"`)
    return null
  }

  const link = rec["registration link"] ?? ""
  const deadline = normalizeDate(rec["registration end date"] ?? "")

  return {
    _id: safeId("game", slugify(`${title}-${date}`)),
    _type: "gameEvent",
    title,
    date,
    location: rec["location"] || undefined,
    organizers: rec["organizer"] || undefined,
    deadline: deadline ?? undefined,
    registrationUrl: link.startsWith("http") ? link : undefined,
    status,
  }
}

export async function buildGameDocs(): Promise<{ docs: SanityGameDoc[]; skipped: number }> {
  const upcomingRows = await fetchTab(UPCOMING_TAB)
  const pastRows = await fetchTab(PAST_TAB)

  // Only "Published" upcoming rows reach the site; past rows are all included.
  const upcoming = upcomingRows
    .filter((r) => (r["is it published?"] ?? "").toLowerCase() === "published")
    .map((r) => rowToDoc(r, "upcoming"))

  const past = pastRows.map((r) => rowToDoc(r, "past"))

  const candidates = upcoming.length + past.length
  const docs = [...upcoming, ...past].filter((d): d is SanityGameDoc => d !== null)

  return { docs, skipped: candidates - docs.length }
}
