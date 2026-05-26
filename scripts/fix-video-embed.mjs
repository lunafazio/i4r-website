// Replace the bare-text YouTube URL paragraph in "Assessing Research Using Error
// Carry Forward" with a youtube embed block. Idempotent.
//
//   node scripts/fix-video-embed.mjs          # dry run
//   node scripts/fix-video-embed.mjs --apply  # write
import { createClient } from "@sanity/client"
import { readFileSync } from "node:fs"

const APPLY = process.argv.includes("--apply")
const env = Object.fromEntries(
  readFileSync(".env.local", "utf8").split("\n")
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
)
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
  token: env.sanity_token || env.SANITY_API_TOKEN,
  useCdn: false,
})

const SLUG = "assessing-research-using-error-carry-forward"
const doc = await client.fetch(`*[_type=="blogPost" && slug.current==$slug][0]{ _id, body }`, { slug: SLUG })
if (!doc) throw new Error(`post not found: ${SLUG}`)

if ((doc.body || []).some((b) => b._type === "youtube")) {
  console.log("Already has a youtube block — nothing to do.")
  process.exit(0)
}

const ptText = (b) => (b.children || []).map((c) => c.text || "").join("")
const idx = (doc.body || []).findIndex(
  (b) => b._type === "block" && /^\s*https?:\/\/(www\.)?(youtu\.be|youtube\.com)\//i.test(ptText(b))
)
if (idx === -1) throw new Error("could not find a bare YouTube URL paragraph")

const original = doc.body[idx]
const url = ptText(original).trim()
const newBody = doc.body.slice()
newBody[idx] = { _type: "youtube", _key: original._key, url }

console.log(`Block [${idx}] → youtube embed`)
console.log(`  url: ${url}`)
if (!APPLY) { console.log("\nDRY RUN — re-run with --apply to write."); process.exit(0) }

await client.patch(doc._id).set({ body: newBody }).commit()
console.log("✓ patched", doc._id)
