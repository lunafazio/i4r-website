#!/usr/bin/env node
/**
 * sync-missing-reports.mjs
 *
 * Adds replication reports that exist in the Google Sheet but are missing from
 * Sanity. Dry run by default -- it will not write anything unless you pass
 * --commit.
 *
 * Why this exists instead of `src/lib/sync-reports.ts`:
 *   1. That module maps the sheet's `replicationStatus` column into Sanity's
 *      `status` field. That column holds meta-paper labels ("2nd Meta Paper:
 *      Method and Field"), not a completion state, so the mapping would write
 *      garbage into a field whose schema list is ["Completed"]. Here `status`
 *      is always "Completed", matching every document already in the dataset.
 *   2. That module uses `createOrReplace`, which silently overwrites hand-edits
 *      made in Studio. This script uses `createIfNotExists`, so existing
 *      documents are never touched.
 *   3. That module needs a Google service account. The sheet is published for
 *      anyone with the link, so a plain CSV fetch is enough -- no credentials.
 *
 * Usage:
 *   node scripts/sync-missing-reports.mjs                 # dry run, writes a report
 *   node scripts/sync-missing-reports.mjs --commit        # actually create documents
 *   node scripts/sync-missing-reports.mjs --csv=sheet.csv # use a local CSV snapshot
 *
 * Credentials are read from .env.local, then the environment, then flags:
 *   NEXT_PUBLIC_SANITY_PROJECT_ID   (--project=)
 *   NEXT_PUBLIC_SANITY_DATASET      (--dataset=, defaults to "production")
 *   SANITY_API_TOKEN                (--token=)   <- needs Editor, not Viewer
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, "..")

// ── Configuration ────────────────────────────────────────────────────────────

const SHEET_ID = "1B8K0_a0Bbg35fmwnTnHAl75bdcdcLnbe4RSeW4adBXs"
const SHEET_TAB = "report"
const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${SHEET_TAB}`

const API_VERSION = "2024-01-01"
const DOC_TYPE = "replicationReport"
const DEFAULT_STATUS = "Completed"
const BATCH_SIZE = 50

/** Must stay in sync with the `journal` option list in
 *  src/sanity/schemas/replicationReport.ts. A series that is not in this list
 *  is reported as an error rather than silently imported without a journal. */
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

// ── CLI ──────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const opt = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : fallback
}

const COMMIT = flag("commit")
const LIMIT = Number(opt("limit", "0")) || 0
const CSV_PATH = opt("csv", null)
const OUT_PATH = resolve(ROOT, opt("out", "reports-sync-report.json"))

// ── Env ──────────────────────────────────────────────────────────────────────

function loadEnv() {
  const env = { ...process.env }
  const envPath = join(ROOT, ".env.local")
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, "utf8").split("\n")) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue
      const i = trimmed.indexOf("=")
      const key = trimmed.slice(0, i).trim()
      let value = trimmed.slice(i + 1).trim()
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1)
      }
      if (!(key in process.env)) env[key] = value
    }
  }
  return env
}

const env = loadEnv()
const PROJECT_ID = opt("project", env.NEXT_PUBLIC_SANITY_PROJECT_ID)
const DATASET = opt("dataset", env.NEXT_PUBLIC_SANITY_DATASET || "production")
const TOKEN = opt("token", env.SANITY_API_TOKEN)

