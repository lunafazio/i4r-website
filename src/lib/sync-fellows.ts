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

// Some people answered the survey more than once under different spellings of
// their own name, which produces a separate document per spelling. The survey
// still contains those variants, so without this map the nightly cron would
// re-create the duplicates that the one-off catch-up merged. Keys are the
// duplicate document ids; values are the record to keep.
const ALIASES: Record<string, string> = {
  "fellow-david-a-reinstein": "fellow-david-reinstein",
  "fellow-david-nichols": "fellow-david-p-nichols",
  "fellow-ngozi-chioma-ewurum-phd": "fellow-ngozi-chioma-ewurum",
  "fellow-belay-moges": "fellow-belay-moges-weledmicheal",
  "fellow-belay-moges-weldemicheal": "fellow-belay-moges-weledmicheal",
}

function safeId(name: string): string {
  const slug = slugify(name).replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 120)
  return slug ? `fellow-${slug}` : ""
}

function matchesKeyword(heading: string, keywords: string[]): boolean {
  const h = heading.toLowerCase()
  return keywords.some((k) => h.includes(k))
}

// SurveyMonkey exports write a literal placeholder for an unanswered optional
// question. Treat those as empty rather than publishing them as content.
const EMPTY_ANSWERS = new Set(["not answered", "n/a", "na", "none", "-", ".", "n.a."])

function cleanAnswer(value: string | undefined): string | undefined {
  if (!value) return undefined
  const v = value.replace(/\u00a0/g, " ").replace(/\s{2,}/g, " ").trim()
  if (!v || EMPTY_ANSWERS.has(v.toLowerCase())) return undefined
  // Survey text is occasionally double-escaped on its way through the export.
  return v.replace(/&amp;amp;/g, "&").replace(/&amp;/g, "&")
}

const URLISH = /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/|$|\?|#)/i

// Fellows routinely type a bare domain ("lpbeland.com", "www.datanecon.org").
// The previous `url.startsWith("http")` check silently discarded every one of
// them, which is a large share of the roster. Add the scheme instead, and drop
// only values that genuinely are not URLs (an ORCID iD, an email, a lone ".").
function normalizeUrl(value: string | undefined): string | undefined {
  const v = cleanAnswer(value)
  if (!v) return undefined
  if (/^\d{4}-\d{4}-\d{4}-[\dX]{4}$/.test(v)) return undefined   // ORCID iD
  if (v.includes("@") && !/^https?:/i.test(v)) return undefined      // email
  const doubled = v.match(/^(https?:\/\/\S+?)\1+$/)               // pasted twice
  const candidate = doubled ? doubled[1] : v
  if (!URLISH.test(candidate)) return undefined
  if (/^https?:/i.test(candidate)) return candidate
  const [host, ...rest] = candidate.split("/")
  return `https://${host.toLowerCase()}${rest.length ? "/" + rest.join("/") : ""}`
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
    const h = heading.toLowerCase()
    // Order matters. The live name question reads "Display full name. As you
    // want it shown on your profile." — the word "profile" made the URL matcher
    // claim it, so the name and URL fields could silently swap. Claim the
    // display-name heading first, and never let the URL matcher take a heading
    // that is asking for a name.
    if (!nameId && h.includes("name") && (h.includes("display") || h.includes("full name"))) nameId = q.id
    else if (!institutionId && matchesKeyword(heading, ["institution", "affiliation", "university", "organization"])) institutionId = q.id
    else if (!urlId && !h.includes("name") && matchesKeyword(heading, ["url", "website", "profile", "link"])) urlId = q.id
    else if (!nameId && h.includes("name") && !h.includes("preferred")) nameId = q.id
  }

  // Log the resolved mapping: a silent mis-match here corrupts every record,
  // and the three SURVEYMONKEY_*_QUESTION_ID env vars exist to override it.
  console.log("[sync-fellows] question map", { nameId, institutionId, urlId })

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
      // createIfNotExists preserves manual edits to existing fellows — but on
      // its own it can never fill a field that was blank when the fellow was
      // first created, which is why every pre-existing fellow had no website.
      // setIfMissing closes that gap while still leaving any value a human has
      // already entered in the Studio untouched.
      tx.createIfNotExists(doc)
      const fill: Record<string, string> = {}
      if (doc.institution) fill.institution = doc.institution
      if (doc.url) fill.url = doc.url
      if (Object.keys(fill).length > 0) {
        tx.patch(doc._id, { setIfMissing: fill })
      }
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
    const name = cleanAnswer(getAnswer(r, nameId))
    if (!name || /test\s*user|automation/i.test(name)) { skipped++; continue }

    const rawId = safeId(name)
    if (!rawId) { skipped++; continue }
    const _id = ALIASES[rawId] ?? rawId
    const isAlias = _id !== rawId

    const doc: FellowDoc = {
      _id,
      _type: "fellow",
      // For a folded duplicate, keep the surviving record's name. `name` here is
      // the duplicate's spelling, and it is only used if the document has to be
      // created from scratch.
      name: isAlias ? (byId.get(_id)?.name ?? name) : name,
    }

    if (institutionId) {
      const institution = cleanAnswer(getAnswer(r, institutionId))
      if (institution) doc.institution = institution
    }

    if (urlId) {
      const url = normalizeUrl(getAnswer(r, urlId))
      if (url) doc.url = url
    }

    // Dedupe by _id: duplicate ids in one Sanity transaction error out, and
    // a later response for the same person should win.
    byId.set(doc._id, doc)
  }

  const synced = await upsertFellows([...byId.values()])
  return { synced, skipped }
}
