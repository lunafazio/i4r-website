"use client"

import { useState } from "react"
import { Fellow } from "@/types"

interface FellowsProps {
  fellows: Fellow[]
}

export function Fellows({ fellows }: FellowsProps) {
  const [expanded, setExpanded] = useState(false)
  const displayed = expanded ? fellows : fellows.slice(0, 12)

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <span className="bg-orange-light text-orange font-bold text-2xl px-4 py-2 rounded-lg font-[family-name:var(--font-fraunces)]">
          {fellows.length}
        </span>
        <span className="text-muted text-lg">Fellows worldwide</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {displayed.map((fellow) => (
          <div key={fellow.name} className="py-2 px-3 rounded-lg hover:bg-cream transition-colors">
            <p className="font-medium text-sm text-charcoal">
              {fellow.url ? (
                <a href={fellow.url} target="_blank" rel="noopener noreferrer" className="hover:text-orange transition-colors">
                  {fellow.name}
                </a>
              ) : (
                fellow.name
              )}
            </p>
            <p className="text-xs text-muted">{fellow.institution}</p>
          </div>
        ))}
      </div>
      {fellows.length > 12 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-6 text-orange hover:text-orange-dark font-medium text-sm transition-colors cursor-pointer font-[family-name:var(--font-plus-jakarta)]"
        >
          {expanded ? "Show fewer" : `Show all ${fellows.length} fellows`}
        </button>
      )}
    </div>
  )
}
