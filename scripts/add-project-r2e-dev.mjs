// Adds the R2E-Dev project to Sanity as a DRAFT.
//
//   node scripts/add-project-r2e-dev.mjs
//
// Then open /studio → Project → "R2E-Dev: ..." → review → Publish.
// Nothing shows on /projects until it is published. Safe to re-run: it replaces
// the draft with this content, and never touches a published document.
// Source text: "R2E-Dev_I4R Homepage.docx" (Oct 2026).

import { createClient } from "@sanity/client"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const __dirname = dirname(fileURLToPath(import.meta.url))
const env = Object.fromEntries(
  readFileSync(join(__dirname, "..", ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=")
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")]
    })
)

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01",
  token: env.SANITY_API_TOKEN || env.sanity_token,
  useCdn: false,
})

// ── Portable Text helpers ────────────────────────────────────────────────────
let n = 0
const key = () => `r2e${(n++).toString(36)}`

/** Spans from ["plain", ["italic", "em"], ["bold", "strong"]] */
const spans = (parts) =>
  parts.map((p) => {
    const [text, mark] = Array.isArray(p) ? p : [p]
    return { _type: "span", _key: key(), text, marks: mark ? [mark] : [] }
  })

const block = (style, ...parts) => ({ _type: "block", _key: key(), style, markDefs: [], children: spans(parts) })
const p = (...parts) => block("normal", ...parts)
const h2 = (text) => block("h2", text)
const bullet = (...parts) => ({ ...block("normal", ...parts), listItem: "bullet", level: 1 })

// ── Content ──────────────────────────────────────────────────────────────────
const body = [
  p(
    "R2E-Dev systematically examines the reproducibility and robustness of 66 empirical studies from Development Economics published in the ",
    ["American Economic Review", "em"],
    ", ",
    ["American Economic Journal: Applied Economics", "em"],
    ", and ",
    ["Journal of Development Economics", "em"],
    ". Each study is assessed by an independent replication fellow following a common protocol."
  ),
  h2("Why does this matter?"),
  p(
    "Empirical results can depend on many reasonable analytical decisions. R2E-Dev asks how robust published findings are when these decisions are varied systematically, while deliberately restricting the analysis to conservative and defensible alternatives."
  ),
  h2("What we're doing"),
  p("For each study, replication fellows:"),
  bullet("Reproduce the original results computationally"),
  bullet("Audit the original code"),
  bullet("Conduct pre-specified, conservative robustness checks"),
  bullet("Document results in a standardized replication report"),
  p("All reports undergo review by the R2E-Dev core team and another replication fellow."),
  h2("What comes next"),
  p("The project will produce:"),
  bullet("66 individual replication reports, shared with original authors before publication"),
  bullet("A meta-paper synthesizing evidence on reproducibility and robustness across development economics"),
  p("The individual reports will be released gradually, with the meta-paper planned for the end of 2026."),
]

const doc = {
  _id: "drafts.project-r2e-dev",
  _type: "project",
  title: "R2E-Dev: Reproducibility and Robustness in Development Economics",
  slug: { _type: "slug", current: "r2e-dev" },
  date: "2026-10-07",
  author: "R2E-Dev core team",
  status: "ongoing",
  category: "Replication",
  excerpt:
    "A large-scale meta-replication of empirical research in development economics: 66 studies from the AER, AEJ: Applied and JDE, each reproduced and stress-tested by an independent replication fellow.",
  body,
}

const clash = await client.fetch(
  `*[_type == "project" && slug.current == "r2e-dev" && !(_id in ["project-r2e-dev", "drafts.project-r2e-dev"])][0]._id`
)
if (clash) {
  console.error(`A different project already uses the slug "r2e-dev" (${clash}). Nothing written.`)
  process.exit(1)
}

await client.createOrReplace(doc)
console.log("Draft saved: drafts.project-r2e-dev")
console.log("Next: open /studio → Project → R2E-Dev → review → Publish.")
console.log("Once published it appears at /projects and /projects/r2e-dev.")
