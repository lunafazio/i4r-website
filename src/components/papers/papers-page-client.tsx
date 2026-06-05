"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { Button } from "@/components/ui/button"
import { PaperFilters } from "@/components/papers/paper-filters"
import { PaperRow } from "@/components/papers/paper-row"
import { Paper } from "@/types"

const PER_PAGE = 12

export function PapersPageClient({ papers }: { papers: Paper[] }) {
  const [search, setSearch] = useState("")
  const [visibleCount, setVisibleCount] = useState(PER_PAGE)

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

  const displayed = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  const handleSearch = (value: string) => {
    setSearch(value)
    setVisibleCount(PER_PAGE)
  }

  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>Discussion Papers</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Browse our collection of {papers.length}+ discussion papers documenting reproduction and
          replication attempts across the social sciences.
        </p>
        <div className="mt-6">
          <Button href="/aim-and-scope.pdf" external variant="outline" size="sm">
            Aim and Scope
          </Button>
        </div>
      </Section>

      <Section>
        <PaperFilters
          search={search}
          onSearchChange={handleSearch}
          resultCount={filtered.length}
          totalCount={papers.length}
        />

        <div className="mt-8">
          {displayed.map((paper) => (
            <PaperRow key={paper.number} paper={paper} />
          ))}
        </div>

        {displayed.length === 0 && (
          <p className="text-center text-muted py-12">No papers matching &quot;{search}&quot;</p>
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
