/**
 * Fix Sanity data: team members (photos/URLs/test entries), event deduplication, missing reg URLs
 * Run: bun scripts/fix-sanity-data.ts
 */
import { createClient } from "@sanity/client"
import "dotenv/config"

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

// ─── Team member photo & profile URL data (from original site) ───

const teamUpdates: Record<string, { photo: string; url: string }> = {
  "team-abel-brodeur": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/abel-200x300.jpg",
    url: "https://sites.google.com/site/abelbrodeur/",
  },
  "team-j-rg-ankel-peters": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/Jorg-300x181.jpg",
    url: "https://www.rwi-essen.de/en/rwi/team/person/joerg-ankel-peters",
  },
  "team-alexandru-marcoci": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/alexandru-300x300.jpg",
    url: "http://alexandrumarcoci.com/",
  },
  "team-edward-miguel": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/edward-214x300.jpeg",
    url: "https://emiguel.econ.berkeley.edu/",
  },
  "team-mich-le-b-nuijten": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/michele-240x300.jpg",
    url: "https://mbnuijten.com/",
  },
  "team-bruno-barbarioli": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/bruno-225x300.jpeg",
    url: "https://scholar.google.com/citations?user=vXfPayYAAAAJ&hl=en",
  },
  "team-david-valenta": {
    photo: "https://i4replication.org/wp-content/uploads/2025/10/david_headshot-244x300.png",
    url: "https://valenta.dev/",
  },
  "team-derek-mikola": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/derek-255x300.jpg",
    url: "https://sites.google.com/view/derekmikola/",
  },
  "team-florian-neubauer": {
    photo: "https://i4replication.org/wp-content/uploads/2025/10/florian-260x300.jpg",
    url: "https://www.rwi-essen.de/en/rwi/team/person/florian-neubauer",
  },
  "team-ghina-abdul-baki": {
    photo: "https://i4replication.org/wp-content/uploads/2025/10/ghina-300x298.jpg",
    url: "https://scholar.google.com/citations?user=FDnBtmcAAAAJ&hl=en",
  },
  "team-gunther-bensch": {
    photo: "https://i4replication.org/wp-content/uploads/2025/10/Bensch_Gunter_0394_SL-300x197.jpg",
    url: "https://www.rwi-essen.de/en/rwi/team/person/gunther-bensch",
  },
  "team-juan-p-aparicio": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/juan-231x300.jpg",
    url: "https://www.posadaaparicio.com",
  },
  "team-julian-rose": {
    photo: "https://i4replication.org/wp-content/uploads/2025/10/Rose_Julian_0310_SL-300x190.jpg",
    url: "https://www.julianrose.de/",
  },
  "team-lenka-fiala": {
    photo: "https://i4replication.org/wp-content/uploads/2025/09/lenka-225x300.jpg",
    url: "https://www.lenkafiala.com/",
  },
}

// IDs to delete: test entries + Anna Dreber (not on source-of-truth site)
const teamIdsToDelete = [
  "a560dda3-5654-40dd-bc66-b91092631627", // Gini Sheja (test)
  "fec06255-a841-4505-8304-9f788ef2ab8e", // Test user
  "team-anna-dreber", // Not on original site
]

// ─── Event deduplication helpers ───

function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null
  // Fix known typo
  const fixed = dateStr.replace("20205", "2025")
  const d = new Date(fixed)
  return isNaN(d.getTime()) ? null : d
}

