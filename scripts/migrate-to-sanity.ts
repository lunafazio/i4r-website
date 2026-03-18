/**
 * Migration script: static data → Sanity CMS
 * Run: SANITY_API_TOKEN=xxx bun scripts/migrate-to-sanity.ts
 */
import { createClient } from "@sanity/client"
import { papers } from "../src/data/papers"
import { events } from "../src/data/events"
import { leadership, board, scientists, fellows } from "../src/data/team"
import { blogPosts } from "../src/data/blog-posts"

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
const token = process.env.SANITY_API_TOKEN

if (!projectId) throw new Error("NEXT_PUBLIC_SANITY_PROJECT_ID not set")
if (!token) throw new Error("SANITY_API_TOKEN not set")

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: "2024-01-01",
  useCdn: false,
})

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

async function migrate() {
  console.log("Starting migration...")

  // Papers
  console.log(`Migrating ${papers.length} papers...`)
  const paperChunks = chunk(papers, 50)
  for (const batch of paperChunks) {
    const tx = client.transaction()
    for (const p of batch) {
      tx.createOrReplace({
        _id: `paper-${p.number}`,
        _type: "paper",
        number: p.number,
        title: p.title,
        authors: p.authors,
        repecUrl: p.repecUrl ?? null,
      })
    }
    await tx.commit()
  }
  console.log("✓ Papers done")

  // Events
  console.log(`Migrating ${events.length} events...`)
  const eventChunks = chunk(events, 50)
  for (const batch of eventChunks) {
    const tx = client.transaction()
    for (const e of batch) {
      tx.createOrReplace({
        _id: `event-${e.id}`,
        _type: "gameEvent",
        title: e.title,
        date: e.date,
        location: e.location,
        organizers: e.organizers,
        deadline: e.deadline ?? null,
        registrationUrl: e.registrationUrl ?? null,
        status: e.status,
        description: e.description,
      })
    }
    await tx.commit()
  }
  console.log("✓ Events done")

  // Team members
  const allMembers = [
    ...leadership.map((m, i) => ({ ...m, role: "leadership" as const, order: i })),
    ...board.map((m, i) => ({ ...m, role: "board" as const, order: i })),
    ...scientists.map((m, i) => ({ ...m, role: "scientist" as const, order: i })),
  ]
  console.log(`Migrating ${allMembers.length} team members...`)
  const teamTx = client.transaction()
  for (const m of allMembers) {
    teamTx.createOrReplace({
      _id: `team-${slugify(m.name)}`,
      _type: "teamMember",
      name: m.name,
      role: m.role,
      jobTitle: m.title,
      institution: m.institution,
      url: (m as { url?: string }).url ?? null,
      order: m.order,
    })
  }
  await teamTx.commit()
  console.log("✓ Team done")

  // Fellows
  console.log(`Migrating ${fellows.length} fellows...`)
  const fellowChunks = chunk(fellows, 50)
  for (const batch of fellowChunks) {
    const tx = client.transaction()
    for (const f of batch) {
      tx.createOrReplace({
        _id: `fellow-${slugify(f.name)}`,
        _type: "fellow",
        name: f.name,
        institution: f.institution,
        url: (f as { url?: string }).url ?? null,
      })
    }
    await tx.commit()
  }
  console.log("✓ Fellows done")

  // About page singleton
  console.log("Migrating about page...")
  await client.createOrReplace({
    _id: "singleton-about-page",
    _type: "aboutPage",
    mainHeading: "About I4R",
    introParagraph:
      "The Institute for Replication (I4R) is an international organization dedicated to improving the credibility of science. We coordinate systematic reproductions and replications of important empirical research in the social sciences, with a focus on economics.",
    secondaryParagraph:
      "Founded with the conviction that transparent, reproducible research is essential for scientific progress, I4R brings together a global network of researchers committed to verifying and building upon existing findings.",
  })
  console.log("✓ About page done")

  // Blog posts
  console.log(`Migrating ${blogPosts.length} blog posts...`)
  const postChunks = chunk(blogPosts, 20)
  for (const batch of postChunks) {
    const tx = client.transaction()
    for (const p of batch) {
      tx.createOrReplace({
        _id: `post-${p.slug}`,
        _type: "blogPost",
        title: p.title,
        slug: { _type: "slug", current: p.slug },
        date: p.date,
        author: p.author,
        category: p.category,
        excerpt: p.excerpt,
        featuredImage: p.featuredImage ?? null,
        legacyContent: p.content,
        body: [],
      })
    }
    await tx.commit()
  }
  console.log("✓ Blog posts done")

  console.log("Migration complete!")
}

function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = []
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size))
  }
  return result
}

migrate().catch((err) => {
  console.error(err)
  process.exit(1)
})
