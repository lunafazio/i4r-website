"use client"

import { useState, useRef, useEffect } from "react"
import { SearchInput } from "@/components/ui/search-input"

interface ReportFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  selectedJournals: string[]
  onJournalsChange: (value: string[]) => void
  journals: string[]
  resultCount: number
  totalCount: number
}

export function ReportFilters({
  search,
  onSearchChange,
  selectedJournals,
  onJournalsChange,
  journals,
  resultCount,
  totalCount,
}: ReportFiltersProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const toggle = (j: string) => {
    if (selectedJournals.includes(j)) {
      onJournalsChange(selectedJournals.filter((s) => s !== j))
    } else {
      onJournalsChange([...selectedJournals, j])
    }
  }

  const label =
    selectedJournals.length === 0
      ? "All Journals"
      : selectedJournals.length === 1
        ? selectedJournals[0]
        : `${selectedJournals.length} journals selected`

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search reports by title..."
        className="flex-1 w-full sm:w-auto"
      />
      <div ref={ref} className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="h-11 px-3 rounded-lg border border-border bg-white text-sm text-charcoal font-[family-name:var(--font-plus-jakarta)] focus:outline-none focus:ring-2 focus:ring-orange/20 focus:border-orange flex items-center gap-2 min-w-[180px] cursor-pointer"
        >
          <span className="truncate flex-1 text-left">{label}</span>
          <svg className="w-4 h-4 shrink-0 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {open && (
          <div className="absolute top-full left-0 mt-1 w-80 max-h-64 overflow-y-auto bg-white border border-border rounded-lg shadow-lg z-50">
            {selectedJournals.length > 0 && (
              <button
                onClick={() => onJournalsChange([])}
                className="w-full text-left px-3 py-2 text-sm text-orange hover:bg-orange-light font-[family-name:var(--font-plus-jakarta)] border-b border-border cursor-pointer"
              >
                Clear all
              </button>
            )}
            {journals.map((j) => (
              <label
                key={j}
                className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-cream cursor-pointer font-[family-name:var(--font-plus-jakarta)]"
              >
                <input
                  type="checkbox"
                  checked={selectedJournals.includes(j)}
                  onChange={() => toggle(j)}
                  className="rounded border-border text-orange focus:ring-orange accent-[#FF793F]"
                />
                <span className="truncate">{j}</span>
              </label>
            ))}
          </div>
        )}
      </div>
      <p className="text-sm text-muted shrink-0">
        {search || selectedJournals.length > 0 ? `${resultCount} of ${totalCount} reports` : `${totalCount} reports`}
      </p>
    </div>
  )
}
