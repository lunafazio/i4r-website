/**
 * One-off catch-up sync for the Our Contributors list on /about.
 *
 *   node scripts/sync-fellows-once.mjs            # dry run - prints the plan, writes nothing
 *   node scripts/sync-fellows-once.mjs --apply    # writes to Sanity
 *
 * Needs SANITY_API_TOKEN (Editor) in the environment for --apply only.
 * Reads the public "I4R fellows" Google Sheet directly, so no SurveyMonkey
 * token is required. The recurring /api/sync-fellows route stays the normal
 * path - this script exists to backfill what that route could never fill in,
 * and to collapse the duplicate records, which it does not do.
 */
// next-sanity is a declared dependency in package.json and re-exports createClient,
// so this resolves whether the install came from npm or bun.
import { createClient } from "next-sanity"

const SHEET_ID = "1SVizoYLV7YB5JqMz68S8ze9kTJc-EBqkfOnYnlo0244"
const SHEET_TAB = "I4R Fellows Profile & Consent Form"
const COL = {
  name: "Display full name. As you want it shown on your profile.",
  institution: "Primary institution. As you want it shown on our website.",
  url: "Personal or lab website URL.",
}

// Duplicate spellings -> the record to keep. Edit before running.
const ALIASES = {
  "fellow-david-a-reinstein": "fellow-david-reinstein",
  "fellow-david-nichols": "fellow-david-p-nichols",
  "fellow-ngozi-chioma-ewurum-phd": "fellow-ngozi-chioma-ewurum",
  "fellow-belay-moges": "fellow-belay-moges-weledmicheal",
  "fellow-belay-moges-weldemicheal": "fellow-belay-moges-weledmicheal",
}
const DELETE_IDS = ["c7761484-3df3-4206-8f1b-ebf9bccbf2f4"] // the "Gini / uottawa" test record

// ── helpers (same rules as src/lib/sync-fellows.ts) ────────────────────────
const EMPTY = new Set(["not answered", "n/a", "na", "none", "-", ".", "n.a."])
const clean = (v) => {
  if (!v) return undefined
  const s = v.replace(/ /g, " ").replace(/\s{2,}/g, " ").trim()
  if (!s || EMPTY.has(s.toLowerCase())) return undefined
  return s.replace(/&amp;amp;/g, "&").replace(/&amp;/g, "&")
}
const URLISH = /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/|$|\?|#)/i
const normalizeUrl = (v) => {
  const s = clean(v)
  if (!s) return undefined
  if (/^\d{4}-\d{4}-\d{4}-[\dX]{4}$/.test(s)) return undefined
  if (s.includes("@") && !/^https?:/i.test(s)) return undefined
  const doubled = s.match(/^(https?:\/\/\S+?)\1+$/)
  const c = doubled ? doubled[1] : s
  if (!URLISH.test(c)) return undefined
  if (/^https?:/i.test(c)) return c
  const [host, ...rest] = c.split("/")
  return `https://${host.toLowerCase()}${rest.length ? "/" + rest.join("/") : ""}`
}
const slugify = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

// minimal RFC4180 CSV parser - fields contain commas, quotes and newlines
function parseCsv(text) {
  const rows = []
  let row = [], field = "", q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') q = false
      else field += c
    } else if (c === '"') q = true
    else if (c === ",") { row.push(field); field = "" }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = "" }
    else if (c !== "\r") field += c
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  const head = rows.shift()
  return rows.filter(r => r.some(x => x !== "")).map(r =>
    Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])))
}

// ── main ───────────────────────────────────────────────────────────────────
const apply = process.argv.includes("--apply")

