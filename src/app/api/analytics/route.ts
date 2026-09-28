import { type NextRequest, NextResponse } from "next/server"

/**
 * Traffic numbers for the "Analytics" tab in Sanity Studio.
 *
 * Reads aggregated data from the Vercel Web Analytics API and returns it in
 * one small JSON payload. Only callers that send the shared Studio key
 * (x-analytics-key) get an answer, so the public can't read the data.
 *
 * Environment variables (set in Vercel → Project → Settings → Environment Variables):
 *   VERCEL_ANALYTICS_TOKEN  – a Vercel access token (required)
 *   STUDIO_ANALYTICS_KEY    – any long random string; the same value is saved once in Studio (required)
 *   VERCEL_ANALYTICS_PROJECT – project id or name (optional, defaults to "website")
 *   VERCEL_ANALYTICS_TEAM    – team slug (optional, defaults to "i4rs-projects")
 */

export const dynamic = "force-dynamic"

const API = "https://api.vercel.com/v1/query/web-analytics/visits/aggregate"
const RANGES = [7, 30, 90] as const
const CACHE_SECONDS = 600

type Row = Record<string, string | number | null> & { pageviews: number; visitors: number }

export type AnalyticsPayload = {
  range: number
  since: string
  until: string
  totals: { pageviews: number; visitors: number }
  daily: { date: string; pageviews: number; visitors: number }[]
  pages: { label: string; pageviews: number; visitors: number }[]
  referrers: { label: string; pageviews: number; visitors: number }[]
  countries: { label: string; pageviews: number; visitors: number }[]
  devices: { label: string; pageviews: number; visitors: number }[]
}

function isoDay(d: Date) {
  return d.toISOString().slice(0, 10)
}

/** The dimension value of a row = its one key that isn't a metric. */
function labelOf(row: Row, dimension: string) {
  const value = row[dimension] ?? Object.entries(row).find(([k]) => k !== "pageviews" && k !== "visitors")?.[1]
  return value === null || value === undefined || value === "" ? "(none)" : String(value)
}

async function query(params: Record<string, string>): Promise<Row[]> {
  const url = new URL(API)
  url.searchParams.set("projectId", process.env.VERCEL_ANALYTICS_PROJECT || "website")
  url.searchParams.set("slug", process.env.VERCEL_ANALYTICS_TEAM || "i4rs-projects")
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.VERCEL_ANALYTICS_TOKEN}` },
    next: { revalidate: CACHE_SECONDS },
  })
  if (!res.ok) {
    const body = await res.text().catch(() => "")
    throw new Error(`Vercel API ${res.status} for by=${params.by}: ${body.slice(0, 300)}`)
  }
  const json = (await res.json()) as { data?: Row[] }
  return Array.isArray(json.data) ? json.data : []
}

export async function GET(req: NextRequest) {
  const expected = process.env.STUDIO_ANALYTICS_KEY
  if (!expected || !process.env.VERCEL_ANALYTICS_TOKEN) {
    return NextResponse.json(
      { message: "Analytics isn't configured yet: VERCEL_ANALYTICS_TOKEN and STUDIO_ANALYTICS_KEY must be set in Vercel." },
      { status: 503 },
    )
  }
  if (req.headers.get("x-analytics-key") !== expected) {
    return NextResponse.json({ message: "Invalid analytics key" }, { status: 401 })
  }

  const requested = Number(req.nextUrl.searchParams.get("range"))
  const range = (RANGES as readonly number[]).includes(requested) ? requested : 30

  const until = new Date()
  const since = new Date(until.getTime() - (range - 1) * 24 * 60 * 60 * 1000)
  const window = { since: isoDay(since), until: isoDay(until) }

  try {
    const [totalRows, dayRows, pageRows, refRows, countryRows, deviceRows] = await Promise.all([
      // Grouping by environment (production only by default) gives one row = the true totals,
      // including unique visitors (summing daily visitors would double-count).
      query({ ...window, by: "environment", limit: "1" }),
      query({ ...window, by: "day", limit: "100" }),
      query({ ...window, by: "requestPath", limit: "10" }),
      query({ ...window, by: "referrerHostname", limit: "10" }),
      query({ ...window, by: "country", limit: "10" }),
      query({ ...window, by: "deviceType", limit: "5" }),
    ])

    const list = (rows: Row[], dim: string) =>
      rows
        .map((r) => ({ label: labelOf(r, dim), pageviews: Number(r.pageviews) || 0, visitors: Number(r.visitors) || 0 }))
        .sort((a, b) => b.pageviews - a.pageviews)

    const payload: AnalyticsPayload = {
      range,
      ...window,
      totals: {
        pageviews: Number(totalRows[0]?.pageviews) || 0,
        visitors: Number(totalRows[0]?.visitors) || 0,
      },
      daily: dayRows
        .map((r) => ({
          date: labelOf(r, "day").slice(0, 10),
          pageviews: Number(r.pageviews) || 0,
          visitors: Number(r.visitors) || 0,
        }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      pages: list(pageRows, "requestPath"),
      referrers: list(refRows, "referrerHostname"),
      countries: list(countryRows, "country"),
      devices: list(deviceRows, "deviceType"),
    }

    return NextResponse.json(payload, { headers: { "Cache-Control": "private, no-store" } })
  } catch (err) {
    console.error("[analytics]", err)
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ message }, { status: 502 })
  }
}
