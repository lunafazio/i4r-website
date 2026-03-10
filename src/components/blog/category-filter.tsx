"use client"

import { cn } from "@/lib/utils"

interface CategoryFilterProps {
  categories: string[]
  active: string
  onChange: (category: string) => void
}

export function CategoryFilter({ categories, active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer font-[family-name:var(--font-plus-jakarta)]",
            active === cat
              ? "bg-orange text-white"
              : "bg-cream text-muted hover:bg-orange-light hover:text-orange"
          )}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}
