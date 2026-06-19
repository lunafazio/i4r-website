import { createClient } from "@sanity/client"
import { google } from "googleapis"

// Source: "Replication Games" spreadsheet. Two tabs feed the website:
//   - "Upcoming Games": has an "Is it Published?" gate; only "Published" rows sync.
//   - "old games": historical events, all treated as past.
// The two tabs have different column orders, so we map by (normalized) header
// name rather than fixed positions.
//
// The sheet is the source of truth for the fields below. `description` is NOT in
// the sheet — it is authored in Sanity Studio, so the sync preserves it (merge,
// never replace). Events that exist only in Studio (not in the sheet) are left
// untouched.
const UPCOMING_TAB = "Upcoming Games"
const PAST_TAB = "old games"

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/**
 * Stable Sanity doc id for a sheet event, keyed on title + YEAR (not the full
 * date) so correcting a day/month re-uses the same doc — preserving its
 * Studio-authored description. (Verified: no title+year collisions in the sheet.)
 * Sanity ids allow only [a-zA-Z0-9_.-], max 128 chars.
 */
export function gameId(title: string, date: string): string {
  const slug = slugify(`${title}-${date.slice(0, 4)}`)
  const clean = slug.replace(/[^a-zA-Z0-9_.-]/g, "").replace(/^[-.]|[-.]$/g, "")
  const maxSlugLen = 128 - "game".length - 1
  const truncated = clean.slice(0, maxSlugLen).replace(/[-.]$/, "")
  return `game-${truncated}`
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

  const numeric = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(s)
  if (numeric) {
    const [, d, m, y] = numeric
    return `${fullYear(y)}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`
  }

  const named = /^(\d{1,2})\/([A-Za-z]{3,})\/(\d{2}|\d{4})$/.exec(s)
  if (named) {
    const month = MONTHS[named[2].slice(0, 3).toLowerCase()]
    if (month) return `${fullYear(named[3])}-${String(month).padStart(2, "0")}-${named[1].padStart(2, "0")}`
  }

  const monthYear = /^([A-Za-z]{3,})\s+(\d{4})$/.exec(s)
  if (monthYear) {
    const month = MONTHS[monthYear[1].slice(0, 3).toLowerCase()]
    if (month) return `${monthYear[2]}-${String(month).padStart(2, "0")}-01`
  }

  return null
}

// ── Types ────────────────────────────────────────────────────────────────────

/** The sheet-owned fields of a gameEvent. `description` is intentionally absent. */
export interface GameSheetDoc {
  _id: string
  title: string
  date: string
  location?: string
  organizers?: string
  deadline?: string
  registrationUrl?: string
  status: "upcoming" | "past"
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

/**
 * Merge-upsert sheet events into Sanity. For each event:
 *   - create the doc if it doesn't exist (with sheet fields only)
 *   - set the sheet-owned fields, and unset any optional ones the sheet cleared
 *   - never write `description` → Studio-authored copy is preserved
 */
export async function upsertGameEvents(docs: GameSheetDoc[]): Promise<number> {
  if (docs.length === 0) return 0

  const client = getWriteClient()
  const optional = ["location", "organizers", "deadline", "registrationUrl"] as const
  let written = 0

  for (let i = 0; i < docs.length; i += 50) {
    const batch = docs.slice(i, i + 50)
    const tx = client.transaction()
    for (const doc of batch) {
      tx.createIfNotExists({ _id: doc._id, _type: "gameEvent", title: doc.title, date: doc.date, status: doc.status })

      const set: Record<string, string> = { title: doc.title, date: doc.date, status: doc.status }
      const unset: string[] = []
      for (const f of optional) {
        const v = doc[f]
        if (v) set[f] = v
        else unset.push(f)
      }
      tx.patch(doc._id, (p) => p.set(set).unset(unset))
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

function rowToDoc(rec: Record<string, string>, status: "upcoming" | "past"): GameSheetDoc | null {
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
    _id: gameId(title, date),
    title,
    date,
    location: rec["location"] || undefined,
    organizers: rec["organizer"] || undefined,
    deadline: deadline ?? undefined,
    registrationUrl: link.startsWith("http") ? link : undefined,
    status,
  }
}

export async function buildGameDocs(): Promise<{ docs: GameSheetDoc[]; skipped: number }> {
  const upcomingRows = await fetchTab(UPCOMING_TAB)
  const pastRows = await fetchTab(PAST_TAB)

  // Only "Published" upcoming rows reach the site; past rows are all included.
  const upcoming = upcomingRows
    .filter((r) => (r["is it published?"] ?? "").toLowerCase() === "published")
    .map((r) => rowToDoc(r, "upcoming"))

  const past = pastRows.map((r) => rowToDoc(r, "past"))

  const candidates = upcoming.length + past.length
  const seen = new Set<string>()
  const docs: GameSheetDoc[] = []
  for (const d of [...upcoming, ...past]) {
    if (!d || seen.has(d._id)) continue // de-dupe identical title+year across tabs
    seen.add(d._id)
    docs.push(d)
  }

  return { docs, skipped: candidates - docs.length }
}

/**
 * Full sync: merge-upsert every current sheet event, then delete any sheet-driven
 * (`game-*`) doc no longer present — so unpublishing or removing a sheet row also
 * removes it from the site. Studio-only docs (non-`game-*`) are never touched.
 * Skips the delete pass if the sheet yielded zero events (guards against wiping
 * everything on a transient empty read).
 */
export async function syncGameEvents(): Promise<{ written: number; deleted: number; skipped: number }> {
  const { docs, skipped } = await buildGameDocs()
  const written = await upsertGameEvents(docs)

  let deleted = 0
  if (docs.length > 0) {
    const client = getWriteClient()
    const keep = new Set(docs.map((d) => d._id))
    const liveIds: string[] = await client.fetch('*[_type=="gameEvent" && _id match "game-*"]._id')
    const orphans = liveIds.filter((id) => !keep.has(id))
    if (orphans.length > 0) {
      const tx = client.transaction()
      for (const id of orphans) tx.delete(id)
      await tx.commit()
      deleted = orphans.length
    }
  }

  return { written, deleted, skipped }
}