if (!PROJECT_ID) {
  fail("No Sanity project id. Set NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local or pass --project=<id>.")
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function fail(msg) {
  console.error(`\n  ERROR  ${msg}\n`)
  process.exit(1)
}

/** Identical to the slugify in src/lib/sync-reports.ts -- do not change it
 *  without a migration, the 241 pre-existing documents depend on it. */
function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Sanity document ids allow only [a-zA-Z0-9_.-] and max 128 chars. */
function safeId(prefix, slug) {
  const clean = slug.replace(/[^a-zA-Z0-9_.-]/g, "").replace(/^[-.]|[-.]$/g, "")
  const maxSlugLen = 128 - prefix.length - 1
  const truncated = clean.slice(0, maxSlugLen).replace(/[-.]$/, "")
  return `${prefix}-${truncated}`
}

/** RFC 4180 CSV parser. Google's export quotes every field and titles are full
 *  of commas, so a naive split() corrupts roughly a third of the rows. */
function parseCSV(text) {
  const rows = []
  let row = []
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

// ── Sheet ────────────────────────────────────────────────────────────────────

async function fetchSheetRows() {
  let csv
  if (CSV_PATH) {
    csv = readFileSync(resolve(process.cwd(), CSV_PATH), "utf8")
  } else {
    const res = await fetch(SHEET_CSV_URL)
    if (!res.ok) {
      fail(
        `Could not read the sheet (HTTP ${res.status}). It must be shared as ` +
          `"Anyone with the link can view". Alternatively download it and pass --csv=<file>.`
      )
    }
    csv = await res.text()
  }

  const rows = parseCSV(csv)
  if (rows.length < 2) fail("The sheet returned no data rows.")

  const headers = rows[0].map((h) => h.trim().toLowerCase())
  const need = { series: -1, title: -1, replicationstatus: -1, link: -1 }
  for (const key of Object.keys(need)) {
    need[key] = headers.indexOf(key)
    if (need[key] === -1) fail(`The sheet is missing a "${key}" column. Found: ${headers.join(", ")}`)
  }

  return rows
    .slice(1)
    .map((r, i) => ({
      sheetRow: i + 2, // 1-based, +1 for the header
      series: (r[need.series] ?? "").trim(),
      title: (r[need.title] ?? "").trim(),
      replicationStatus: (r[need.replicationstatus] ?? "").trim(),
      link: (r[need.link] ?? "").trim(),
    }))
    .filter((r) => r.title !== "")
}

// ── Mapping ──────────────────────────────────────────────────────────────────

function mapRow(row) {
  const slug = slugify(row.title)
  const problems = []

  if (!VALID_JOURNALS.includes(row.series)) {
    problems.push(
      `unknown journal "${row.series}" -- add it to VALID_JOURNALS here and to the ` +
        `journal option list in src/sanity/schemas/replicationReport.ts`
    )
  }
  if (!/^https?:\/\//.test(row.link)) {
    problems.push(row.link ? `report link is not a URL: "${row.link}"` : "no report link")
  }
  if (!slug) problems.push("title produced an empty slug")

  return {
    sheetRow: row.sheetRow,
    problems,
    doc: {
      _id: safeId("report", slug),
      _type: DOC_TYPE,
      title: row.title,
      slug: { _type: "slug", current: slug },
      journal: VALID_JOURNALS.includes(row.series) ? row.series : null,
      // Deliberately constant. The sheet's replicationStatus column holds the
      // meta-paper / project name, which is not what this field means.
      status: DEFAULT_STATUS,
      reportUrl: /^https?:\/\//.test(row.link) ? row.link : null,
    },
    meta: { series: row.series, replicationStatus: row.replicationStatus },
  }
}

// ── Sanity ───────────────────────────────────────────────────────────────────

async function sanityQuery(query) {
  const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/query/${DATASET}?query=${encodeURIComponent(query)}`
  const headers = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}
  const res = await fetch(url, { headers })
  const body = await res.json()
  if (!res.ok) fail(`Sanity query failed (HTTP ${res.status}): ${JSON.stringify(body.error ?? body)}`)
  return body.result ?? []
}

async function sanityMutate(mutations, { dryRun = false } = {}) {
  const url =
    `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/mutate/${DATASET}` +
    `?returnIds=true${dryRun ? "&dryRun=true" : ""}`
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify({ mutations }),
  })
  const body = await res.json()
  if (!res.ok) {
    const desc = body?.error?.description ?? JSON.stringify(body)
    if (res.status === 403) {
      fail(
        `Sanity rejected the write: ${desc}\n\n` +
          `         The token needs the Editor role. In manage.sanity.io open project\n` +
          `         ${PROJECT_ID} -> API -> Tokens -> Add API token, permission "Editor".`
      )
    }
    fail(`Sanity mutation failed (HTTP ${res.status}): ${desc}`)
  }
  return body
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n  i4r report sync  --  ${COMMIT ? "COMMIT" : "DRY RUN"}`)
  console.log(`  project ${PROJECT_ID} / dataset ${DATASET}\n`)

  const sheetRows = await fetchSheetRows()
  console.log(`  sheet     ${sheetRows.length} rows with a title`)

  const existing = await sanityQuery(
    `*[_type=="${DOC_TYPE}"]{_id,title,"slug":slug.current,journal,status,reportUrl}`
  )
  console.log(`  sanity    ${existing.length} ${DOC_TYPE} documents`)

  // A report counts as "already there" if EITHER its id or its slug is already in
  // Sanity, and both halves are load-bearing:
  //
  //   slug  -- a report added by hand in Studio gets a random uuid for an id, not
  //           report-<slug>. Matching on id alone would not see it and this script
  //           would create a second copy of a report that is already on the site.
  //   id    -- if someone corrects a title in Studio, the slug is regenerated but
  //           the id is frozen at whatever the old title produced. Matching on slug
  //           alone would then miss it, and again create a duplicate.
  const existingIds = new Set(existing.map((d) => d._id))
  const existingSlugs = new Set(existing.map((d) => d.slug).filter(Boolean))
  const mapped = sheetRows.map(mapRow)

  // A truncated id could in principle collide with another row's. Check before
  // writing, because createIfNotExists would silently drop the second one.
  const seen = new Map()
  const collisions = []
  for (const m of mapped) {
    if (seen.has(m.doc._id)) {
      collisions.push({ id: m.doc._id, rows: [seen.get(m.doc._id), m.sheetRow] })
    } else seen.set(m.doc._id, m.sheetRow)
  }

  let missing = mapped.filter(
    (m) => !existingIds.has(m.doc._id) && !existingSlugs.has(m.doc.slug.current)
  )
  // Present in Sanity under a different id than this script would have used --
  // i.e. entered through Studio rather than by a sync. Reported, never rewritten.
  const handEntered = mapped.filter(
    (m) => !existingIds.has(m.doc._id) && existingSlugs.has(m.doc.slug.current)
  )
  const sheetSlugs = new Set(mapped.map((m) => m.doc.slug.current))
  const orphans = existing.filter((d) => !seen.has(d._id) && !sheetSlugs.has(d.slug))
  const blocked = missing.filter((m) => m.problems.length)

  if (LIMIT) missing = missing.slice(0, LIMIT)

  console.log(`  missing   ${missing.length} to create`)
  console.log(`  in studio ${handEntered.length} already added by hand (matched on slug, skipped)`)
  console.log(`  orphans   ${orphans.length} in Sanity with no sheet row (left untouched)`)

  const byJournal = {}
  for (const m of missing) {
    const key = m.doc.journal ?? "(no journal)"
    byJournal[key] = (byJournal[key] || 0) + 1
  }
  console.log("")
  for (const [j, n] of Object.entries(byJournal).sort()) {
    console.log(`    ${String(n).padStart(4)}  ${j}`)
  }

  if (collisions.length) {
    console.log("\n  DOCUMENT ID COLLISIONS -- fix these before committing:")
    for (const c of collisions) console.log(`    rows ${c.rows.join(" and ")} both map to ${c.id}`)
  }

  if (blocked.length) {
    console.log("\n  ROWS WITH PROBLEMS (they will still be created, with the field left empty):")
    for (const m of blocked) {
      console.log(`    row ${m.sheetRow}  ${m.doc.title.slice(0, 70)}`)
      for (const p of m.problems) console.log(`             ${p}`)
    }
  }

  if (orphans.length) {
    console.log("\n  IN SANITY BUT NOT IN THE SHEET (this script never deletes):")
    for (const d of orphans) console.log(`    ${d._id}`)
  }

  const report = {
    generatedAt: new Date().toISOString(),
    mode: COMMIT ? "commit" : "dry-run",
    project: PROJECT_ID,
    dataset: DATASET,
    counts: {
      sheetRows: sheetRows.length,
      sanityDocs: existing.length,
      toCreate: missing.length,
      orphans: orphans.length,
      handEntered: handEntered.length,
      collisions: collisions.length,
    },
    byJournal,
    collisions,
    problems: blocked.map((m) => ({ sheetRow: m.sheetRow, title: m.doc.title, problems: m.problems })),
    orphans: orphans.map((d) => ({ _id: d._id, title: d.title })),
    handEntered: handEntered.map((m) => ({ sheetRow: m.sheetRow, title: m.doc.title })),
    toCreate: missing.map((m) => ({ sheetRow: m.sheetRow, ...m.doc })),
  }
  writeFileSync(OUT_PATH, JSON.stringify(report, null, 2))
  console.log(`\n  report    ${OUT_PATH}`)

  if (collisions.length) fail("Refusing to continue while document ids collide.")

  if (!COMMIT) {
    if (TOKEN) {
      // Ask Sanity to validate the first batch without persisting it. This is
      // what catches a read-only token before you think the job is done.
      const probe = missing.slice(0, BATCH_SIZE).map((m) => ({ createIfNotExists: m.doc }))
      if (probe.length) {
        await sanityMutate(probe, { dryRun: true })
        console.log(`  verified  Sanity accepted a dry-run of the first ${probe.length} documents`)
      }
    } else {
      console.log(`  note      no SANITY_API_TOKEN, skipped the server-side validation probe`)
    }
    console.log(`\n  Nothing was written. Re-run with --commit to create ${missing.length} documents.\n`)
    return
  }

  if (!TOKEN) fail("--commit needs SANITY_API_TOKEN (Editor role) in .env.local or --token=<token>.")
  if (!missing.length) {
    console.log("\n  Nothing to do.\n")
    return
  }

  let created = 0
  for (let i = 0; i < missing.length; i += BATCH_SIZE) {
    const batch = missing.slice(i, i + BATCH_SIZE)
    // createIfNotExists, never createOrReplace: an existing document -- including
    // one edited by hand in Studio -- is left exactly as it is.
    await sanityMutate(batch.map((m) => ({ createIfNotExists: m.doc })))
    created += batch.length
    console.log(`  created   ${created}/${missing.length}`)
  }

  const after = await sanityQuery(`count(*[_type=="${DOC_TYPE}"])`)
  console.log(`\n  Sanity now holds ${after} ${DOC_TYPE} documents.`)
  console.log(`  The reports page revalidates every 60s, or POST /api/revalidate to refresh now.\n`)
}

main().catch((err) => fail(err?.stack ?? String(err)))
