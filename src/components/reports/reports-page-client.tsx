"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { ReportFilters } from "@/components/reports/report-filters"
import { ReportRow } from "@/components/reports/report-row"
import { ReplicationReport } from "@/types"

const PER_PAGE = 12

export function ReportsPageClient({ reports }: { reports: ReplicationReport[] }) {
  const [search, setSearch] = useState("")
  const [selectedJournals, setSelectedJournals] = useState<string[]>([])
  const [visibleCount, setVisibleCount] = useState(PER_PAGE)

  const journals = useMemo(() => {
    const set = new Set(reports.map((r) => r.journal).filter(Boolean))
    return Array.from(set).sort()
  }, [reports])

  const filtered = useMemo(() => {
    let result = reports
    if (selectedJournals.length > 0) {
      result = result.filter((r) => selectedJournals.includes(r.journal))
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter((r) => r.title.toLowerCase().includes(q))
    }
    return result
  }, [search, selectedJournals, reports])

  const displayed = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  const handleSearch = (value: string) => {
    setSearch(value)
    setVisibleCount(PER_PAGE)
  }

  const handleJournals = (value: string[]) => {
    setSelectedJournals(value)
    setVisibleCount(PER_PAGE)
  }

  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>Replication Reports</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Browse {reports.length} replication reports across {journals.length} journals, documenting
          efforts to verify and reproduce published research.
        </p>
      </Section>

      <Section>
        <ReportFilters
          search={search}
          onSearchChange={handleSearch}
          selectedJournals={selectedJournals}
          onJournalsChange={handleJournals}
          journals={journals}
          resultCount={filtered.length}
          totalCount={reports.length}
        />

        <div className="mt-8">
          {displayed.map((report) => (
            <ReportRow key={report.slug.current} report={report} />
          ))}
        </div>

        {displayed.length === 0 && (
          <p className="text-center text-muted py-12">No reports matching your filters</p>
        )}

        {hasMore && (
          <div className="mt-12 text-center">
            <button
              onClick={() => setVisibleCount((prev) => prev + PER_PAGE)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border text-sm font-semibold text-charcoal hover:border-orange hover:text-orange transition-colors font-[family-name:var(--font-plus-jakarta)] cursor-pointer"
            >
              Show more
              <span className="text-muted font-normal">
                ({filtered.length - visibleCount} remaining)
              </span>
            </button>
          </div>
        )}
      </Section>
    </>
  )
}
