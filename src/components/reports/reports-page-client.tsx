"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { ReportFilters } from "@/components/reports/report-filters"
import { ReportRow } from "@/components/reports/report-row"
import { filterReports, searchableText, type ReportSort } from "@/lib/report-search"
import { ReplicationReport } from "@/types"

const PER_PAGE = 12

export function ReportsPageClient({ reports }: { reports: ReplicationReport[] }) {
  const [search, setSearch] = useState("")
  const [selectedJournals, setSelectedJournals] = useState<string[]>([])
  const [selectedProjects, setSelectedProjects] = useState<string[]>([])
  const [sort, setSort] = useState<ReportSort>("title")
  const [visibleCount, setVisibleCount] = useState(PER_PAGE)

  // Normalised once, not on every keystroke.
  const indexed = useMemo(() => reports.map((report) => ({ report, text: searchableText(report) })), [reports])

  const journals = useMemo(() => {
    const set = new Set(reports.map((r) => r.journal).filter(Boolean))
    return Array.from(set).sort()
  }, [reports])

  const projects = useMemo(() => {
    const set = new Set(reports.map((r) => r.project).filter((p): p is string => Boolean(p)))
    return Array.from(set).sort()
  }, [reports])

  const filtered = useMemo(
    () =>
      filterReports(indexed, {
        search,
        journals: selectedJournals,
        projects: selectedProjects,
        sort,
      }),
    [indexed, search, selectedJournals, selectedProjects, sort]
  )

  const displayed = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  // Any change to what is shown starts the list again from the top.
  const reset = <T,>(set: (v: T) => void) => (value: T) => {
    set(value)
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
          onSearchChange={reset(setSearch)}
          selectedJournals={selectedJournals}
          onJournalsChange={reset(setSelectedJournals)}
          journals={journals}
          selectedProjects={selectedProjects}
          onProjectsChange={reset(setSelectedProjects)}
          projects={projects}
          sort={sort}
          onSortChange={reset(setSort)}
          resultCount={filtered.length}
          totalCount={reports.length}
        />

        <div className="mt-8">
          {displayed.map((report) => (
            <ReportRow key={report.slug.current} report={report} onKeywordClick={reset(setSearch)} />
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
