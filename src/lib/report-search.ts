import type { ReplicationReport } from "@/types"

export type ReportSort = "title" | "journal"

export interface ReportQuery {
  search: string
  journals: string[]
  projects: string[]
  sort: ReportSort
}

/** Lower-case and strip accents, so "economie" finds "économie" and "AER" finds "aer". */
export function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
}

/** Everything a search box query is matched against: title, keywords, journal and project. */
export function searchableText(r: ReplicationReport): string {
  return normalize([r.title, ...(r.keywords ?? []), r.journal, r.project].filter(Boolean).join(" \u0001 "))
}

/**
 * Filters and sorts reports.
 *
 * - Journals and projects: a report must match one of the selected values in
 *   each list (an empty list means "any").
 * - Search: every word typed must appear somewhere in the searchable text, in
 *   any order. "wage employment" finds a report tagged "minimum wage" whose
 *   title mentions employment.
 */
export function filterReports(
  reports: { report: ReplicationReport; text: string }[],
  q: ReportQuery
): ReplicationReport[] {
  const words = normalize(q.search).split(/\s+/).filter(Boolean)

  const out = reports
    .filter(({ report, text }) => {
      if (q.journals.length > 0 && !q.journals.includes(report.journal)) return false
      if (q.projects.length > 0 && !(report.project && q.projects.includes(report.project))) return false
      return words.every((w) => text.includes(w))
    })
    .map(({ report }) => report)

  const byTitle = (a: ReplicationReport, b: ReplicationReport) =>
    a.title.localeCompare(b.title, "en", { sensitivity: "base" })

  if (q.sort === "journal") {
    // Reports without a journal go last rather than first.
    out.sort((a, b) => {
      if (!a.journal !== !b.journal) return a.journal ? -1 : 1
      return (a.journal ?? "").localeCompare(b.journal ?? "", "en", { sensitivity: "base" }) || byTitle(a, b)
    })
  } else {
    out.sort(byTitle)
  }
  return out
}
