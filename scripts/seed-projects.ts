/**
 * Seed 3 new projects into Sanity.
 * Run: bun scripts/seed-projects.ts
 */
import { createClient } from "@sanity/client"
import { config } from "dotenv"

config({ path: ".env.local" })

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

type Block = {
  _type: "block"
  _key: string
  style: "normal" | "h2" | "h3" | "blockquote"
  markDefs: Array<{ _key: string; _type: "link"; href: string }>
  children: Array<{
    _type: "span"
    _key: string
    text: string
    marks: string[]
  }>
}

let keyCounter = 0
const k = () => `k${++keyCounter}`

function block(
  style: Block["style"],
  spans: Array<{ text: string; marks?: string[] }>,
  markDefs: Block["markDefs"] = [],
): Block {
  return {
    _type: "block",
    _key: k(),
    style,
    markDefs,
    children: spans.map((s) => ({
      _type: "span",
      _key: k(),
      text: s.text,
      marks: s.marks ?? [],
    })),
  }
}

function p(text: string): Block {
  return block("normal", [{ text }])
}

function h2(text: string): Block {
  return block("h2", [{ text }])
}

// Project 1: NHB Collaboration (Ongoing)
const nhbBody: Block[] = (() => {
  const linkKey1 = k()
  const linkKey2 = k()
  return [
    p(
      "At the Institute for Replication, our mission has always been simple: make reproduction and replication a normal, scalable part of scientific research.",
    ),
    p(
      "We are excited to highlight one of our most ambitious collaborations to date—our partnership with Nature Human Behaviour (NHB), a leading interdisciplinary journal published by Springer Nature. This collaboration represents a major step toward embedding reproducibility at the heart of top-tier scientific publishing.",
    ),
    h2("A first-of-its-kind initiative"),
    block(
      "normal",
      [
        {
          text: "In January 2024, I4R and NHB launched a large-scale initiative to reproduce and replicate research published in the journal. As outlined in the ",
        },
        { text: "joint announcement", marks: [linkKey1] },
        {
          text: ", the goal is straightforward but ambitious: to systematically verify and stress-test findings from papers published since 2023.",
        },
      ],
      [
        {
          _key: linkKey1,
          _type: "link",
          href: "https://www.nature.com/articles/s41562-024-01818-7",
        },
      ],
    ),
    block(
      "normal",
      [
        {
          text: "This is not just another replication effort. It is, as the publisher describes it, a ",
        },
        {
          text: "“first of its kind”",
          marks: [linkKey2],
        },
        {
          text: " initiative for a highly selective multidisciplinary journal.",
        },
      ],
      [
        {
          _key: linkKey2,
          _type: "link",
          href: "https://group.springernature.com/gp/group/media/press-releases/nhb-i4r-intiative/26649466",
        },
      ],
    ),
    h2("Why does this matter?"),
    p(
      "Because even in top journals, reproducibility and replication are rare. By embedding replication into the lifecycle of high-impact publications, this partnership helps shift the norm.",
    ),
    h2("What comes next"),
    p("The NHB–I4R initiative will generate:"),
    p("• 100 reproductions and replications of recent NHB papers"),
    p("• A meta-research paper synthesizing findings from the first phase of the project"),
    p("• Opportunities for standalone replication publications and post-publication commentary"),
    p(
      "Perhaps most importantly, it creates a blueprint for how journals and independent organizations can work together to institutionalize reproducibility.",
    ),
    h2("A call to the community"),
    p(
      "This effort is fundamentally collaborative. Researchers, students, and institutions were all invited to participate and we are now finalizing this project.",
    ),
    p("If science is to be cumulative, it must also be verifiable."),
    p("With this partnership, we are taking a concrete step toward that goal."),
  ]
})()

