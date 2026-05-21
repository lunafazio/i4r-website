// Import WordPress XML export into Sanity blogPost docs.
//
// Usage:
//   node scripts/import-wordpress.mjs                # dry run (no writes)
//   node scripts/import-wordpress.mjs --apply        # actually upload assets + upsert docs
//
// Credentials (Flywheel basic auth) read from FLYWHEEL_USER / FLYWHEEL_PASS env vars.
// Sanity token read from .env.local (sanity_token or SANITY_API_TOKEN).
//
// Behavior:
// - Parses ./wordpress_export.xml (posts + attachments) and the secondary "i4replication WordPress Export May 21 2026.xml" (extra attachment metadata).
// - For every image referenced (featured + inline): first tries to reuse an existing Sanity asset by filename match (strips WordPress -WxH size suffix); otherwise downloads from Flywheel and uploads to Sanity.
// - Converts Gutenberg HTML to Portable Text via @sanity/block-tools, replacing <img> with Sanity image blocks.
// - Skips any post whose slug already exists in Sanity (per user instruction: do not overwrite).
// - Doc IDs follow the existing pattern: `post-<slug>`.

import { createClient } from "@sanity/client"
import { htmlToBlocks } from "@sanity/block-tools"
import { Schema } from "@sanity/schema"
import { XMLParser } from "fast-xml-parser"
import { JSDOM } from "jsdom"
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join, basename } from "node:path"
import { decode as decodeEntities } from "html-entities"

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, "..")
const APPLY = process.argv.includes("--apply")
const CACHE_PATH = join(ROOT, ".wp-import-cache.json")

// ---------- env ----------
const env = Object.fromEntries(
  readFileSync(join(ROOT, ".env.local"), "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=")
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()]
    })
)

const FLYWHEEL_USER = process.env.FLYWHEEL_USER
const FLYWHEEL_PASS = process.env.FLYWHEEL_PASS
if (!FLYWHEEL_USER || !FLYWHEEL_PASS) {
  console.error("Missing FLYWHEEL_USER / FLYWHEEL_PASS env vars")
  process.exit(1)
}

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
  token: env.sanity_token || env.SANITY_API_TOKEN,
  useCdn: false,
})

// ---------- block content schema (mirrors src/sanity/schemas/blogPost.ts body field) ----------
const sanitySchema = Schema.compile({
  name: "wpImport",
  types: [
    {
      type: "object",
      name: "blogPost",
      fields: [
        {
          title: "Body",
          name: "body",
          type: "array",
          of: [
            { type: "block" },
            {
              type: "image",
              options: { hotspot: true },
              fields: [{ name: "alt", type: "string", title: "Alt text" }],
            },
          ],
        },
      ],
    },
  ],
})
const blockContentType = sanitySchema
  .get("blogPost")
  .fields.find((f) => f.name === "body").type

// ---------- helpers ----------

// "https://.../wp-content/uploads/2025/10/op-1024x162.png" → "op.png"
// Strips WordPress's resize suffix (-WxH) and -scaled to match against existing Sanity assets.
function normalizeFilename(urlOrFilename) {
  let fname = decodeURIComponent(basename(urlOrFilename).split("?")[0])
  const ext = fname.match(/\.[a-zA-Z0-9]+$/)?.[0] ?? ""
  let stem = ext ? fname.slice(0, -ext.length) : fname
  // Apply twice to handle -scaled-1024x768 in either order.
  for (let i = 0; i < 2; i++) {
    stem = stem.replace(/-\d+x\d+$/, "")
    stem = stem.replace(/-scaled$/, "")
  }
  return stem + ext
}

// Sanitize WP slug: URL-decode (slugs like %f0%9f%a7%a0-… contain emoji), drop non-[a-z0-9-],
// collapse hyphens. Only strip trailing -N if the post was previously trashed (the -N is then
// a WordPress duplicate marker, not meaningful).
function cleanSlug(wpSlug, isTrashedRepost) {
  let s = decodeURIComponent(wpSlug)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
  if (isTrashedRepost) s = s.replace(/-\d+$/, "")
  return s
}

