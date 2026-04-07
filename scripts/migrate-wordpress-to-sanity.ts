/**
 * WordPress XML -> Sanity CMS migration
 * Run: SANITY_API_TOKEN=xxx bun scripts/migrate-wordpress-to-sanity.ts
 * Dry run: SANITY_API_TOKEN=xxx bun scripts/migrate-wordpress-to-sanity.ts --dry-run
 */
import { createClient } from "@sanity/client"
import { XMLParser } from "fast-xml-parser"
import { readFileSync } from "fs"

const DRY_RUN = process.argv.includes("--dry-run")

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
const token = process.env.SANITY_API_TOKEN

if (!projectId) throw new Error("NEXT_PUBLIC_SANITY_PROJECT_ID not set")
if (!token && !DRY_RUN) throw new Error("SANITY_API_TOKEN not set (use --dry-run to skip)")

const client =
  !DRY_RUN
    ? createClient({ projectId, dataset, token, apiVersion: "2024-01-01", useCdn: false })
    : (null as unknown as ReturnType<typeof createClient>)

// ── XML Parsing ──────────────────────────────────────────────────────────────

const xml = readFileSync("wordpress.xml", "utf-8")

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  isArray: (_name: string, jpath: any) => {
    const arrayPaths = [
      "rss.channel.item",
      "rss.channel.item.category",
      "rss.channel.item.postmeta",
      "rss.channel.author",
    ]
    return arrayPaths.includes(String(jpath))
  },
})

const parsed = parser.parse(xml)
const channel = parsed.rss.channel
const items: any[] = channel.item ?? []
const wpAuthors: any[] = channel.author ?? []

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

/** Build author login -> display name map */
function buildAuthorMap(authors: any[]): Map<string, string> {
  const map = new Map<string, string>()
  for (const a of authors) {
    const login = a.author_login
    const display = a.author_display_name
    if (login && display) map.set(login, display)
  }
  return map
}

/** Extract meta value from postmeta array */
function getMeta(item: any, key: string): string | null {
  const metas: any[] = item.postmeta ?? []
  for (const m of metas) {
    if (m.meta_key === key) {
      const val = m.meta_value
      return val != null && val !== "" ? String(val) : null
    }
  }
  return null
}

/** Extract taxonomy values for a given domain */
function getTaxonomy(item: any, domain: string): string[] {
  const cats: any[] = item.category ?? []
  return cats
    .filter((c: any) => c["@_domain"] === domain)
    .map((c: any) => {
      // Value can be string or nested text
      const val = c["#text"] ?? c
      return typeof val === "string" ? val : String(val)
    })
}

function wpDateToDate(wpDate: string): string {
  // "2024-05-17 00:00:00" -> "2024-05-17"
  return wpDate ? wpDate.split(" ")[0] : ""
}

const authorMap = buildAuthorMap(wpAuthors)

// ── Filter published items by type ───────────────────────────────────────────

type WPItem = any

function getPublished(postType: string): WPItem[] {
  return items.filter((i) => i.post_type === postType && i.status === "publish")
}

const discussionPapers = getPublished("discussion-paper")
const replicationReports = getPublished("replication-report")
const contributors = getPublished("contributor")
const games = getPublished("game")
const posts = getPublished("post")
const coreMembers = getPublished("core-member")

console.log(`Parsed wordpress.xml: ${items.length} total items`)
console.log(`  discussion-paper: ${discussionPapers.length}`)
console.log(`  replication-report: ${replicationReports.length}`)
console.log(`  contributor: ${contributors.length}`)
console.log(`  game: ${games.length}`)
console.log(`  post: ${posts.length}`)
console.log(`  core-member: ${coreMembers.length}`)
console.log(DRY_RUN ? "\n[DRY RUN MODE]\n" : "")

// ── Transform functions ──────────────────────────────────────────────────────

function transformPapers(items: WPItem[]) {
  return items
    .map((item) => {
      const num = getMeta(item, "paper_number")
      if (!num) return null
      const replicators = getTaxonomy(item, "replicators")
      return {
        _id: `paper-${num}`,
        _type: "paper" as const,
        number: parseInt(num, 10),
        title: item.title,
        authors: replicators.join(" & ") || "",
        repecUrl: getMeta(item, "paper_url"),
      }
    })
    .filter(Boolean)
}

function transformReports(items: WPItem[]) {
  return items.map((item) => {
    const journals = getTaxonomy(item, "journal")
    const statuses = getTaxonomy(item, "replication-status")
    return {
      _id: safeId("report", item.post_name),
      _type: "replicationReport" as const,
      title: item.title,
      slug: { _type: "slug", current: item.post_name },
      journal: journals[0] ?? null,
      status: statuses[0] ?? null,
      reportUrl: getMeta(item, "replication_report_url"),
    }
  })
}

