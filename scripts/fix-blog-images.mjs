// Replace wrong/blurry body images in specific posts with the correct WordPress
// Media Library originals, matched by position. Uploads a FRESH asset per image
// (no filename dedup) so the original importer's filename-collision bug — where
// generically named pastes like image.png/image.jpg collapsed onto one shared
// asset — cannot recur.
//
//   node scripts/fix-blog-images.mjs          # dry run (resolves + reports, no writes)
//   node scripts/fix-blog-images.mjs --apply  # upload originals + re-point blocks
//
// Needs Flywheel staging basic-auth creds (FLYWHEEL_USER / FLYWHEEL_PASS) in
// .env.local or the environment — the whole staging site is behind HTTP auth.
import { createClient } from "@sanity/client"
import { readFileSync } from "node:fs"
import { basename } from "node:path"

const APPLY = process.argv.includes("--apply")
const WP = "https://plain-meteor.flywheelstaging.com"

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8").split("\n")
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] })
)
const FLY_USER = process.env.FLYWHEEL_USER || env.FLYWHEEL_USER
const FLY_PASS = process.env.FLYWHEEL_PASS || env.FLYWHEEL_PASS
if (!FLY_USER || !FLY_PASS) {
  console.error("Missing FLYWHEEL_USER / FLYWHEEL_PASS (add to .env.local or env).")
  process.exit(1)
}
const wpAuth = { Authorization: "Basic " + Buffer.from(`${FLY_USER}:${FLY_PASS}`).toString("base64") }

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
  token: env.sanity_token || env.SANITY_API_TOKEN,
  useCdn: false,
})

// Posts whose body images are wrong (collision) and/or blurry. We replace ALL
// body images by position with their WordPress originals — making Sanity match
// WordPress and clearing any latent collisions in one pass.
const TARGET_SLUGS = [
  "the-reproducibility-gap-in-tropical-disease-research",
  "a-researchers-guide-to-replication-packages-episode-3",
  "the-citation-mills",
  "data-not-available-upon-request",
]

const stripQuery = (s) => (s || "").split("?")[0]

async function wpJson(path) {
  const res = await fetch(`${WP}${path}`, { headers: wpAuth })
  if (!res.ok) throw new Error(`WP ${path} → HTTP ${res.status}`)
  return res.json()
}

// Inline <img> in document order → { src, mediaId }
function extractImgs(html) {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => {
    const tag = m[0]
    return {
      src: tag.match(/\bsrc=["']([^"']+)["']/i)?.[1] || "",
      mediaId: tag.match(/wp-image-(\d+)/)?.[1] || null,
    }
  })
}

// Resolve an inline image to its full-resolution original URL + dims.
async function resolveOriginal(img) {
  if (img.mediaId) {
    const m = await wpJson(`/wp-json/wp/v2/media/${img.mediaId}?_fields=source_url,media_details`)
    return { url: m.source_url, dims: m.media_details ? `${m.media_details.width}x${m.media_details.height}` : "?" }
  }
  // fallback: strip WordPress -WxH resize suffix to reach the original
  const url = stripQuery(img.src).replace(/-\d+x\d+(\.[a-zA-Z]+)$/, "$1")
  return { url, dims: "?(no media id)" }
}

async function downloadAndUpload(url) {
  const res = await fetch(url, { headers: wpAuth })
  if (!res.ok) throw new Error(`download ${url} → HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const contentType = res.headers.get("content-type") || "image/jpeg"
  const filename = stripQuery(basename(new URL(url).pathname))
  const asset = await client.assets.upload("image", buf, { filename, contentType })
  return { asset, kb: Math.round(buf.length / 1024) }
}

let totalReplaced = 0
for (const slug of TARGET_SLUGS) {
  console.log(`\n=== ${slug} ===`)
  const posts = await wpJson(`/wp-json/wp/v2/posts?slug=${slug}`)
  const wpImgs = extractImgs(posts[0].content.rendered)

  const doc = await client.fetch(`*[_type=="blogPost" && slug.current==$slug][0]{ _id, body }`, { slug })
  if (!doc) { console.error(`  ✗ not in Sanity`); continue }
  const imgIdx = (doc.body || []).map((b, i) => (b._type === "image" ? i : -1)).filter((i) => i >= 0)

  if (imgIdx.length !== wpImgs.length) {
    console.error(`  ✗ count mismatch: Sanity ${imgIdx.length} body images vs WP ${wpImgs.length} — skipping for safety`)
    continue
  }

  const newBody = (doc.body || []).slice()
  for (let k = 0; k < wpImgs.length; k++) {
    const orig = await resolveOriginal(wpImgs[k])
    const bodyPos = imgIdx[k]
    const existing = newBody[bodyPos]
    if (!APPLY) {
      console.log(`  [block ${bodyPos}] ← ${stripQuery(basename(orig.url))} (${orig.dims})`)
      continue
    }
    const { asset, kb } = await downloadAndUpload(orig.url)
    newBody[bodyPos] = {
      ...existing,
      asset: { _type: "reference", _ref: asset._id },
    }
    console.log(`  [block ${bodyPos}] ← ${stripQuery(basename(orig.url))} (${orig.dims}, ${kb}kb) → ${asset._id}`)
    totalReplaced++
  }

  if (APPLY) {
    await client.patch(doc._id).set({ body: newBody }).commit()
    console.log(`  ✓ patched ${doc._id}`)
  }
}

console.log(APPLY ? `\nDone. Replaced ${totalReplaced} images.` : "\nDRY RUN — re-run with --apply to upload + re-point.")
