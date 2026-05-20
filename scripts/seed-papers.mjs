import { createClient } from "@sanity/client"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const __dirname = dirname(fileURLToPath(import.meta.url))
const envPath = join(__dirname, "..", ".env.local")
const env = Object.fromEntries(
  readFileSync(envPath, "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=")
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()]
    })
)

const SOURCE_PAGES = [
  "https://ideas.repec.org/s/zbw/i4rdps.html",
  "https://ideas.repec.org/s/zbw/i4rdps2.html",
]

const decodeEntities = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))

async function fetchPapersFromRepec() {
  const papers = []
  for (const url of SOURCE_PAGES) {
    const res = await fetch(url, {
      headers: { "User-Agent": "i4r-website-sync/1.0 (gini.sheja@secondmuse.com)" },
    })
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`)
    const html = await res.text()
    const rowRe =
      /<LI class="list-group-item[^"]*">\s*<B>(\d+)\s+<A HREF="(\/p\/zbw\/i4rdps\/\d+\.html)">([\s\S]*?)<\/A><\/B><BR><I>by<\/I>\s*([\s\S]*?)(?=<\/LI>|<LI class="list-group-item|<\/UL>)/gi
    let m
    while ((m = rowRe.exec(html))) {
      const number = parseInt(m[1], 10)
      const repecUrl = `https://ideas.repec.org${m[2]}`
      const title = decodeEntities(m[3].replace(/<[^>]+>/g, "").trim())
      const authors = decodeEntities(m[4].replace(/<[^>]+>/g, "").trim()).replace(/\s+/g, " ")
      papers.push({ number, title, authors, repecUrl })
    }
  }
  return papers
}

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
  token: env.sanity_token || env.SANITY_API_TOKEN,
  useCdn: false,
})

const scraped = await fetchPapersFromRepec()
const dedupedMap = new Map(scraped.map((p) => [p.number, p]))
const allPapers = [...dedupedMap.values()].sort((a, b) => a.number - b.number)

const existing = await client.fetch(`*[_type == "paper"]{number}`)
const existingNumbers = new Set(existing.map((p) => p.number))

const missing = allPapers.filter((p) => !existingNumbers.has(p.number))

console.log(`Scraped ${allPapers.length} papers from RePEc.`)
console.log(`Sanity already has ${existingNumbers.size} papers.`)
console.log(`Missing: ${missing.length}`)
if (missing.length === 0) process.exit(0)

console.log(`Range: #${missing[0].number} – #${missing.at(-1).number}`)
console.log("Sample:", missing.slice(0, 3).map((p) => `#${p.number} ${p.title.slice(0, 60)}`))

let tx = client.transaction()
for (const p of missing) {
  tx = tx.createIfNotExists({
    _id: `paper-${p.number}`,
    _type: "paper",
    number: p.number,
    title: p.title,
    authors: p.authors,
    repecUrl: p.repecUrl,
  })
}
const result = await tx.commit()
console.log(`Created ${result.results.length} documents in Sanity.`)
