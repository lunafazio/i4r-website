import { Paper } from "@/types"

interface PaperRowProps {
  paper: Paper
}

export function PaperRow({ paper }: PaperRowProps) {
  return (
    <div className="flex items-start gap-4 py-4 border-b border-border last:border-b-0">
      <span className="text-sm font-bold text-orange bg-orange-light px-2.5 py-1 rounded-md shrink-0 font-[family-name:var(--font-plus-jakarta)]">
        #{paper.number}
      </span>
      <div className="flex-1 min-w-0">
        <h3 className="text-base font-semibold text-charcoal leading-snug font-[family-name:var(--font-fraunces)]">
          {paper.repecUrl ? (
            <a
              href={paper.repecUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-orange transition-colors"
            >
              {paper.title}
            </a>
          ) : (
            paper.title
          )}
        </h3>
        <p className="text-sm text-muted mt-1">{paper.authors}</p>
      </div>
      {paper.repecUrl && (
        <a
          href={paper.repecUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-orange hover:text-orange-dark font-medium shrink-0 hidden sm:block font-[family-name:var(--font-plus-jakarta)]"
        >
          REPEC &rarr;
        </a>
      )}
    </div>
  )
}