function transformFellows(items: WPItem[]) {
  return items
    .filter((item) => getTaxonomy(item, "contributor-role").includes("Fellows"))
    .map((item) => {
      const institutions = getTaxonomy(item, "institution")
      return {
        _id: `fellow-${slugify(item.title)}`,
        _type: "fellow" as const,
        name: item.title,
        institution: institutions[0] ?? null,
        url: null,
      }
    })
}

function transformGames(items: WPItem[]) {
  const today = new Date().toISOString().split("T")[0]
  return items.map((item) => {
    const gameDate = getMeta(item, "game_date") ?? ""
    const location = getMeta(item, "location") ?? getMeta(item, "where") ?? null
    return {
      _id: safeId("event", item.post_name),
      _type: "gameEvent" as const,
      title: item.title,
      date: gameDate,
      location,
      organizers: getMeta(item, "organized_by"),
      deadline: getMeta(item, "registration_ends"),
      registrationUrl: getMeta(item, "registration_link"),
      status: gameDate >= today ? "upcoming" : "past",
      description: null,
    }
  })
}

function transformPosts(items: WPItem[]) {
  return items.map((item) => {
    const categories = getTaxonomy(item, "category")
    const creator = item.creator ?? ""
    const authorName = authorMap.get(creator) ?? creator
    const content = item.encoded
    // content:encoded and excerpt:encoded both use "encoded" after NS prefix removal
    // They appear in order: content first, then excerpt — but the parser merges them.
    // We need to handle this: if encoded is an array, first is content, second is excerpt
    let legacyContent = ""
    let excerpt = ""
    if (Array.isArray(content)) {
      legacyContent = content[0] ?? ""
      excerpt = content[1] ?? ""
    } else {
      legacyContent = content ?? ""
    }

    return {
      _id: safeId("post", item.post_name),
      _type: "blogPost" as const,
      title: item.title,
      slug: { _type: "slug", current: item.post_name },
      date: wpDateToDate(item.post_date ?? ""),
      author: authorName,
      category: categories[0] ?? null,
      excerpt: typeof excerpt === "string" ? excerpt.trim() : "",
      featuredImage: null,
      legacyContent: typeof legacyContent === "string" ? legacyContent : "",
      body: [],
    }
  })
}

function transformTeam(items: WPItem[]) {
  const positionToRole: Record<string, string> = {
    Chair: "leadership",
    "Co-Chair": "leadership",
    "Board of Directors": "board",
    "Research Scientists": "scientist",
  }

  return items.map((item, i) => {
    const positions = getTaxonomy(item, "core-member-position")
    const institutions = getTaxonomy(item, "institution")
    const position = positions[0] ?? ""
    return {
      _id: `team-${slugify(item.title)}`,
      _type: "teamMember" as const,
      name: item.title,
      role: positionToRole[position] ?? "scientist",
      jobTitle: position,
      institution: institutions[0] ?? null,
      url: null,
      order: i,
    }
  })
}

// ── Upload to Sanity ─────────────────────────────────────────────────────────

async function uploadBatch(docs: any[], label: string) {
  console.log(`Migrating ${docs.length} ${label}...`)

  if (DRY_RUN) {
    for (const d of docs.slice(0, 3)) {
      console.log(`  Sample: ${JSON.stringify(d, null, 2).slice(0, 200)}`)
    }
    if (docs.length > 3) console.log(`  ... and ${docs.length - 3} more`)
    console.log(`✓ ${label} (dry run)\n`)
    return
  }

  const chunks = chunk(docs, 50)
  for (const batch of chunks) {
    const tx = client.transaction()
    for (const doc of batch) {
      tx.createOrReplace(doc)
    }
    await tx.commit()
  }
  console.log(`✓ ${label} done\n`)
}

function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = []
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size))
  }
  return result
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function migrate() {
  const fellows = transformFellows(contributors)
  const team = transformTeam(coreMembers)
  const papers = transformPapers(discussionPapers)
  const reports = transformReports(replicationReports)
  const gameEvents = transformGames(games)
  const blogPosts = transformPosts(posts)

  await uploadBatch(fellows, "fellows")
  await uploadBatch(team, "team members")
  await uploadBatch(papers, "papers")
  await uploadBatch(reports, "replication reports")
  await uploadBatch(gameEvents, "game events")
  await uploadBatch(blogPosts, "blog posts")

  const total = fellows.length + team.length + papers.length + reports.length + gameEvents.length + blogPosts.length
  console.log(`Migration complete! ${total} documents total.`)
}

migrate().catch((err) => {
  console.error("Migration failed:", err)
  process.exit(1)
})
