"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { Tabs } from "@/components/ui/tabs"
import { EventCard } from "@/components/games/event-card"
import { GameEvent } from "@/types"

export function GamesPageClient({ events }: { events: GameEvent[] }) {
  const [tab, setTab] = useState("Upcoming")

  const upcoming = useMemo(
    () => events.filter((e) => e.status === "upcoming").sort((a, b) => a.date.localeCompare(b.date)),
    [events]
  )
  const past = useMemo(
    () => events.filter((e) => e.status === "past").sort((a, b) => b.date.localeCompare(a.date)),
    [events]
  )
  const displayed = tab === "Upcoming" ? upcoming : past

  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>Games & Events</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Replication games bring researchers together to reproduce and replicate influential
          studies. Join an upcoming event or browse our track record.
        </p>
      </Section>

      <Section>
        <div className="mb-8">
          <Tabs tabs={["Upcoming", "Past"]} active={tab} onChange={setTab} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayed.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
        {displayed.length === 0 && (
          <p className="text-center text-muted py-12">No {tab.toLowerCase()} events at this time.</p>
        )}
      </Section>
    </>
  )
}
