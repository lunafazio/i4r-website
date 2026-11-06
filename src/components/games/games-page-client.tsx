"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { Tabs } from "@/components/ui/tabs"
import { EventCard } from "@/components/games/event-card"
import { GameEvent } from "@/types"

const PER_PAGE = 6

export function GamesPageClient({ events }: { events: GameEvent[] }) {
  const [tab, setTab] = useState("Upcoming")
  const [visibleCount, setVisibleCount] = useState(PER_PAGE)

  const startOfToday = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])
  const isPast = (e: GameEvent) => {
    const d = new Date(e.date)
    return !isNaN(d.getTime()) && d < startOfToday
  }

  const upcoming = useMemo(
    () => events.filter((e) => !isPast(e)).sort((a, b) => a.date.localeCompare(b.date)),
    [events, startOfToday]
  )
  const past = useMemo(
    () => events.filter(isPast).sort((a, b) => b.date.localeCompare(a.date)),
    [events, startOfToday]
  )

  const all = tab === "Upcoming" ? upcoming : past
  const displayed = all.slice(0, visibleCount)
  const hasMore = visibleCount < all.length

  const handleTabChange = (newTab: string) => {
    setTab(newTab)
    setVisibleCount(PER_PAGE)
  }

  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>Games & Events</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Replication Games are one-day hackathons where researchers collaborate to reproduce and
          verify the results of published studies to assess their reliability. They are typically
          open to PhD students, faculty, and researchers with a PhD, who work in teams to run
          the codes, detect coding errors, and reanalyze data or add new data. These events
          provide a hands-on, engaging way to contribute to improving research transparency,
          reproducibility, and scientific credibility.
        </p>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl">
          {[
            { value: "3,000+", label: "researchers engaged" },
            // Counts every event already listed under the "Past" tab, so it updates on its own
            { value: String(past.length), label: "games hosted" },
            { value: "25+", label: "countries hosted" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-border rounded-xl px-6 py-5"
            >
              <div className="text-4xl font-bold text-orange font-[family-name:var(--font-fraunces)] leading-none">
                {stat.value}
              </div>
              <div className="mt-2 text-sm text-muted font-[family-name:var(--font-plus-jakarta)]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="mb-8">
          <Tabs tabs={["Upcoming", "Past"]} active={tab} onChange={handleTabChange} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayed.map((event) => (
            <EventCard key={event.id} event={event} isPast={isPast(event)} />
          ))}
        </div>
        {displayed.length === 0 && (
          <p className="text-center text-muted py-12">No {tab.toLowerCase()} events at this time.</p>
        )}
        {hasMore && (
          <div className="mt-12 text-center">
            <button
              onClick={() => setVisibleCount((prev) => prev + PER_PAGE)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border text-sm font-semibold text-charcoal hover:border-orange hover:text-orange transition-colors font-[family-name:var(--font-plus-jakarta)] cursor-pointer"
            >
              Show more
              <span className="text-muted font-normal">
                ({all.length - visibleCount} remaining)
              </span>
            </button>
          </div>
        )}
      </Section>
    </>
  )
}
