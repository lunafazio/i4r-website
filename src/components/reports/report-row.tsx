import { ReplicationReport } from "@/types"

export function ReportRow({ report }: { report: ReplicationReport }) {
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
