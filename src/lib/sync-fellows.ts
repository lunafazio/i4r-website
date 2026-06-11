import { createClient } from "@sanity/client"

// ── Types ────────────────────────────────────────────────────────────────────

interface SMQuestion {
  id: string
  headings: { heading: string }[]
}

interface SMPage {
  questions: SMQuestion[]
}

interface SMSurveyDetails {
  pages: SMPage[]
}

interface SMAnswer {
  text?: string
}

interface SMResponseQuestion {
  id: string
  answers: SMAnswer[]
}

interface SMResponsePage {
  questions: SMResponseQuestion[]
}

interface SMResponse {
  pages: SMResponsePage[]
}

interface SMBulkResponse {
  data: SMResponse[]
  links?: { next?: string }
}

interface FellowDoc {
  _id: string
  _type: "fellow"
  name: string
  institution?: string
  url?: string
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function safeId(name: string): string {
  const slug = slugify(name).replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 120)
  return `fellow-${slug}`
}

function matchesKeyword(heading: string, keywords: string[]): boolean {
  const h = heading.toLowerCase()
  return keywords.some((k) => h.includes(k))
}

// ── SurveyMonkey API ─────────────────────────────────────────────────────────

function smHeaders() {
  const token = process.env.SURVEYMONKEY_ACCESS_TOKEN
  if (!token) throw new Error("SURVEYMONKEY_ACCESS_TOKEN not set")
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
}

async function fetchSurveyQuestionMap(): Promise<{ nameId?: string; institutionId?: string; urlId?: string }> {
  const surveyId = process.env.SURVEYMONKEY_SURVEY_ID
  if (!surveyId) throw new Error("SURVEYMONKEY_SURVEY_ID not set")

  const res = await fetch(`https://api.surveymonkey.com/v3/surveys/${surveyId}/details`, {
    headers: smHeaders(),
  })
  if (!res.ok) throw new Error(`SurveyMonkey details failed: ${res.status}`)

  const data = (await res.json()) as SMSurveyDetails
  const questions = data.pages.flatMap((p) => p.questions)

  let nameId: string | undefined
  let institutionId: string | undefined
  let urlId: string | undefined

  for (const q of questions) {
    const heading = q.headings[0]?.heading ?? ""
    if (!nameId && matchesKeyword(heading, ["name"])) nameId = q.id
    else if (!institutionId && matchesKeyword(heading, ["institution", "affiliation", "university", "organization"])) institutionId = q.id
    else if (!urlId && matchesKeyword(heading, ["url", "website", "profile", "link"])) urlId = q.id
  }

  return { nameId, institutionId, urlId }
}

async function fetchAllResponses(): Promise<SMResponse[]> {
  const surveyId = process.env.SURVEYMONKEY_SURVEY_ID
  if (!surveyId) throw new Error("SURVEYMONKEY_SURVEY_ID not set")

  const responses: SMResponse[] = []
  let url: string | undefined = `https://api.surveymonkey.com/v3/surveys/${surveyId}/responses/bulk?per_page=100`

  while (url) {
    const res = await fetch(url, { headers: smHeaders() })
    if (!res.ok) throw new Error(`SurveyMonkey responses failed: ${res.status}`)
    const body = (await res.json()) as SMBulkResponse
    responses.push(...body.data)
    url = body.links?.next
  }

  return responses
}

function getAnswer(response: SMResponse, questionId: string): string | undefined {
  for (const page of response.pages) {
    for (const q of page.questions) {
      if (q.id === questionId) {
        return q.answers[0]?.text?.trim() || undefined
      }
    }
  }
  return undefined
}

// ── Sanity ───────────────────────────────────────────────────────────────────

function getWriteClient() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
  const token = process.env.SANITY_API_TOKEN

  if (!projectId) throw new Error("NEXT_PUBLIC_SANITY_PROJECT_ID not set")
  if (!token) throw new Error("SANITY_API_TOKEN not set")

  return createClient({ projectId, dataset, token, apiVersion: "2024-01-01", useCdn: false })
}

async function upsertFellows(docs: FellowDoc[]): Promise<number> {
  if (docs.length === 0) return 0
  const client = getWriteClient()
  let count = 0

  for (let i = 0; i < docs.length; i += 50) {
    const batch = docs.slice(i, i + 50)
    const tx = client.transaction()
    for (const doc of batch) {
      // createIfNotExists preserves manual edits to existing fellows
      tx.createIfNotExists(doc)
    }
    await tx.commit()
    count += batch.length
  }

  return count
}

// ── Main export ──────────────────────────────────────────────────────────────

export async function syncFellowsFromSurveyMonkey(): Promise<{ synced: number; skipped: number }> {
  const { nameId, institutionId, urlId } = await fetchSurveyQuestionMap()

  if (!nameId) throw new Error("Could not find a 'name' question in the survey")

  const responses = await fetchAllResponses()
  const docs: FellowDoc[] = []
  let skipped = 0

  for (const r of responses) {
    const name = getAnswer(r, nameId)
    if (!name) { skipped++; continue }

    const doc: FellowDoc = {
      _id: safeId(name),
      _type: "fellow",
      name,
    }

    if (institutionId) {
      const institution = getAnswer(r, institutionId)
      if (institution) doc.institution = institution
    }

    if (urlId) {
      const url = getAnswer(r, urlId)
      if (url?.startsWith("http")) doc.url = url
    }

    docs.push(doc)
  }

  const synced = await upsertFellows(docs)
  return { synced, skipped }
}
