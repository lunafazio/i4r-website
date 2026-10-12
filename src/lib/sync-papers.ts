import { getWriteClient } from "@/sanity/lib/write-client"

// ── What this does ───────────────────────────────────────────────────────────
//
// Keeps the /papers page in step with the I4R Discussion Paper series on RePEc
// (https://ideas.repec.org/s/zbw/i4rdps.html). RePEc is the source of truth:
// once a paper is listed there, the next sync adds it to Sanity.
//
// Identity is the paper number (the NNN in /p/zbw/i4rdps/NNN.html). An existing
// document with that number is updated in place, whatever its _id. A new paper
// gets `paper-NNN`, the id scripts/seed-papers.mjs used, so the two agree.
//
// Nothing is ever deleted. A paper in Sanity but missing from RePEc is reported
// as an orphan, because a RePEc page that failed to load would otherwise look
// like every paper had been withdrawn.

const SERIES_URL = "https://ideas.repec.org/s/zbw/i4rdps.html"
const USER_AGENT = "i4r-website-sync/1.0 (+https://www.i4replication.org)"

/** Same row pattern as scripts/seed-papers.mjs, which has been run against the live page. */
const ROW_RE =
  /<LI class="list-group-item[^"]*">\s*<B>(\d+)\s+<A HREF="(\/p\/zbw\/i4rdps\/\d+\.html)">([\s\S]*?)<\/A><\/B><BR><I>by<\/I>\s*([\s\S]*?)(?=<\/LI>|<LI class="list-group-item|<\/UL>)/gi

/** Fallback for a row with no author line, or if RePEc drops the leading <B>NNN. */
const LINK_RE = /<A HREF="(\/p\/zbw\/i4rdps\/(\d+)\.html)">([\s\S]*?)<\/A>/gi

/**
 * Later pages of the series are i4rdps2.html, i4rdps3.html, ... RePEc links
 * them relatively (href="i4rdps2.html"), so the /s/zbw/ prefix is optional.
 */
const PAGE_RE = /href="(?:https?:\/\/ideas\.repec\.org)?(?:\/s\/zbw\/)?(i4rdps\d+\.html)"/gi

export interface RepecPaper {
  number: number
  title: string
  authors: string
  repecUrl: string
}

export interface PaperSyncResult {
  pages: number
  found: number
  created: number[]
  updated: number[]
  unchanged: number
  /** Papers in Sanity that RePEc no longer lists. Reported, never deleted. */
  orphans: { _id: string; number: number; title: string }[]
}

function decodeEntities(s: string) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
}

// Some RePEc records carry "mojibake": UTF-8 text that was once read as
// Windows-1252, so “Innovation” arrives as â€œInnovationâ€. Undo it by turning
// each character back into its Windows-1252 byte and decoding those bytes as
// UTF-8. Anything that doesn't round-trip cleanly is left exactly as it was.
const CP1252_HIGH: Record<string, number> = {
  "€": 0x80, "‚": 0x82, "ƒ": 0x83, "„": 0x84, "…": 0x85, "†": 0x86, "‡": 0x87,
  "ˆ": 0x88, "‰": 0x89, "Š": 0x8a, "‹": 0x8b, "Œ": 0x8c, "Ž": 0x8e,
  "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97,
  "˜": 0x98, "™": 0x99, "š": 0x9a, "›": 0x9b, "œ": 0x9c, "ž": 0x9e, "Ÿ": 0x9f,
}
const MOJIBAKE_HINT = /[ÃÂâ][\u0080-¿€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/
const utf8 = new TextDecoder("utf-8", { fatal: true })

export function fixMojibake(s: string): string {
  if (!MOJIBAKE_HINT.test(s)) return s
  // ” is E2 80 9D; 0x9D has no Windows-1252 character, so it is often lost,
  // leaving a bare "â€". Put the byte back before decoding.
  const restored = s.replace(/â€(?![\u0080-¿€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ])/g, "â€\u009d")
  const bytes: number[] = []
  for (const ch of restored) {
    const code = ch.codePointAt(0)!
    if (code <= 0xff) bytes.push(code)
    else if (ch in CP1252_HIGH) bytes.push(CP1252_HIGH[ch])
    else return s
  }
  try {
    return utf8.decode(new Uint8Array(bytes))
  } catch {
    return s
  }
}

function clean(html: string) {
  return fixMojibake(decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim())
}

async function fetchPage(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT }, cache: "no-store" })
  if (!res.ok) throw new Error(`RePEc returned ${res.status} for ${url}`)
  return res.text()
}

