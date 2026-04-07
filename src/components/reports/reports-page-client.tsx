"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { ReportFilters } from "@/components/reports/report-filters"
import { ReportRow } from "@/components/reports/report-row"
import { Pagination } from "@/components/ui/pagination"
import { ReplicationReport } from "@/types"

const PER_PAGE = 12

export function ReportsPageClient({ reports }: { reports: ReplicationReport[] }) {
  const [search, setSearch] = useState("")
  const [journal, setJournal] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  const journals = useMemo(() => {
    const set = new Set(reports.map((r) => r.journal).filter(Boolean))
    return Array.from(set).sort()
  }, [reports])

  const filtered = useMemo(() => {
    let result = reports
    if (journal) result = result.filter((r) => r.journal === journal)
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter((r) => r.title.toLowerCase().includes(q))
    }
    return result
  }, [search, journal, reports])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE)

  const handleSearch = (value: string) => {
    setSearch(value)
    setCurrentPage(1)
  }

  const handleJournal = (value: string) => {
    setJournal(value)
    setCurrentPage(1)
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
          journal={journal}
          onJournalChange={handleJournal}
          journals={journals}
          resultCount={filtered.length}
          totalCount={reports.length}
        />

        <div className="mt-8">
          {paginated.map((report) => (
            <ReportRow key={report.slug.current} report={report} />
          ))}
        </div>

        {paginated.length === 0 && (
          <p className="text-center text-muted py-12">No reports matching your filters</p>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-12"
        />
      </Section>
    </>
  )
}