// Project 2: First Meta-Research Paper (Completed)
const metaBody: Block[] = (() => {
  const linkKey1 = k()
  return [
    p(
      "At the Institute for Replication, our mission has always been simple: make reproduction and replication a normal, scalable part of scientific research.",
    ),
    p(
      "Over the past few years, we have been working toward that goal by mass reproducing and replicating research across leading journals in economics, political science, and beyond. Through partnerships, Replication Games, and open calls, we have already reproduced hundreds of studies—focusing in particular on recent publications (typically 2022 onward), where results are most policy-relevant and where engagement with original authors is still active.",
    ),
    p(
      "This work is collaborative by design. We engage directly with authors, share findings, and encourage dialogue.",
    ),
    p(
      "Our first meta-research paper came out as a preprint back in early April 2024. All reproducers who contributed a reproducibility report were offered coauthorship. We are excited to share that this first meta-research paper synthesizing these efforts is now published in Nature.",
    ),
    h2("From individual reproductions/replications to a systematic evidence base"),
    p(
      "Until now, most discussions of reproducibility in economics and politics had relied on small samples of studies or one-off replication projects. Our goal was to move beyond that, with the objective to generate systematic evidence on reproducibility and robustness at scale.",
    ),
    p(
      "In this project, we reproduced and replicated claims from 110 papers published in leading economics and political science journals. Each study underwent structured computational reproducibility checks, as well as robustness and replication analyses conducted by independent research teams. The scale and coordination of this effort make it one of the most comprehensive examinations of reproducibility in the social sciences to date.",
    ),
    h2("What did we learn?"),
    p("The paper provides a rich set of findings about the state of reproducibility:"),
    p(
      "• Computational Reproducibility. Using a standardized scoring system, teams found substantial heterogeneity—from studies that could not be reproduced due to missing materials to those that were fully reproducible end-to-end. But overall, we find high rates of computational reproducibility, potentially due to the recency of the articles and our focus on leading journals.",
    ),
    p(
      "• Excluding minor issues (e.g., missing packages or broken file paths), about 25% of studies contain coding errors, with some papers having multiple errors.",
    ),
    p(
      "• Based on 5,511 re-analyses, the overall robustness rate is 70%. Robustness is higher when re-analyses introduce new data, and lower when they modify the sample or redefine the dependent variable.",
    ),
    p(
      "• Using a many-analysts approach with six independent teams, results show that more experienced replicators tend to find lower robustness, while data availability (including raw data and cleaning code) is not strongly associated with robustness.",
    ),
    p(
      "Taken together, the results reinforce a key message: reproducibility is not binary. It exists on a spectrum, and improving it requires attention to both technical practices and research design.",
    ),
    h2("What comes next"),
    p("This meta-study is only the beginning."),
    p("As I4R continues to expand its collaborations with journals and research communities, we aim to:"),
    p(
      "• Better understand the predictors of robustness and reproducibility, building on insights from large-scale meta-research.",
    ),
    p(
      "• Scale up to 500 reproduced studies by the end of 2026, significantly expanding the evidence base.",
    ),
    p(
      "• Deepen collaborations with leading journals such as Psychological Science to embed reproducibility into the publication process.",
    ),
    p("Reach out to us if you want to participate!"),
    h2("References"),
    p(
      "Preprint: Brodeur, A. et al. Mass Reproducibility and Replicability: A New Hope. I4R Discussion Paper No. 107.",
    ),
    block(
      "normal",
      [
        {
          text: "Article: Brodeur, A. et al. (2026). Reproducibility and robustness of economics and political science research. Nature. ",
        },
        {
          text: "https://www.nature.com/articles/s41586-026-10251-x",
          marks: [linkKey1],
        },
      ],
      [
        {
          _key: linkKey1,
          _type: "link",
          href: "https://www.nature.com/articles/s41586-026-10251-x",
        },
      ],
    ),
  ]
})()

