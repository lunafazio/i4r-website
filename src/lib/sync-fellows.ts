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
  return slug ? `fellow-${slug}` : ""
}

function matchesKeyword(heading: string, keywords: string[]): boolean {
  const h = heading.toLowerCase()
  return keywords.some((k) => h.includes(k))
}

// ── SurveyMonkey API ─────────────────────────────────────────────────────────

function smToken(): string {
  // Trim: env vars pasted into Vercel often carry a trailing newline/space,
  // which corrupts the Authorization header.
  const token = process.env.SURVEYMONKEY_ACCESS_TOKEN?.trim()
  if (!token) throw new Error("SURVEYMONKEY_ACCESS_TOKEN not set")
  return token
}

function smSurveyId(): string {
  // Trim and strip a pasted full URL down to the numeric survey id — a
  // malformed id (trailing newline, or the survey URL) is the usual cause of
  // a 400 from the details endpoint.
  const raw = process.env.SURVEYMONKEY_SURVEY_ID?.trim()
  if (!raw) throw new Error("SURVEYMONKEY_SURVEY_ID not set")
  const id = raw.match(/\d{5,}/)?.[0]
  if (!id) throw new Error(`SURVEYMONKEY_SURVEY_ID is not a numeric id: "${raw}"`)
  return id
}

// GET requests carry no body, so no Content-Type. Surfaces the response body
// so a 400/403 reports SurveyMonkey's actual error instead of a bare status.
async function smGet(url: string, what: string): Promise<unknown> {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${smToken()}` } })
  if (!res.ok) {
    const body = await res.text().catch(() => "")
    throw new Error(`SurveyMonkey ${what} failed: ${res.status} ${res.statusText} ${body}`.trim())
  }
  return res.json()
}

async function fetchSurveyQuestionMap(): Promise<{ nameId?: string; institutionId?: string; urlId?: string }> {
  const surveyId = smSurveyId()

  const data = (await smGet(
    `https://api.surveymonkey.com/v3/surveys/${surveyId}/details`,
    "details",
  )) as SMSurveyDetails

  const questions = data.pages.flatMap((p) => p.questions)

  let nameId: string | undefined
  let institutionId: string | undefined
  let urlId: string | undefined

  // Explicit overrides win when the survey wording defeats keyword detection.
  const envName = process.env.SURVEYMONKEY_NAME_QUESTION_ID?.trim()
  const envInstitution = process.env.SURVEYMONKEY_INSTITUTION_QUESTION_ID?.trim()
  const envUrl = process.env.SURVEYMONKEY_URL_QUESTION_ID?.trim()
  if (envName) nameId = envName
  if (envInstitution) institutionId = envInstitution
  if (envUrl) urlId = envUrl

  for (const q of questions) {
    const heading = q.headings[0]?.heading ?? ""
    // Check the specific categories before "name" so a heading like
    // "Institution name" is not claimed by the name matcher.
    if (!institutionId && matchesKeyword(heading, ["institution", "affiliation", "university", "organization"])) institutionId = q.id
    else if (!urlId && matchesKeyword(heading, ["url", "website", "profile", "link"])) urlId = q.id
    else if (!nameId && matchesKeyword(heading, ["name"])) nameId = q.id
  }

  return { nameId, institutionId, urlId }
}

async function fetchAllResponses(): Promise<SMResponse[]> {
  const surveyId = smSurveyId()

  const responses: SMResponse[] = []
  let url: string | undefined = `https://api.surveymonkey.com/v3/surveys/${surveyId}/responses/bulk?per_page=100`

  while (url) {
    const body = (await smGet(url, "responses")) as SMBulkResponse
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
  const byId = new Map<string, FellowDoc>()
  let skipped = 0

  for (const r of responses) {
    const name = getAnswer(r, nameId)
    if (!name) { skipped++; continue }

    const _id = safeId(name)
    if (!_id) { skipped++; continue }

    const doc: FellowDoc = {
      _id,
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

    // Dedupe by _id: duplicate ids in one Sanity transaction error out, and
    // a later response for the same person should win.
    byId.set(doc._id, doc)
  }

  const synced = await upsertFellows([...byId.values()])
  return { synced, skipped }
}
