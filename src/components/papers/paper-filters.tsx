"use client"

import { SearchInput } from "@/components/ui/search-input"

interface PaperFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  resultCount: number
  totalCount: number
}

export function PaperFilters({ search, onSearchChange, resultCount, totalCount }: PaperFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search papers by title, author, or number..."
        className="flex-1 w-full sm:w-auto"
      />
      <p className="text-sm text-muted shrink-0">
        {search ? `${resultCount} of ${totalCount} papers` : `${totalCount} papers`}
      </p>
    </div>
  )
}
