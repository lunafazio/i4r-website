"use client"

import Link from "next/link"
import { useState } from "react"
import { navigation } from "@/data/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-18">
        <Link href="/" className="flex items-center gap-3">
          <span className="font-[family-name:var(--font-fraunces)] text-xl font-bold text-charcoal">
            I4R
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate hover:text-orange transition-colors font-[family-name:var(--font-plus-jakarta)]"
            >
              {item.label}
            </Link>
          ))}
          <Button href="/contact" size="sm">
            Get Involved
          </Button>
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-charcoal cursor-pointer"
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "lg:hidden overflow-hidden transition-all duration-300 border-t border-border",
          mobileOpen ? "max-h-96" : "max-h-0 border-t-0"
        )}
      >
        <nav className="px-6 py-4 flex flex-col gap-3 bg-white">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="text-base font-medium text-slate hover:text-orange transition-colors py-2 font-[family-name:var(--font-plus-jakarta)]"
            >
              {item.label}
            </Link>
          ))}
          <Button href="/contact" size="sm" className="mt-2 w-fit">
            Get Involved
          </Button>
        </nav>
      </div>
    </header>
  )
}
