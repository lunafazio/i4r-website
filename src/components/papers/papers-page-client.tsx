"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { PaperFilters } from "@/components/papers/paper-filters"
import { PaperRow } from "@/components/papers/paper-row"
import { Pagination } from "@/components/ui/pagination"
import { Paper } from "@/types"

const PER_PAGE = 12

export function PapersPageClient({ papers }: { papers: Paper[] }) {
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  const filtered = useMemo(() => {
    if (!search.trim()) return papers
    const q = search.toLowerCase()
    return papers.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.authors.toLowerCase().includes(q) ||
        String(p.number).includes(q)
    )
  }, [search, papers])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE)

  const handleSearch = (value: string) => {
    setSearch(value)
    setCurrentPage(1)
  }

  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>Discussion Papers</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Browse our collection of {papers.length}+ discussion papers documenting reproduction and
          replication attempts across the social sciences.
        </p>
      </Section>

      <Section>
        <PaperFilters
          search={search}
          onSearchChange={handleSearch}
          resultCount={filtered.length}
          totalCount={papers.length}
        />

        <div className="mt-8">
          {paginated.map((paper) => (
            <PaperRow key={paper.number} paper={paper} />
          ))}
        </div>

        {paginated.length === 0 && (
          <p className="text-center text-muted py-12">No papers matching &quot;{search}&quot;</p>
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
