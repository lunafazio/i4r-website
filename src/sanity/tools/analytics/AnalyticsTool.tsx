"use client"

import { useCallback, useEffect, useState } from "react"
import { useClient } from "sanity"
import { Box, Button, Card, Container, Flex, Grid, Heading, Spinner, Stack, Text, TextInput } from "@sanity/ui"
import type { AnalyticsPayload } from "@/app/api/analytics/route"

/**
 * The shared key lives in a Sanity document whose id contains a dot.
 * Such documents are only readable by people logged in to Studio, never by the public.
 */
const SECRET_ID = "secrets.studioAnalytics"
const RANGES = [7, 30, 90] as const
const BAR = "var(--card-focus-ring-color, #2276fc)"

type Status =
  | { kind: "loading" }
  | { kind: "needs-key" }
  | { kind: "error"; message: string }
  | { kind: "ready"; data: AnalyticsPayload }

const fmt = (n: number) => n.toLocaleString("en-CA")

type Result = { requestId: string; status: Exclude<Status, { kind: "loading" }> }

export function AnalyticsTool() {
  const client = useClient({ apiVersion: "2024-01-01" })
  const [key, setKey] = useState<string | null | undefined>(undefined)
  const [range, setRange] = useState<number>(30)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)

  // 1. Read the shared key from Sanity.
  useEffect(() => {
    client
      .getDocument<{ key?: string }>(SECRET_ID)
      .then((doc) => setKey(doc?.key || null))
      .catch(() => setKey(null))
  }, [client])

  // 2. Fetch the numbers from our own API route whenever the key, range or retry changes.
  const requestId = `${key}|${range}|${attempt}`
  useEffect(() => {
    if (!key) return
    let cancelled = false
    const done = (status: Result["status"]) => {
      if (!cancelled) setResult({ requestId, status })
    }
    fetch(`/api/analytics?range=${range}`, { headers: { "x-analytics-key": key } })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}))
        if (res.status === 401) return done({ kind: "needs-key" })
        if (!res.ok) return done({ kind: "error", message: json.message || `Error ${res.status}` })
        done({ kind: "ready", data: json as AnalyticsPayload })
      })
      .catch((err) => done({ kind: "error", message: err instanceof Error ? err.message : "Could not load analytics" }))
    return () => {
      cancelled = true
    }
  }, [key, range, requestId])

  const status: Status =
    key === null
      ? { kind: "needs-key" }
      : !key || result?.requestId !== requestId
        ? { kind: "loading" }
        : result.status
  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  const saveKey = async (value: string) => {
    await client.createOrReplace({ _id: SECRET_ID, _type: "studioAnalyticsSecret", key: value.trim() })
    setKey(value.trim())
  }

  return (
    <Box padding={4} style={{ height: "100%", overflow: "auto" }}>
      <Container width={3}>
        <Stack space={5}>
          <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
            <Stack space={3}>
              <Heading size={3}>Website traffic</Heading>
              <Text muted size={1}>
                Visits to i4replication.org, from Vercel Web Analytics. Updates every ~10 minutes.
              </Text>
            </Stack>
            <Flex gap={2}>
              {RANGES.map((r) => (
                <Button
                  key={r}
                  text={`Last ${r} days`}
                  mode={r === range ? "default" : "ghost"}
                  tone={r === range ? "primary" : "default"}
                  onClick={() => setRange(r)}
                  fontSize={1}
                  padding={3}
                />
              ))}
            </Flex>
          </Flex>

          {status.kind === "loading" && (
            <Flex justify="center" padding={6}>
              <Spinner muted />
            </Flex>
          )}
          {status.kind === "needs-key" && <KeySetup onSave={saveKey} />}
          {status.kind === "error" && (
            <Card padding={4} radius={2} tone="critical" border>
              <Stack space={3}>
                <Text weight="semibold">Couldn&apos;t load analytics</Text>
                <Text size={1}>{status.message}</Text>
                <Box>
                  <Button text="Try again" mode="ghost" onClick={retry} fontSize={1} />
                </Box>
              </Stack>
            </Card>
          )}
          {status.kind === "ready" && <Dashboard data={status.data} />}
        </Stack>
      </Container>
    </Box>
  )
}

