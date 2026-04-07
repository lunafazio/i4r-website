"use client"

import { SearchInput } from "@/components/ui/search-input"

interface ReportFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  journal: string
  onJournalChange: (value: string) => void
  journals: string[]
  resultCount: number
  totalCount: number
}

export function ReportFilters({
  search,
  onSearchChange,
  journal,
  onJournalChange,
  journals,
  resultCount,
  totalCount,
}: ReportFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search reports by title..."
        className="flex-1 w-full sm:w-auto"
      />
      <select
        value={journal}
        onChange={(e) => onJournalChange(e.target.value)}
        className="h-11 px-3 rounded-lg border border-border bg-white text-sm text-charcoal font-[family-name:var(--font-plus-jakarta)] focus:outline-none focus:ring-2 focus:ring-orange/20 focus:border-orange"
      >
        <option value="">All Journals</option>
        {journals.map((j) => (
          <option key={j} value={j}>
            {j}
          </option>
        ))}
      </select>
      <p className="text-sm text-muted shrink-0">
        {search || journal ? `${resultCount} of ${totalCount} reports` : `${totalCount} reports`}
      </p>
    </div>
  )
}
