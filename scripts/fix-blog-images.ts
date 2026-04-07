/**
 * Fix blog images & remove duplicate WordPress-created posts in Sanity.
 *
 * What this does:
 * 1. Fetches all blogPost documents from Sanity
 * 2. Identifies WordPress-migration duplicates (IDs without hyphens in slug)
 * 3. Deletes duplicates
 * 4. Re-imports all posts from static data with correct featuredImage URLs
 *
 * Run: SANITY_API_TOKEN=xxx bun scripts/fix-blog-images.ts
 * Dry run: SANITY_API_TOKEN=xxx bun scripts/fix-blog-images.ts --dry-run
 */
import { createClient } from "@sanity/client"
import { blogPosts } from "../src/data/blog-posts"

const DRY_RUN = process.argv.includes("--dry-run")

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

async function fix() {
  // Step 1: Fetch all existing blog posts from Sanity
  const existing = await client.fetch<{ _id: string; title: string; featuredImage: string | null }[]>(
    `*[_type == "blogPost"] { _id, title, featuredImage }`
  )
  console.log(`Found ${existing.length} blog posts in Sanity`)

  // Step 2: Build set of canonical IDs (from static data migration)
  const canonicalIds = new Set(blogPosts.map((p) => `post-${p.slug}`))

  // Step 3: Find duplicates (posts whose ID is NOT in canonical set)
  const duplicates = existing.filter((doc) => !canonicalIds.has(doc._id))

  console.log(`Found ${duplicates.length} duplicate/WordPress-created posts to delete:`)
  for (const d of duplicates) {
    console.log(`  - ${d._id} (${d.title})`)
  }

  // Step 4: Delete duplicates
  if (duplicates.length > 0 && !DRY_RUN) {
    const tx = client.transaction()
    for (const d of duplicates) {
      tx.delete(d._id)
    }
    await tx.commit()
    console.log(`Deleted ${duplicates.length} duplicates`)
  } else if (DRY_RUN) {
    console.log("[DRY RUN] Would delete duplicates")
  }

  // Step 5: Re-import all posts with correct featuredImage
  console.log(`\nRe-importing ${blogPosts.length} posts with correct images...`)
  const chunks = chunk(blogPosts, 20)
  for (const batch of chunks) {
    if (DRY_RUN) {
      for (const p of batch) {
        const img = p.featuredImage || "(none)"
        console.log(`  ${p.slug} -> image: ${img}`)
      }
      continue
    }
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
        featuredImage: p.featuredImage || null,
        legacyContent: p.content,
        body: [],
      })
    }
    await tx.commit()
  }
  console.log(DRY_RUN ? "[DRY RUN] Would re-import posts" : "Re-import complete!")
}

function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = []
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size))
  }
  return result
}

fix().catch((err) => {
  console.error("Fix failed:", err)
  process.exit(1)
})
