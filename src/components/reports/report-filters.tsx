"use client"

import { useState, useRef, useEffect } from "react"
import { SearchInput } from "@/components/ui/search-input"
import type { ReportSort } from "@/lib/report-search"

interface ReportFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  selectedJournals: string[]
  onJournalsChange: (value: string[]) => void
  journals: string[]
  selectedProjects: string[]
  onProjectsChange: (value: string[]) => void
  projects: string[]
  sort: ReportSort
  onSortChange: (value: ReportSort) => void
  resultCount: number
  totalCount: number
}

const controlClass =
  "h-11 px-3 rounded-lg border border-border bg-white text-sm text-charcoal font-[family-name:var(--font-plus-jakarta)] focus:outline-none focus:ring-2 focus:ring-orange/20 focus:border-orange cursor-pointer"

export function ReportFilters({
  search,
  onSearchChange,
  selectedJournals,
  onJournalsChange,
  journals,
  selectedProjects,
  onProjectsChange,
  projects,
  sort,
  onSortChange,
  resultCount,
  totalCount,
}: ReportFiltersProps) {
  const filtering = search.trim() !== "" || selectedJournals.length > 0 || selectedProjects.length > 0

  return (
    <div className="flex flex-col gap-4">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search by title or keyword..."
        className="w-full"
      />
      <div className="flex flex-wrap items-center gap-3">
        <MultiSelect
          allLabel="All Journals"
          pluralLabel="journals"
          options={journals}
          selected={selectedJournals}
          onChange={onJournalsChange}
        />
        {projects.length > 0 && (
          <MultiSelect
            allLabel="All Projects"
            pluralLabel="projects"
            options={projects}
            selected={selectedProjects}
            onChange={onProjectsChange}
          />
        )}
        <label className="flex items-center gap-2 text-sm text-muted font-[family-name:var(--font-plus-jakarta)]">
          Sort by
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as ReportSort)}
            className={controlClass}
          >
            <option value="title">Title (A–Z)</option>
            <option value="journal">Journal (A–Z)</option>
          </select>
        </label>
        <p className="text-sm text-muted shrink-0 sm:ml-auto">
          {filtering ? `${resultCount} of ${totalCount} reports` : `${totalCount} reports`}
        </p>
      </div>
    </div>
  )
}

/** A dropdown of checkboxes. Nothing selected means "all". */
function MultiSelect({
  allLabel,
  pluralLabel,
  options,
  selected,
  onChange,
}: {
  allLabel: string
  pluralLabel: string
  options: string[]
  selected: string[]
  onChange: (value: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("mousedown", handleClick)
      document.removeEventListener("keydown", handleKey)
    }
  }, [])

  const toggle = (v: string) =>
    onChange(selected.includes(v) ? selected.filter((s) => s !== v) : [...selected, v])

  const label =
    selected.length === 0
      ? allLabel
      : selected.length === 1
        ? selected[0]
        : `${selected.length} ${pluralLabel} selected`

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`${controlClass} flex items-center gap-2 min-w-[180px] max-w-[280px]`}
      >
        <span className="truncate flex-1 text-left">{label}</span>
        <svg className="w-4 h-4 shrink-0 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-96 max-w-[calc(100vw-2rem)] max-h-72 overflow-y-auto bg-white border border-border rounded-lg shadow-lg z-50">
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="w-full text-left px-3 py-2 text-sm text-orange hover:bg-orange-light font-[family-name:var(--font-plus-jakarta)] border-b border-border cursor-pointer"
            >
              Clear all
            </button>
          )}
          {options.map((o) => (
            <label
              key={o}
              className="flex items-start gap-2 px-3 py-2 text-sm hover:bg-cream cursor-pointer font-[family-name:var(--font-plus-jakarta)]"
            >
              <input
                type="checkbox"
                checked={selected.includes(o)}
                onChange={() => toggle(o)}
                className="mt-0.5 rounded border-border text-orange focus:ring-orange accent-[#FF793F]"
              />
              {/* Project names are long ("1st Meta Paper: Reproducibility and ..."), so wrap rather than truncate. */}
              <span className="leading-snug">{o}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
