/**
 * Downloads each blogPost.featuredImage URL and uploads to Sanity as an asset,
 * then patches the document to replace the URL string with an image reference.
 *
 * Idempotent: skips posts whose featuredImage is already an object (image ref),
 * null, or empty. Posts whose download fails are logged and left untouched.
 *
 * Run: SANITY_API_TOKEN=xxx bun scripts/migrate-cover-images-to-sanity.ts
 */
import { createClient } from "@sanity/client"
import path from "node:path"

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

interface PostRow {
  _id: string
  title: string
  featuredImage: unknown
}

async function main() {
  const posts = await client.fetch<PostRow[]>(
    `*[_type == "blogPost"]{ _id, title, featuredImage }`
  )

  console.log(`Found ${posts.length} blog posts`)

  let migrated = 0
  let skipped = 0
  let failed = 0

  for (const post of posts) {
    const fi = post.featuredImage

    if (!fi || typeof fi !== "string") {
      skipped++
      continue
    }

    try {
      console.log(`→ ${post.title}`)
      console.log(`   downloading ${fi}`)
      const res = await fetch(fi)
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)

      const contentType = res.headers.get("content-type") ?? "image/jpeg"
      const buffer = Buffer.from(await res.arrayBuffer())
      const filename = path.basename(new URL(fi).pathname) || "cover"

      const asset = await client.assets.upload("image", buffer, {
        filename,
        contentType,
      })

      await client
        .patch(post._id)
        .set({
          featuredImage: {
            _type: "image",
            asset: { _type: "reference", _ref: asset._id },
          },
        })
        .commit()

      console.log(`   ✓ uploaded as ${asset._id}`)
      migrated++
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      console.error(`   ✗ failed: ${msg}`)
      failed++
    }
  }

  console.log(`\nDone. migrated=${migrated} skipped=${skipped} failed=${failed}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