// Project 3: Psychological Science Initiative (Ongoing)
const psychBody: Block[] = (() => {
  const linkKey1 = k()
  return [
    h2("A large-scale replication initiative in psychology"),
    block(
      "normal",
      [
        {
          text: "In 2023, I4R and Psychological Science launched a coordinated effort to reproduce and replicate published findings from the journal. As described in the ",
        },
        { text: "official announcement", marks: [linkKey1] },
        {
          text: ", the project brings together teams of PhD students and researchers—many through I4R’s Replication Games—to systematically revisit results from recently published papers.",
        },
      ],
      [
        {
          _key: linkKey1,
          _type: "link",
          href: "https://journals.sagepub.com/doi/pdf/10.1177/09567976231221573",
        },
      ],
    ),
    p(
      "The goal is both practical and ambitious: verify the computational reproducibility of results, check for coding error, deviations from preregistration and assess their robustness through reproducibility, at scale.",
    ),
    h2("Why does this matter?"),
    p(
      "Because even in disciplines that have led the way on open science, reproducibility remains limited relative to the volume of published research. By partnering directly with a leading journal, this initiative helps close that gap.",
    ),
    p(
      "It also creates a bridge between authors, journals, and independent reproducibility teams—turning what has often been an ad hoc process into a systematic one.",
    ),
    h2("What comes next"),
    p("The Psychological Science–I4R collaboration is designed to produce:"),
    p("• A large set of reproductions of recent articles"),
    p("• Structured evaluations of robustness across studies"),
    p("• Opportunities for PhD students and researchers to contribute to meta-scientific insights"),
    p("• A scalable model for journal–organization partnerships in psychology and beyond"),
    p(
      "Beyond the individual studies, the broader goal is to learn about reproducibility itself—what reproduces, what does not, and why.",
    ),
    h2("A call to the community"),
    p(
      "This effort is inherently collaborative. Researchers, PhD students, and institutions are all invited to participate—whether through Replication Games or by engaging directly with I4R.",
    ),
  ]
})()

const projects = [
  {
    _id: "project-nhb-collaboration",
    _type: "project",
    title: "I4R’s Collaboration with Nature Human Behaviour",
    slug: { _type: "slug", current: "nature-human-behaviour-collaboration" },
    date: "2024-01-15",
    author: "Institute for Replication",
    category: "Replication",
    status: "ongoing",
    excerpt:
      "A first-of-its-kind partnership with Nature Human Behaviour to reproduce and replicate 100 papers, embedding reproducibility into top-tier interdisciplinary publishing.",
    body: nhbBody,
  },
  {
    _id: "project-first-meta-research-paper",
    _type: "project",
    title: "I4R’s First Meta-Research Paper, Published in Nature",
    slug: { _type: "slug", current: "first-meta-research-paper-nature" },
    date: "2026-01-15",
    author: "Institute for Replication",
    category: "Replication",
    status: "completed",
    excerpt:
      "Reproductions and replications of 110 papers from leading economics and political science journals—the most comprehensive examination of reproducibility in the social sciences to date.",
    body: metaBody,
  },
  {
    _id: "project-psychological-science",
    _type: "project",
    title: "I4R × Psychological Science: A Large-Scale Replication Initiative",
    slug: { _type: "slug", current: "psychological-science-collaboration" },
    date: "2023-12-01",
    author: "Institute for Replication",
    category: "Replication",
    status: "ongoing",
    excerpt:
      "A coordinated effort with Psychological Science to systematically reproduce and replicate published findings, bringing together PhD students and researchers through I4R’s Replication Games.",
    body: psychBody,
  },
]

async function seed() {
  console.log(`Seeding ${projects.length} projects to ${projectId}/${dataset}...`)
  const tx = client.transaction()
  for (const proj of projects) {
    tx.createOrReplace(proj)
  }
  await tx.commit()
  console.log("Done. Created:")
  for (const p of projects) console.log(`  - ${p.title}`)
}

seed().catch((err) => {
  console.error("Seed failed:", err)
  process.exit(1)
})
