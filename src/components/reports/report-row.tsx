import { ReplicationReport } from "@/types"

export function ReportRow({
  report,
  onKeywordClick,
}: {
  report: ReplicationReport
  /** When given, keywords are buttons that search for themselves. */
  onKeywordClick?: (keyword: string) => void
}) {
  const keywords = report.keywords ?? []

  return (
    <div className="flex items-start gap-4 py-4 border-b border-border last:border-b-0">
      {report.journal && (
        <span className="text-xs font-bold text-orange bg-orange-light px-2.5 py-1 rounded-md shrink-0 font-[family-name:var(--font-plus-jakarta)]">
          {report.journal}
        </span>
      )}
      <div className="flex-1 min-w-0">
        <h3 className="text-base font-semibold text-charcoal leading-snug font-[family-name:var(--font-fraunces)]">
          {report.reportUrl ? (
            <a
              href={report.reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-orange transition-colors"
            >
              {report.title}
            </a>
          ) : (
            report.title
          )}
        </h3>
        {report.status && <p className="text-sm text-muted mt-1">{report.status}</p>}
        {keywords.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Keywords">
            {keywords.map((k) => (
              <li key={k}>
                {onKeywordClick ? (
                  <button
                    type="button"
                    onClick={() => onKeywordClick(k)}
                    title={`Show reports tagged "${k}"`}
                    className="text-xs text-muted bg-cream px-2 py-0.5 rounded hover:text-orange transition-colors cursor-pointer font-[family-name:var(--font-plus-jakarta)]"
                  >
                    {k}
                  </button>
                ) : (
                  <span className="text-xs text-muted bg-cream px-2 py-0.5 rounded font-[family-name:var(--font-plus-jakarta)]">
                    {k}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {report.reportUrl && (
        <a
          href={report.reportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-orange hover:text-orange-dark font-medium shrink-0 hidden sm:block font-[family-name:var(--font-plus-jakarta)]"
        >
          View Report &rarr;
        </a>
      )}
    </div>
  )
}