function toISODate(dateStr: string): string {
  const d = parseDate(dateStr)
  if (!d) return dateStr
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function datesClose(a: string, b: string, daysTolerance = 60): boolean {
  const da = parseDate(a)
  const db = parseDate(b)
  if (!da || !db) return false
  return Math.abs(da.getTime() - db.getTime()) < daysTolerance * 86400000
}

function normalizeTitle(t: string): string {
  return t
    .toLowerCase()
    .replace(/[''`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

// Registration URLs to ensure on upcoming events (from original site)
const registrationUrlFixes: Record<string, string> = {
  "event-vancouver-cea-2026":
    "https://www.surveymonkey.ca/r/Replication_Games_CEA_2026",
  "event-clermont-ferrand-2026":
    "https://www.surveymonkey.ca/r/F6XWX9F",
  "event-dublin-eea-2026":
    "https://www.surveymonkey.ca/r/Replication_Games_Dublin_EEA_2026",
}

// ─── Main ───

async function fix() {
  console.log("=== Fixing Sanity data ===\n")

  // 1. Fix team members
  console.log("--- Team Members ---")

  // Delete test entries
  console.log(`Deleting ${teamIdsToDelete.length} test/invalid entries...`)
  const deleteTx = client.transaction()
  for (const id of teamIdsToDelete) {
    deleteTx.delete(id)
  }
  await deleteTx.commit()
  console.log("✓ Deleted test entries\n")

  // Update photos and URLs
  console.log(`Updating ${Object.keys(teamUpdates).length} team members with photos & URLs...`)
  const teamTx = client.transaction()
  for (const [id, data] of Object.entries(teamUpdates)) {
    teamTx.patch(id, (p) => p.set({ photo: data.photo, url: data.url }))
  }
  await teamTx.commit()
  console.log("✓ Team members updated\n")

  // 2. Deduplicate events
  console.log("--- Events ---")
  interface SanityEvent {
    _id: string
    title: string
    date: string
    status: string
    registrationUrl: string | null
    description: string | null
    location: string | null
    organizers: string | null
    deadline: string | null
  }
  const allEvents = await client.fetch<SanityEvent[]>(
    `*[_type == "gameEvent"] { _id, title, date, status, registrationUrl, description, location, organizers, deadline }`
  )
  console.log(`Total events in Sanity: ${allEvents.length}`)

  // Group by normalized title
  const groups = new Map<string, SanityEvent[]>()
  for (const e of allEvents) {
    const key = normalizeTitle(e.title)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(e)
  }

  const toDelete: string[] = []
  const toUpdate: { id: string; fields: Record<string, unknown> }[] = []

  for (const [, events] of groups) {
    if (events.length < 2) continue

    // Sub-group by date proximity (within 60 days = same event)
    const clusters: SanityEvent[][] = []
    const assigned = new Set<string>()

    for (const e of events) {
      if (assigned.has(e._id)) continue
      const cluster = [e]
      assigned.add(e._id)
      for (const other of events) {
        if (assigned.has(other._id)) continue
        if (datesClose(e.date, other.date)) {
          cluster.push(other)
          assigned.add(other._id)
        }
      }
      clusters.push(cluster)
    }

    // For unassigned events (couldn't parse dates), try to match by year in ID
    for (const e of events) {
      if (!assigned.has(e._id)) {
        // Put in its own cluster
        clusters.push([e])
        assigned.add(e._id)
      }
    }

    for (const cluster of clusters) {
      if (cluster.length < 2) continue

      // Pick the best event to keep
      // Score: +3 for description, +2 for regUrl, +1 for human-readable date, +1 for location
      const scored = cluster.map((e) => {
        let score = 0
        if (e.description) score += 3
        if (e.registrationUrl) score += 2
        if (e.location) score += 1
        // Prefer year-based IDs (shorter, cleaner)
        if (e._id.match(/\d{4}$/) || e._id.match(/-\d+-\d{4}$/)) score += 1
        return { event: e, score }
      })
      scored.sort((a, b) => b.score - a.score)

      const keeper = scored[0].event
      const rest = scored.slice(1).map((s) => s.event)

      // Transfer regUrl to keeper if missing
      if (!keeper.registrationUrl) {
        const donorUrl = rest.find((e) => e.registrationUrl)?.registrationUrl
        if (donorUrl) {
          toUpdate.push({ id: keeper._id, fields: { registrationUrl: donorUrl } })
        }
      }

      // Transfer description to keeper if missing
      if (!keeper.description) {
        const donorDesc = rest.find((e) => e.description)?.description
        if (donorDesc) {
          toUpdate.push({ id: keeper._id, fields: { description: donorDesc } })
        }
      }

      for (const e of rest) {
        toDelete.push(e._id)
      }
    }
  }

  console.log(`Duplicate events to delete: ${toDelete.length}`)
  console.log(`Events to update (transfer data): ${toUpdate.length}`)

  // Apply updates
  if (toUpdate.length > 0) {
    const updateTx = client.transaction()
    for (const u of toUpdate) {
      updateTx.patch(u.id, (p) => p.set(u.fields))
    }
    await updateTx.commit()
    console.log("✓ Transferred data to keepers")
  }

  // Delete duplicates in batches
  if (toDelete.length > 0) {
    const batchSize = 50
    for (let i = 0; i < toDelete.length; i += batchSize) {
      const batch = toDelete.slice(i, i + batchSize)
      const delTx = client.transaction()
      for (const id of batch) {
        delTx.delete(id)
      }
      await delTx.commit()
      console.log(`  Deleted batch ${Math.floor(i / batchSize) + 1}`)
    }
    console.log("✓ Duplicates deleted")
  }

  // 3. Normalize dates to ISO format and fix registration URLs
  console.log("\nNormalizing dates and fixing registration URLs...")
  const remaining = await client.fetch<SanityEvent[]>(
    `*[_type == "gameEvent"] { _id, date, registrationUrl }`
  )

  const normTx = client.transaction()
  let normCount = 0
  for (const e of remaining) {
    const updates: Record<string, unknown> = {}

    // Normalize date
    const iso = toISODate(e.date)
    if (iso !== e.date) {
      updates.date = iso
    }

    // Fix missing registration URLs
    if (registrationUrlFixes[e._id] && !e.registrationUrl) {
      updates.registrationUrl = registrationUrlFixes[e._id]
    }

    if (Object.keys(updates).length > 0) {
      normTx.patch(e._id, (p) => p.set(updates))
      normCount++
    }
  }

  if (normCount > 0) {
    await normTx.commit()
    console.log(`✓ Normalized ${normCount} events`)
  }

  // Final count
  const finalCount = await client.fetch<number>(`count(*[_type == "gameEvent"])`)
  const teamCount = await client.fetch<number>(`count(*[_type == "teamMember"])`)
  console.log(`\n=== Done ===`)
  console.log(`Events: ${allEvents.length} → ${finalCount}`)
  console.log(`Team members: ${teamCount}`)
}

fix().catch((err) => {
  console.error("Migration failed:", err)
  process.exit(1)
})