function cdata(node) {
  if (node == null) return ""
  if (Array.isArray(node)) return node.map(cdata).join("")
  if (typeof node === "string") return node
  if (typeof node === "object" && "#text" in node) return cdata(node["#text"])
  if (typeof node === "object") return ""
  return String(node)
}

function categoryLabel(itemCategory) {
  // item.category can be single object or array; the schema enum we map to
  const allowed = new Set(["Discussion Papers", "Funding", "I4R Publication", "News", "Publishing", "Replication Games", "Research"])
  const arr = Array.isArray(itemCategory) ? itemCategory : itemCategory ? [itemCategory] : []
  for (const c of arr) {
    if (c?.["@_domain"] !== "category") continue
    const name = cdata(c)
    if (allowed.has(name)) return name
  }
  return undefined
}

function paragraphsFromHtml(html, max = 280) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  const decoded = decodeEntities(text)
  return decoded.length > max ? decoded.slice(0, max - 1).trimEnd() + "…" : decoded
}

// ---------- parse XMLs ----------
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  cdataPropName: "#text",
  textNodeName: "#text",
  parseAttributeValue: false,
  trimValues: true,
})

function loadXml(path) {
  const xml = readFileSync(path, "utf8")
  return parser.parse(xml).rss.channel
}

const mainChannel = loadXml(join(ROOT, "wordpress_export.xml"))
const mediaChannel = loadXml(join(ROOT, "i4replication WordPress Export May 21 2026.xml"))

const allItems = [
  ...(Array.isArray(mainChannel.item) ? mainChannel.item : [mainChannel.item]),
  ...(Array.isArray(mediaChannel.item) ? mediaChannel.item : [mediaChannel.item]),
].filter(Boolean)

// authors: login → display name
const authorMap = {}
for (const ch of [mainChannel, mediaChannel]) {
  const authors = Array.isArray(ch["wp:author"]) ? ch["wp:author"] : ch["wp:author"] ? [ch["wp:author"]] : []
  for (const a of authors) {
    authorMap[cdata(a["wp:author_login"])] = cdata(a["wp:author_display_name"])
  }
}

// build attachment map: post_id → { url, alt }
const attachments = {}
for (const item of allItems) {
  if (cdata(item["wp:post_type"]) !== "attachment") continue
  const id = String(cdata(item["wp:post_id"]))
  const url = cdata(item["wp:attachment_url"])
  if (!url) continue
  // alt text lives in postmeta under _wp_attachment_image_alt
  const metas = Array.isArray(item["wp:postmeta"]) ? item["wp:postmeta"] : item["wp:postmeta"] ? [item["wp:postmeta"]] : []
  const alt = cdata(metas.find((m) => cdata(m["wp:meta_key"]) === "_wp_attachment_image_alt")?.["wp:meta_value"]) || ""
  attachments[id] = { url, alt, filename: normalizeFilename(url) }
}

// extract posts
const posts = []
for (const item of allItems) {
  if (cdata(item["wp:post_type"]) !== "post") continue
  if (cdata(item["wp:status"]) !== "publish") continue
  const metas = Array.isArray(item["wp:postmeta"]) ? item["wp:postmeta"] : item["wp:postmeta"] ? [item["wp:postmeta"]] : []
  const thumbId = cdata(metas.find((m) => cdata(m["wp:meta_key"]) === "_thumbnail_id")?.["wp:meta_value"])
  const isTrashedRepost = metas.some(
    (m) => cdata(m["wp:meta_key"]) === "_wp_old_slug" && cdata(m["wp:meta_value"]).endsWith("__trashed")
  )
  const post = {
    wpId: String(cdata(item["wp:post_id"])),
    title: decodeEntities(cdata(item.title)),
    slug: cleanSlug(cdata(item["wp:post_name"]), isTrashedRepost),
    date: cdata(item["wp:post_date"]).slice(0, 10),
    authorLogin: cdata(item["dc:creator"]),
    category: categoryLabel(item.category),
    excerpt: decodeEntities(cdata(item["excerpt:encoded"])),
    contentHtml: cdata(item["content:encoded"]),
    thumbId,
  }
  post.author = authorMap[post.authorLogin] || post.authorLogin
  if (!post.excerpt) post.excerpt = paragraphsFromHtml(post.contentHtml)
  posts.push(post)
}

