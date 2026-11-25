// One-time cleanup for issue #14: remove gameEvent docs that duplicate a
// sheet-driven `game-*` doc. The sheet is the source of truth; the duplicates
// are hand-made Studio docs (random UUID ids) and leftover `event-*` docs from
// before the sheet migration.
//
// For each non-`game-*` doc:
//   - find the `game-*` doc with the same normalized title (ANY year — the old
//     migration only matched within the same year, which is why these survived),
//     picking the one with the closest date
//   - if the dates are within MAX_GAP_DAYS (or the pair is listed in ALIAS):
//       copy its description onto the game-* doc if that one has none, then
//       delete it (and its draft)
//   - otherwise list it for manual review (add it to ALIAS or DELETE, or add the
//     game to the sheet)
//
// Dry-run by default. Pass --apply to write.
//   node scripts/dedupe-games.mjs            # dry run, prints the plan
//   node scripts/dedupe-games.mjs --apply
import { config } from "dotenv"; config({ path: ".env.local" })
import { createClient } from "@sanity/client"

const APPLY = process.argv.includes("--apply")
const MAX_GAP_DAYS = 45

// Manual pairs the title matcher can't find: duplicate _id -> game-* _id it duplicates.
const ALIAS = {
  "event-london-birkbeck-2023": "game-london-birkbeck-s-replication-games-2024",
  "event-level-up-2024": "game-level-up-research-replication-in-action-2025",
  "event-bogota-ai-replication-games": "game-bogota-ai-replication-games-2024",
}

// Docs to delete outright after review (no sheet counterpart, not wanted on the site).
const DELETE = [
  // "event-something-2023",
]

// Same normalization as migrate-games-to-sheet-source.mjs, so titles match the
// same way: drop "replication games", years, filler words; keep 3 sorted tokens.
const key = (t) =>
  (t || "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // Münster -> munster, Bogotá -> bogota
    .replace(/replication games?/g, "")
    .replace(/\b(19|20)\d{2}\b/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\b(the|at|of|and|hosted|host|by|games|game|event|meeting|meetings|annual|st|nd|rd|th|s)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 3)
    .sort()
    .join(" ")

const days = (a, b) => Math.round(Math.abs(new Date(a) - new Date(b)) / 86_400_000)
const isSheet = (id) => id.startsWith("game-")

const c = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  token: process.env.SANITY_API_TOKEN,
  apiVersion: "2024-01-01",
  useCdn: false,
  perspective: "raw", // see drafts too
})

const all = await c.fetch('*[_type=="gameEvent"]{_id,title,date,organizers,registrationUrl,description}')
const published = all.filter((d) => !d._id.startsWith("drafts."))
const draftIds = new Set(all.filter((d) => d._id.startsWith("drafts.")).map((d) => d._id))

const sheetDocs = published.filter((d) => isSheet(d._id))
const sheetById = new Map(sheetDocs.map((d) => [d._id, d]))
const others = published.filter((d) => !isSheet(d._id))

const merges = [] // { dup, target, gap }
const review = [] // { dup, target?, gap? }
const deletes = [] // dup docs from DELETE

for (const dup of others) {
  if (DELETE.includes(dup._id)) { deletes.push(dup); continue }

  let target = null
  if (ALIAS[dup._id]) {
    target = sheetById.get(ALIAS[dup._id]) ?? null
    if (!target) { console.warn(`ALIAS target not found: ${ALIAS[dup._id]}`); review.push({ dup }); continue }
    merges.push({ dup, target, gap: days(dup.date, target.date) })
    continue
  }

  const k = key(dup.title)
  const candidates = k ? sheetDocs.filter((s) => key(s.title) === k) : []
  if (candidates.length === 0) { review.push({ dup }); continue }
  target = candidates.reduce((best, s) => (days(s.date, dup.date) < days(best.date, dup.date) ? s : best))
  const gap = days(target.date, dup.date)
  if (gap <= MAX_GAP_DAYS) merges.push({ dup, target, gap })
  else review.push({ dup, target, gap })
}

// If several duplicates point at the same game-* doc, carry over at most one
// description (from the closest-dated duplicate).
const descFor = new Map()
for (const m of [...merges].sort((a, b) => a.gap - b.gap)) {
  if (m.target.description?.trim() || descFor.has(m.target._id)) continue
  if (m.dup.description?.trim()) descFor.set(m.target._id, m.dup.description)
}

const fmt = (d) => `${(d.date || "????-??-??").padEnd(10)}  ${d._id.padEnd(44)}  ${(d.title || "").slice(0, 50)}`

console.log(`MODE: ${APPLY ? "APPLY (writing!)" : "DRY RUN"}`)
console.log(`gameEvent docs: ${published.length} published (${sheetDocs.length} from sheet, ${others.length} other), ${draftIds.size} drafts\n`)

console.log(`DELETE as duplicates of a sheet game: ${merges.length}`)
for (const { dup, target, gap } of merges.sort((a, b) => (a.dup.date || "").localeCompare(b.dup.date || ""))) {
  console.log(`  - ${fmt(dup)}`)
  console.log(`    = ${fmt(target)}  (${gap}d apart${descFor.get(target._id) === dup.description && dup.description ? ", description carried over" : ""})`)
  if ((dup.organizers || "") !== (target.organizers || "")) console.log(`      organizers: site="${dup.organizers ?? ""}"  sheet="${target.organizers ?? ""}"`)
  if ((dup.registrationUrl || "") !== (target.registrationUrl || "")) console.log(`      link:       site="${dup.registrationUrl ?? ""}"  sheet="${target.registrationUrl ?? ""}"`)
}

console.log(`\nDELETE (listed in DELETE): ${deletes.length}`)
for (const d of deletes) console.log(`  - ${fmt(d)}`)

console.log(`\nREVIEW — not touched: ${review.length}`)
for (const { dup, target, gap } of review.sort((a, b) => (a.dup.date || "").localeCompare(b.dup.date || ""))) {
  console.log(`  ? ${fmt(dup)}`)
  if (target) console.log(`    closest sheet match ${gap}d apart: ${fmt(target)}  -> add to ALIAS if it's the same game`)
  else console.log(`    no sheet match -> add the game to the sheet, or list it in DELETE`)
}

console.log(`\nDescriptions carried over: ${descFor.size}`)

if (!APPLY) { console.log("\n(dry run — no changes. re-run with --apply to execute.)"); process.exit(0) }

const tx = c.transaction()
for (const [id, description] of descFor) tx.patch(id, (p) => p.set({ description }))
for (const d of [...merges.map((m) => m.dup), ...deletes]) {
  tx.delete(d._id)
  if (draftIds.has(`drafts.${d._id}`)) tx.delete(`drafts.${d._id}`)
}
const res = await tx.commit()
console.log(`\nApplied. Mutations: ${res.results.length}`)
console.log(`gameEvent docs now: ${await c.fetch('count(*[_type=="gameEvent" && !(_id in path("drafts.**"))])')}`)