function KeySetup({ onSave }: { onSave: (value: string) => Promise<void> }) {
  const [value, setValue] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  return (
    <Card padding={4} radius={2} tone="caution" border>
      <Stack space={4}>
        <Text weight="semibold">One-time setup</Text>
        <Text size={1}>
          Paste the analytics key (the value of STUDIO_ANALYTICS_KEY in Vercel). This only needs to be done once, by
          someone with edit access, and everyone logged in to Studio will then see the numbers.
        </Text>
        <TextInput value={value} onChange={(e) => setValue(e.currentTarget.value)} placeholder="Analytics key" />
        {error && (
          <Text size={1} style={{ color: "var(--card-badge-critical-fg-color, #c00)" }}>
            {error}
          </Text>
        )}
        <Box>
          <Button
            text={saving ? "Saving…" : "Save key"}
            tone="primary"
            disabled={!value.trim() || saving}
            onClick={async () => {
              setSaving(true)
              setError(null)
              try {
                await onSave(value)
              } catch (err) {
                setError(err instanceof Error ? err.message : "Could not save the key")
              } finally {
                setSaving(false)
              }
            }}
          />
        </Box>
      </Stack>
    </Card>
  )
}

function Dashboard({ data }: { data: AnalyticsPayload }) {
  return (
    <Stack space={5}>
      <Grid columns={[1, 2]} gap={3}>
        <Stat label="Visitors" value={data.totals.visitors} />
        <Stat label="Page views" value={data.totals.pageviews} />
      </Grid>

      <Card padding={4} radius={2} border>
        <Stack space={4}>
          <Text weight="semibold">Page views per day</Text>
          <DailyChart daily={data.daily} />
        </Stack>
      </Card>

      <Grid columns={[1, 1, 2]} gap={3}>
        <TopList title="Top pages" rows={data.pages} />
        <TopList title="Where visitors come from" rows={data.referrers} emptyLabel="Direct / unknown" />
        <TopList title="Countries" rows={data.countries} />
        <TopList title="Devices" rows={data.devices} />
      </Grid>
    </Stack>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card padding={4} radius={2} border>
      <Stack space={3}>
        <Text size={1} muted>
          {label}
        </Text>
        <Heading size={4}>{fmt(value)}</Heading>
      </Stack>
    </Card>
  )
}

function DailyChart({ daily }: { daily: AnalyticsPayload["daily"] }) {
  if (daily.length === 0) {
    return (
      <Text size={1} muted>
        No visits recorded in this period yet.
      </Text>
    )
  }
  const max = Math.max(...daily.map((d) => d.pageviews), 1)
  const W = 720
  const H = 160
  const gap = 2
  const barW = Math.max((W - gap * (daily.length - 1)) / daily.length, 1)
  const label = (iso: string) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric" })

  return (
    <Stack space={2}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img" aria-label="Page views per day">
        <line x1={0} x2={W} y1={H - 0.5} y2={H - 0.5} stroke="var(--card-border-color, #ccc)" />
        {daily.map((d, i) => {
          const h = Math.max((d.pageviews / max) * (H - 8), d.pageviews > 0 ? 2 : 0)
          const x = i * (barW + gap)
          return (
            <g key={d.date}>
              {/* full-height invisible hit area so hovering is easy */}
              <rect x={x} y={0} width={barW} height={H} fill="transparent">
                <title>{`${label(d.date)}: ${fmt(d.pageviews)} page views, ${fmt(d.visitors)} visitors`}</title>
              </rect>
              <rect x={x} y={H - h} width={barW} height={h} rx={Math.min(3, barW / 2)} fill={BAR} pointerEvents="none" />
            </g>
          )
        })}
      </svg>
      <Flex justify="space-between">
        <Text size={0} muted>
          {label(daily[0].date)}
        </Text>
        <Text size={0} muted>
          Peak: {fmt(max)} / day
        </Text>
        <Text size={0} muted>
          {label(daily[daily.length - 1].date)}
        </Text>
      </Flex>
    </Stack>
  )
}

function TopList({
  title,
  rows,
  emptyLabel,
}: {
  title: string
  rows: AnalyticsPayload["pages"]
  emptyLabel?: string
}) {
  const max = Math.max(...rows.map((r) => r.pageviews), 1)
  return (
    <Card padding={4} radius={2} border>
      <Stack space={4}>
        <Flex justify="space-between">
          <Text weight="semibold">{title}</Text>
          <Text size={1} muted>
            Page views
          </Text>
        </Flex>
        {rows.length === 0 ? (
          <Text size={1} muted>
            No data yet.
          </Text>
        ) : (
          <Stack space={3}>
            {rows.map((r) => (
              <Stack key={r.label} space={2}>
                <Flex justify="space-between" gap={3}>
                  <Text size={1} textOverflow="ellipsis" title={r.label}>
                    {r.label === "(none)" && emptyLabel ? emptyLabel : r.label}
                  </Text>
                  <Text size={1} muted>
                    {fmt(r.pageviews)}
                  </Text>
                </Flex>
                <div style={{ height: 4, borderRadius: 2, background: "var(--card-border-color, #eee)" }}>
                  <div style={{ width: `${(r.pageviews / max) * 100}%`, height: "100%", borderRadius: 2, background: BAR }} />
                </div>
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>
    </Card>
  )
}