console.log(`Parsed ${posts.length} published posts and ${Object.keys(attachments).length} attachments.\n`)

// detect slug collisions within the import set
const slugCounts = {}
for (const p of posts) slugCounts[p.slug] = (slugCounts[p.slug] || 0) + 1
const dupes = Object.entries(slugCounts).filter(([, n]) => n > 1)
if (dupes.length) {
  console.error("Slug collisions in import set:")
  for (const [s, n] of dupes) console.error(`  - ${s}  (${n} posts)`)
  console.error("Aborting before resolving images — fix slug generation first.")
  process.exit(1)
}

// ---------- existing Sanity state ----------
const existingPosts = await client.fetch(
  `*[_type=="blogPost"]{ _id, "slug": slug.current, "hasBody": defined(body) && count(body) > 0 }`
)
// Protect any doc this script didn't create (its IDs are always `post-<slug>`).
// User-authored docs use Sanity UUIDs, so they're preserved across re-runs.
const protectedSlugs = new Set(
  existingPosts.filter((p) => !p._id.replace(/^drafts\./, "").startsWith("post-")).map((p) => p.slug)
)

const sanityAssets = await client.fetch(`*[_type=="sanity.imageAsset"]{ _id, originalFilename }`)
const sanityAssetByFilename = {}
for (const a of sanityAssets) {
  if (!a.originalFilename) continue
  sanityAssetByFilename[normalizeFilename(a.originalFilename)] = a._id
}

// ---------- gather image URLs to resolve ----------
function extractImgSrcs(html) {
  const out = []
  const re = /<img[^>]+src=["']([^"']+)["']/g
  let m
  while ((m = re.exec(html))) out.push(m[1])
  return out
}

const neededUrls = new Set()
for (const p of posts) {
  if (p.thumbId && attachments[p.thumbId]) neededUrls.add(attachments[p.thumbId].url)
  for (const src of extractImgSrcs(p.contentHtml)) neededUrls.add(src)
}

// ---------- image cache (so re-runs don't re-upload) ----------
const cache = existsSync(CACHE_PATH) ? JSON.parse(readFileSync(CACHE_PATH, "utf8")) : { urlToAssetId: {} }

// Resolve every image URL → Sanity asset _id. Returns { resolved: {url→id}, viaSanity, viaUpload, missing }
async function resolveImages() {
  const resolved = {}
  let viaSanity = 0
  let viaCache = 0
  let viaUpload = 0
  let missing = []

  for (const url of neededUrls) {
    if (cache.urlToAssetId[url]) {
      resolved[url] = cache.urlToAssetId[url]
      viaCache++
      continue
    }
    const fname = normalizeFilename(url)
    if (sanityAssetByFilename[fname]) {
      resolved[url] = sanityAssetByFilename[fname]
      cache.urlToAssetId[url] = resolved[url]
      viaSanity++
      continue
    }
    if (!APPLY) {
      missing.push({ url, fname })
      continue
    }
    // fetch via Flywheel
    const res = await fetch(url, {
      headers: { Authorization: "Basic " + Buffer.from(`${FLYWHEEL_USER}:${FLYWHEEL_PASS}`).toString("base64") },
    })
    if (!res.ok) {
      console.error(`  ✗ fetch failed (${res.status}): ${url}`)
      missing.push({ url, fname, status: res.status })
      continue
    }
    const buf = Buffer.from(await res.arrayBuffer())
    const asset = await client.assets.upload("image", buf, { filename: fname })
    resolved[url] = asset._id
    cache.urlToAssetId[url] = asset._id
    sanityAssetByFilename[fname] = asset._id
    viaUpload++
    console.log(`  ↑ uploaded ${fname}  (${(buf.length / 1024) | 0}kb)  → ${asset._id}`)
  }
  return { resolved, viaSanity, viaCache, viaUpload, missing }
}

