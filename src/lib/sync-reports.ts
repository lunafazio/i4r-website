import { createClient } from "@sanity/client"

// ── Why this file looks the way it does ──────────────────────────────────────
//
// A report's identity used to be its title: the Sanity document id was derived
// from the title, so renaming a row in the sheet produced a *new* document and
// left the old one behind. Two of those strays are still live. Reports entered
// by hand in Studio got random ids instead, which the title-derived lookup could
// never match, so a sync would have duplicated all ~50 of them.
//
// Identity now lives in the sheet's `reportId` column. It is assigned once and
// never changes, so a title can be corrected freely and the same document is
// updated in place. The Apps Script fills that column in, including for rows
// that already have a document, so nothing has to be migrated.

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Sanity doc IDs: only [a-zA-Z0-9_.-], max 128 chars. */
function safeId(prefix: string, slug: string): string {
  const clean = slug.replace(/[^a-zA-Z0-9_.-]/g, "").replace(/^[-.]|[-.]$/g, "")
  const maxSlugLen = 128 - prefix.length - 1
  const truncated = clean.slice(0, maxSlugLen).replace(/[-.]$/, "")
  return `${prefix}-${truncated}`
}

const ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/

function isUsableId(id: string): boolean {
  return ID_PATTERN.test(id) && !id.startsWith("drafts.")
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface SheetRow {
  /** Stable identity from the sheet's reportId column. Assigned once, never edited. */
  reportId?: string
  /** 1-based row number in the sheet, for error messages. Optional. */
  sheetRow?: number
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

export interface SyncProblem {
  sheetRow?: number
  title: string
  reason: string
}

export interface SyncResult {
  written: number
  skipped: SyncProblem[]
  /** Journals present in the sheet but missing from VALID_JOURNALS below and from
   *  the schema's option list. Written anyway so the site is not silently wrong,
   *  but reported so someone adds them properly. */
  unknownJournals: string[]
  /** Rows that reached us without a reportId, so identity fell back to the title.
   *  Non-empty means the Apps Script is out of date. */
  rowsMissingId: number
  /** Documents in Sanity that no row claims. Only computed for a complete sync.
   *  Never deleted — reported so a human decides. */
  orphans?: { _id: string; title: string }[]
}

// ── Constants ────────────────────────────────────────────────────────────────

/** Keep in step with the `journal` option list in
 *  src/sanity/schemas/replicationReport.ts. */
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
  "Political Analysis",
  "Psychological Science",
  "QJE",
  "Restat",
  "Restud",
]

const BATCH_SIZE = 50

/** The "report_website" sheet, report tab. */
const REPORT_SHEET_ID = "1B8K0_a0Bbg35fmwnTnHAl75bdcdcLnbe4RSeW4adBXs"

// ── Mapping ──────────────────────────────────────────────────────────────────

type Mapped =
  | { ok: true; doc: SanityReportDoc; unknownJournal?: string; usedFallbackId: boolean }
  | { ok: false; problem: SyncProblem }

export function mapSheetRowToSanityDoc(row: SheetRow): Mapped {
  const title = (row.title ?? "").trim()
  if (!title) {
    return { ok: false, problem: { sheetRow: row.sheetRow, title: "", reason: "no title" } }
  }

  const slug = slugify(title)
  if (!slug) {
    return {
      ok: false,
      problem: { sheetRow: row.sheetRow, title, reason: "title contains no letters or digits" },
    }
  }

  // Identity. The sheet's reportId wins. The title-derived fallback exists only
  // so an out-of-date Apps Script keeps working during rollout -- it is the old,
  // rename-unsafe behaviour and is counted in `rowsMissingId`.
  const supplied = (row.reportId ?? "").trim()
  let usedFallbackId = false
  let _id: string
  if (supplied) {
    if (!isUsableId(supplied)) {
      return {
        ok: false,
        problem: { sheetRow: row.sheetRow, title, reason: `reportId "${supplied}" is not a valid id` },
      }
    }
    _id = supplied
  } else {
    _id = safeId("report", slug)
    usedFallbackId = true
  }

  const series = (row.series ?? "").trim()
  // An off-list journal is written through rather than blanked. Blanking it is
  // what made "Political Analysis" vanish from the badge and the filter with
  // nothing but a console warning to show for it. Studio will flag the value as
  // off-list, which is the nudge to add it to the schema.
  const journal = series || null
  const unknownJournal = series && !VALID_JOURNALS.includes(series) ? series : undefined

  const link = (row.link ?? "").trim()
  const reportUrl = /^https?:\/\//.test(link) ? link : null

  // `status` is deliberately constant. The sheet's `replicationStatus` column
  // holds the meta-paper or project a report belongs to ("2nd Meta Paper: Method
  // and Field", "GiveWell project", ...), not a completion state. Feeding it into
  // `status` printed those labels under every title on /reports.
  const status = "Completed"

  return {
    ok: true,
    unknownJournal,
    usedFallbackId,
    doc: {
      _id,
      _type: "replicationReport",
      title,
      slug: { _type: "slug", current: slug },
      journal,
      status,
      reportUrl,
    },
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

// ── Sync ─────────────────────────────────────────────────────────────────────

/**
 * Writes every valid row to Sanity and reports everything it could not do.
 *
 * `createOrReplace` keyed on the row's reportId -- or, when the row has none,
 * on whichever document already owns that slug. The sheet is the source of
 * truth, so a correction there reaches the site, and an edit made by hand in
 * Studio is overwritten on the next sync. That is the agreed trade-off -- edit
 * the sheet, not Studio.
 *
 * @param complete  true when `rows` is the entire sheet. Only then can a
 *                  document with no matching row be identified as an orphan.
 */
export async function syncReports(rows: SheetRow[], { complete = false } = {}): Promise<SyncResult> {
  const result: SyncResult = { written: 0, skipped: [], unknownJournals: [], rowsMissingId: 0 }
  if (rows.length === 0) return result

  const client = getWriteClient()

  // Read what is already there BEFORE writing anything. This is load-bearing,
  // not an optimisation: a row with no reportId (a sheet without the column, or
  // a row added since the last backfill) falls back to a title-derived id, and
  // createOrReplace would then mint a *second* copy of every report entered by
  // hand in Studio -- those carry random uuids no title can ever produce.
  // Matching on the slug is what prevents that.
  const existing = await client.fetch<{ _id: string; slug: string | null; title: string }[]>(
    `*[_type=="replicationReport"]{_id, "slug": slug.current, title}`
  )
  const existingIds = new Set(existing.map((d) => d._id))
  const idBySlug = new Map(
    existing.filter((d) => d.slug).map((d) => [d.slug as string, d._id] as const)
  )

  const docs: SanityReportDoc[] = []
  const seen = new Map<string, number | undefined>()
  const unknown = new Set<string>()

  for (const row of rows) {
    const mapped = mapSheetRowToSanityDoc(row)
    if (!mapped.ok) {
      result.skipped.push(mapped.problem)
      continue
    }

    if (mapped.usedFallbackId) {
      result.rowsMissingId++
      // The generated id is only correct if it is already this document's id.
      // Otherwise prefer whichever document owns this slug, however it was made.
      if (!existingIds.has(mapped.doc._id)) {
        const owner = idBySlug.get(mapped.doc.slug.current)
        if (owner) mapped.doc._id = owner
        // No owner either: genuinely new, so the generated id stands.
      }
    }

    // Two rows resolving to one id would silently collapse into one document.
    if (seen.has(mapped.doc._id)) {
      result.skipped.push({
        sheetRow: row.sheetRow,
        title: mapped.doc.title,
        reason: `resolves to the same report as row ${seen.get(mapped.doc._id)} (${mapped.doc._id})`,
      })
      continue
    }
    seen.set(mapped.doc._id, row.sheetRow)
    if (mapped.unknownJournal) unknown.add(mapped.unknownJournal)
    docs.push(mapped.doc)
  }

  result.unknownJournals = [...unknown]
  if (docs.length === 0) return result

  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    const batch = docs.slice(i, i + BATCH_SIZE)
    const tx = client.transaction()
    for (const doc of batch) tx.createOrReplace(doc)
    await tx.commit()
    result.written += batch.length
  }

  if (complete) {
    result.orphans = existing
      .filter((d) => !seen.has(d._id))
      .map((d) => ({ _id: d._id, title: d.title }))
  }

  return result
}

// ── Reading the sheet server-side (for mode=full) ────────────────────────────

/**
 * Reads the `report` tab without Google credentials.
 *
 * The sheet is shared as "anyone with the link can view", so its published CSV
 * is enough. This replaces the googleapis + service-account path, which needed
 * GOOGLE_SHEETS_CREDENTIALS to be kept in sync and was one more thing to break.
 */
export async function fetchAllSheetRows(): Promise<SheetRow[]> {
  // Defaulted rather than required: a missing env var would turn the nightly
  // cron into a silent no-op. The id is a public, link-shared sheet, not a
  // secret; set GOOGLE_SHEETS_ID to point somewhere else.
  const sheetId = process.env.GOOGLE_SHEETS_ID || REPORT_SHEET_ID

  const url =
    `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=report`
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) {
    throw new Error(
      `Could not read the sheet (HTTP ${res.status}). It must be shared as "Anyone with the link can view".`
    )
  }

  const rows = parseCSV(await res.text())
  if (rows.length < 2) return []

  const headers = rows[0].map((h) => h.trim().toLowerCase())
  const col = (name: string) => headers.indexOf(name)
  const iId = col("reportid")
  const iSeries = col("series")
  const iTitle = col("title")
  const iStatus = col("replicationstatus")
  const iLink = col("link")

  if (iTitle === -1) throw new Error(`The sheet has no "title" column. Found: ${headers.join(", ")}`)

  return rows
    .slice(1)
    .map((r, i) => ({
      sheetRow: i + 2,
      reportId: iId === -1 ? "" : (r[iId] ?? "").trim(),
      series: iSeries === -1 ? "" : (r[iSeries] ?? "").trim(),
      title: (r[iTitle] ?? "").trim(),
      replicationStatus: iStatus === -1 ? "" : (r[iStatus] ?? "").trim(),
      link: iLink === -1 ? "" : (r[iLink] ?? "").trim(),
    }))
    .filter((r) => r.title !== "")
}

/** RFC 4180. Google quotes every field and the titles are full of commas, so a
 *  split(",") corrupts roughly a third of the rows. */
function parseCSV(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else quoted = false
      } else field += c
    } else if (c === '"') quoted = true
    else if (c === ",") {
      row.push(field)
      field = ""
    } else if (c === "\n") {
      row.push(field)
      rows.push(row)
      row = []
      field = ""
    } else if (c !== "\r") field += c
  }
  if (field !== "" || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows
}