export function parseSeriesPage(html: string): RepecPaper[] {
  const papers = new Map<number, RepecPaper>()

  for (const m of html.matchAll(ROW_RE)) {
    const number = parseInt(m[1], 10)
    papers.set(number, {
      number,
      title: clean(m[3]),
      authors: clean(m[4]),
      repecUrl: `https://ideas.repec.org${m[2]}`,
    })
  }

  // Anything the strict pattern missed still gets a title and link.
  for (const m of html.matchAll(LINK_RE)) {
    const number = parseInt(m[2], 10)
    if (papers.has(number)) continue
    papers.set(number, {
      number,
      title: clean(m[3]),
      authors: "",
      repecUrl: `https://ideas.repec.org${m[1]}`,
    })
  }

  return [...papers.values()]
}

/** Reads every page of the series. Throws rather than return a partial list. */
export async function fetchRepecPapers(): Promise<{ papers: RepecPaper[]; pages: number }> {
  const first = await fetchPage(SERIES_URL)
  const extraPages = [...new Set([...first.matchAll(PAGE_RE)].map((m) => m[1]))].sort()

  const htmls = [first, ...(await Promise.all(extraPages.map((p) => fetchPage(`https://ideas.repec.org/s/zbw/${p}`))))]

  const byNumber = new Map<number, RepecPaper>()
  for (const html of htmls) for (const p of parseSeriesPage(html)) byNumber.set(p.number, p)

  const papers = [...byNumber.values()].sort((a, b) => a.number - b.number)
  if (papers.length === 0) {
    // The markup changed or RePEc served an error page with a 200. Either way,
    // writing nothing is right, and the cron log should say why.
    throw new Error("Parsed 0 papers from RePEc; the page layout may have changed")
  }
  return { papers, pages: htmls.length }
}

interface ExistingPaper {
  _id: string
  number: number
  title: string | null
  authors: string | null
  repecUrl: string | null
}

export async function syncPapers(): Promise<PaperSyncResult> {
  const { papers, pages } = await fetchRepecPapers()
  const client = getWriteClient()

  const existing = await client.fetch<ExistingPaper[]>(
    `*[_type == "paper" && !(_id in path("drafts.**"))]{_id, number, title, authors, repecUrl}`
  )
  const byNumber = new Map(existing.map((d) => [d.number, d]))

  const created: number[] = []
  const updated: number[] = []
  let unchanged = 0
  let tx = client.transaction()

  for (const p of papers) {
    const doc = byNumber.get(p.number)
    // Keep an existing author line if RePEc's row had none (fallback parser).
    const authors = p.authors || doc?.authors || ""

    if (!doc) {
      tx = tx.createIfNotExists({ _id: `paper-${p.number}`, _type: "paper", ...p, authors })
      created.push(p.number)
      continue
    }

    if (doc.title === p.title && doc.authors === authors && doc.repecUrl === p.repecUrl) {
      unchanged++
      continue
    }
    tx = tx.patch(doc._id, (patch) => patch.set({ title: p.title, authors, repecUrl: p.repecUrl }))
    updated.push(p.number)
  }

  if (created.length || updated.length) await tx.commit()

  const listed = new Set(papers.map((p) => p.number))
  const orphans = existing
    .filter((d) => !listed.has(d.number))
    .map((d) => ({ _id: d._id, number: d.number, title: d.title ?? "" }))

  return { pages, found: papers.length, created, updated, unchanged, orphans }
}