console.log(`Resolving ${neededUrls.size} unique image URLs…`)
const imageResult = await resolveImages()
console.log(`  via existing Sanity asset (filename match): ${imageResult.viaSanity}`)
console.log(`  via cache:                                  ${imageResult.viaCache}`)
console.log(`  uploaded from Flywheel:                     ${imageResult.viaUpload}`)
console.log(`  missing (dry-run or fetch failed):          ${imageResult.missing.length}`)
if (imageResult.missing.length) {
  console.log("\n  missing image details:")
  for (const m of imageResult.missing) console.log(`    - ${m.fname}  ${m.status ? `[HTTP ${m.status}]` : ""}  ${m.url}`)
}
if (APPLY) writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2))

// ---------- HTML → Portable Text per post ----------
function convertPost(p) {
  const html = p.contentHtml.trim()
  if (!html) return []
  const blocks = htmlToBlocks(html, blockContentType, {
    parseHtml: (h) => new JSDOM(h).window.document,
    rules: [
      {
        deserialize(el, _next, createBlock) {
          if (el.nodeType !== 1) return undefined
          const tag = el.tagName?.toLowerCase()
          // <figure class="wp-block-image"><img …></figure> — unwrap to the inner img
          if (tag === "figure") {
            const img = el.querySelector("img")
            if (!img) return undefined
            return deserializeImg(img, createBlock)
          }
          if (tag === "img") return deserializeImg(el, createBlock)
          return undefined
        },
      },
    ],
  })
  return blocks
}

function deserializeImg(img, createBlock) {
  const src = img.getAttribute("src") || ""
  const alt = img.getAttribute("alt") || ""
  const assetId = imageResult.resolved[src]
  if (!assetId) return undefined // unresolved → block-tools drops it; we'll warn separately
  return createBlock({
    _type: "image",
    asset: { _type: "reference", _ref: assetId },
    alt,
  })
}

// ---------- build doc records ----------
const docs = []
const skipped = []
for (const p of posts) {
  if (protectedSlugs.has(p.slug)) {
    skipped.push({ slug: p.slug, reason: "exists as user-authored doc (non-import _id)" })
    continue
  }
  const inlineSrcs = extractImgSrcs(p.contentHtml)
  const unresolvedInline = inlineSrcs.filter((s) => !imageResult.resolved[s])
  const featuredAssetId = p.thumbId && attachments[p.thumbId] ? imageResult.resolved[attachments[p.thumbId].url] : undefined
  const body = convertPost(p)
  const doc = {
    _id: `post-${p.slug}`,
    _type: "blogPost",
    title: p.title,
    slug: { _type: "slug", current: p.slug },
    date: p.date,
    author: p.author,
    category: p.category,
    excerpt: p.excerpt,
    body,
  }
  if (featuredAssetId) {
    const featuredAlt = attachments[p.thumbId]?.alt || p.title
    doc.featuredImage = {
      _type: "image",
      asset: { _type: "reference", _ref: featuredAssetId },
      alt: featuredAlt,
    }
  }
  docs.push({ doc, p, inlineSrcs, unresolvedInline, featuredAssetId })
}

console.log(`\nPosts to import: ${docs.length}`)
console.log(`Posts skipped (slug already in Sanity): ${skipped.length}`)
if (skipped.length) for (const s of skipped) console.log(`  - ${s.slug}  (${s.reason})`)

console.log("\nPer-post summary:")
for (const { doc, p, inlineSrcs, unresolvedInline, featuredAssetId } of docs) {
  const flag = unresolvedInline.length ? `  ⚠ ${unresolvedInline.length}/${inlineSrcs.length} inline images unresolved` : ""
  const feat = featuredAssetId ? "✓" : "—"
  console.log(`  [feat:${feat}] ${doc.slug.current}  blocks=${doc.body.length}  inlineImgs=${inlineSrcs.length}${flag}`)
}

if (!APPLY) {
  console.log("\nDRY RUN — no changes written. Re-run with --apply to upsert posts to Sanity.")
  process.exit(0)
}

// ---------- apply ----------
console.log("\nApplying…")
let created = 0
let failed = 0
for (const { doc } of docs) {
  try {
    await client.createOrReplace(doc)
    created++
    console.log(`  ✓ ${doc._id}`)
  } catch (err) {
    failed++
    console.error(`  ✗ ${doc._id}  →  ${err.message}`)
  }
}
console.log(`\nCreated/replaced: ${created}, failed: ${failed}`)
