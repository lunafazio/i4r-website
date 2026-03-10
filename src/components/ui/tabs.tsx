"use client"

import { cn } from "@/lib/utils"

interface TabsProps {
  tabs: string[]
  active: string
  onChange: (tab: string) => void
  className?: string
}

export function Tabs({ tabs, active, onChange, className }: TabsProps) {
  return (
    <div className={cn("flex gap-1 bg-cream rounded-lg p-1", className)}>
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={cn(
            "px-5 py-2.5 rounded-md text-sm font-semibold transition-all duration-200 cursor-pointer font-[family-name:var(--font-plus-jakarta)]",
            active === tab
              ? "bg-white text-charcoal shadow-sm"
              : "text-muted hover:text-charcoal"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  )
}
