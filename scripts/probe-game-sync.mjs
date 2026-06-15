// Dry-run: read both games tabs, print the mapped gameEvent docs. No writes.
// Usage: node scripts/probe-game-sync.mjs
import { config } from "dotenv"
config({ path: ".env.local" })
import { google } from "googleapis"

const UPCOMING_TAB = "Upcoming Games"
const PAST_TAB = "old games"

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}
function safeId(p, s) {
  const c = s.replace(/[^a-zA-Z0-9_.-]/g, "").replace(/^[-.]|[-.]$/g, "")
  const m = 128 - p.length - 1
  return `${p}-${c.slice(0, m).replace(/[-.]$/, "")}`
}
function normHeader(h) {
  return h.toLowerCase().replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim()
}
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }
const fy = (y) => (y.length === 2 ? `20${y}` : y)
function normalizeDate(raw) {
  const s = raw.replace(/\([^)]*\)/g, "").trim()
  if (!s) return null
  const n = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(s)
  if (n) return `${fy(n[3])}-${n[2].padStart(2, "0")}-${n[1].padStart(2, "0")}`
  const m = /^(\d{1,2})\/([A-Za-z]{3,})\/(\d{2}|\d{4})$/.exec(s)
  if (m) {
    const mo = MONTHS[m[2].slice(0, 3).toLowerCase()]
    if (mo) return `${fy(m[3])}-${String(mo).padStart(2, "0")}-${m[1].padStart(2, "0")}`
  }
  const my = /^([A-Za-z]{3,})\s+(\d{4})$/.exec(s)
  if (my) {
    const mo = MONTHS[my[1].slice(0, 3).toLowerCase()]
    if (mo) return `${my[2]}-${String(mo).padStart(2, "0")}-01`
  }
  return null
}

const creds = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS)
const auth = new google.auth.JWT({
  email: creds.client_email,
  key: creds.private_key,
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
})
const sheets = google.sheets({ version: "v4", auth })

async function fetchTab(tab) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GAMES_SHEETS_ID,
    range: `${tab}!A:Z`,
  })
  const rows = res.data.values || []
  if (rows.length < 2) return []
  const headers = rows[0].map(normHeader)
  return rows.slice(1).map((row) => {
    const rec = {}
    headers.forEach((h, i) => { if (h) rec[h] = (row[i] ?? "").trim() })
    return rec
  })
}

function rowToDoc(rec, status) {
  const title = rec["title"] ?? ""
  if (!title) return null
  const date = normalizeDate(rec["event date"] ?? "")
  if (!date) {
    console.warn(`  SKIP "${title}" — unparseable date "${rec["event date"] ?? ""}"`)
    return null
  }
  const link = rec["registration link"] ?? ""
  return {
    _id: safeId("game", slugify(`${title}-${date}`)),
    title, date, status,
    location: rec["location"] || undefined,
    organizers: rec["organizer"] || undefined,
    deadline: normalizeDate(rec["registration end date"] ?? "") ?? undefined,
    registrationUrl: link.startsWith("http") ? link : undefined,
  }
}

const upRows = await fetchTab(UPCOMING_TAB)
const oldRows = await fetchTab(PAST_TAB)

console.log(`\n=== ${UPCOMING_TAB}: ${upRows.length} rows ===`)
const published = upRows.filter((r) => (r["is it published?"] ?? "").toLowerCase() === "published")
const notPublished = upRows.length - published.length
console.log(`Published: ${published.length} | excluded (not published): ${notPublished}`)
const upDocs = published.map((r) => rowToDoc(r, "upcoming")).filter(Boolean)

console.log(`\n=== ${PAST_TAB}: ${oldRows.length} rows ===`)
const pastDocs = oldRows.map((r) => rowToDoc(r, "past")).filter(Boolean)

console.log(`\n=== MAPPED ${upDocs.length + pastDocs.length} events ===`)
for (const d of [...upDocs, ...pastDocs]) {
  console.log(`  [${d.status}] ${d.date}  ${d.title.slice(0, 60)}`)
  console.log(`        loc=${d.location ?? "-"} | org=${d.organizers ?? "-"} | reg=${d.registrationUrl ?? "-"} | deadline=${d.deadline ?? "-"}`)
}