const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?` +
  new URLSearchParams({ tqx: "out:csv", sheet: SHEET_TAB })
const res = await fetch(url)
if (!res.ok) throw new Error(`Sheet fetch failed: ${res.status} ${res.statusText}`)
const rows = parseCsv(await res.text())
for (const c of Object.values(COL)) {
  if (!(c in rows[0])) throw new Error(`Sheet is missing the column: ${c}`)
}

const people = new Map()
let skipped = 0
for (const r of rows) {
  const name = clean(r[COL.name])
  if (!name || /test\s*user|automation/i.test(name)) { skipped++; continue }
  let _id = `fellow-${slugify(name)}`
  if (!_id || _id === "fellow-") { skipped++; continue }
  const rec = { _id, _type: "fellow", name,
                institution: clean(r[COL.institution]), url: normalizeUrl(r[COL.url]) }
  people.set(_id, rec)                       // later response wins
}
// fold duplicate spellings onto the record being kept
for (const [dupe, canon] of Object.entries(ALIASES)) {
  const rec = people.get(dupe)
  if (!rec) continue
  people.delete(dupe)
  const keeper = people.get(canon)
  if (keeper) {
    for (const f of ["institution", "url"]) if (!keeper[f] && rec[f]) keeper[f] = rec[f]
  } else {
    // The record being kept exists only in Sanity, not in the sheet. Carry the
    // duplicate's answers over, but mark it fill-only: the keeper's existing
    // values are the better data (they were entered without the duplicate's
    // typos), so the diff may fill its blanks and must never overwrite them.
    people.set(canon, { ...rec, _id: canon, _fillOnly: true })
  }
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "2minl84f"
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
const token = process.env.SANITY_API_TOKEN
const client = createClient({ projectId, dataset, apiVersion: "2024-01-01",
                              useCdn: false, ...(token ? { token } : {}) })

const existing = new Map(
  (await client.fetch(`*[_type=="fellow"]{_id,name,institution,url}`)).map(d => [d._id, d]))

const creates = [], updates = []
for (const [id, rec] of [...people].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
  const cur = existing.get(id)
  if (!cur) { creates.push(rec); continue }
  const set = {}
  for (const f of ["institution", "url"]) {
    if (!rec[f]) continue
    if (rec._fillOnly && (cur[f] ?? null) !== null) continue   // keeper already has a value
    if ((cur[f] ?? null) !== rec[f]) set[f] = rec[f]
  }
  if (Object.keys(set).length) updates.push({ rec, set, cur })
}
const deletes = [...Object.keys(ALIASES), ...DELETE_IDS].filter(id => existing.has(id))

console.log(`\nsheet rows ............ ${rows.length}  (${skipped} skipped)`)
console.log(`people after de-dupe .. ${people.size}`)
console.log(`fellows in Sanity now . ${existing.size}\n`)
console.log(`CREATE ${creates.length}`)
for (const r of creates) console.log(`   + ${r.name} — ${r.institution ?? "(none)"}`)
console.log(`\nUPDATE ${updates.length}`)
for (const u of updates)
  for (const [f, v] of Object.entries(u.set))
    console.log(`   ~ ${u.rec.name}: ${f}: ${JSON.stringify(u.cur[f] ?? null)} -> ${JSON.stringify(v)}`)
console.log(`\nDELETE ${deletes.length}`)
for (const id of deletes) console.log(`   - ${existing.get(id).name}   [${id}]`)
console.log(`\n=> ${existing.size + creates.length - deletes.length} fellows after this run`)

if (!apply) {
  console.log("\nDRY RUN — nothing written. Re-run with --apply to push.\n")
  process.exit(0)
}
if (!token) { console.error("\n--apply needs SANITY_API_TOKEN in the environment.\n"); process.exit(1) }

const all = [...creates.map(r => ({ kind: "create", r })),
             ...updates.map(u => ({ kind: "update", u })),
             ...deletes.map(id => ({ kind: "delete", id }))]
for (let i = 0; i < all.length; i += 50) {
  const tx = client.transaction()
  for (const op of all.slice(i, i + 50)) {
    if (op.kind === "create") {
      const { _fillOnly, ...doc } = op.r
      tx.createOrReplace(doc)
    }
    else if (op.kind === "update") tx.patch(op.u.rec._id, { set: op.u.set })
    else tx.delete(op.id)
  }
  await tx.commit()
  console.log(`  committed ${Math.min(i + 50, all.length)}/${all.length}`)
}
console.log("\nDone. Redeploy or hit /api/revalidate so /about picks it up.\n")
