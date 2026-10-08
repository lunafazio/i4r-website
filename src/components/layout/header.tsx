"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { navigation } from "@/data/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <>
    <header 
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled 
          ? "bg-white/95 backdrop-blur-md shadow-sm py-3" 
          : "bg-white py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center group shrink-0"
          aria-label="Institute for Replication — home"
        >
          {/* Full lockup: mobile (nav is collapsed) and xl and up (nav has room) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/i4r-logo-horizontal.svg"
            alt=""
            width={1697}
            height={368}
            className={cn(
              "w-auto origin-left transition-all duration-300 group-hover:scale-[1.03] lg:hidden xl:block",
              scrolled ? "h-8 xl:h-10" : "h-9 xl:h-11"
            )}
          />
          {/* Brandmark only between lg and xl, where the full nav leaves no room */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/i4r-brandmark.svg"
            alt=""
            width={371}
            height={371}
            className={cn(
              "hidden w-auto origin-left transition-all duration-300 group-hover:scale-[1.03] lg:block xl:hidden",
              scrolled ? "h-8" : "h-9"
            )}
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-10">
          {navigation.filter(item => item.label !== "Contact").map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative text-lg font-semibold transition-colors font-[family-name:var(--font-plus-jakarta)] py-2",
                  isActive 
                    ? "text-orange" 
                    : "text-slate hover:text-orange"
                )}
              >
                {item.label}
                <span 
                  className={cn(
                    "absolute bottom-0 left-0 h-0.5 bg-orange rounded-full transition-all duration-300",
                    isActive ? "w-full opacity-100" : "w-0 opacity-0"
                  )} 
                />
              </Link>
            )
          })}
          <div className="ml-4">
            <Button href="/contact" size="md">
              Get Involved
            </Button>
          </div>
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-charcoal cursor-pointer relative z-50 focus:outline-none"
          aria-label="Toggle menu"
        >
          <div className="w-6 h-5 flex flex-col justify-between overflow-hidden">
            <span 
              className={cn(
                "w-full h-0.5 bg-charcoal transition-all duration-300 origin-center",
                mobileOpen ? "rotate-45 translate-y-[9px]" : ""
              )} 
            />
            <span 
              className={cn(
                "w-full h-0.5 bg-charcoal transition-all duration-300",
                mobileOpen ? "opacity-0 translate-x-10" : ""
              )} 
            />
            <span 
              className={cn(
                "w-full h-0.5 bg-charcoal transition-all duration-300 origin-center",
                mobileOpen ? "-rotate-45 -translate-y-[9px]" : ""
              )} 
            />
          </div>
        </button>
      </div>
    </header>

    {/* Mobile menu — must stay OUTSIDE <header>: the header's backdrop-blur
        (applied once scrolled) would become this fixed panel's containing block,
        pushing it into document flow and doubling the page width on mobile. */}
    <div
      className={cn(
        "fixed inset-0 bg-white z-40 overflow-y-auto overscroll-contain transition-transform duration-500 ease-in-out lg:hidden",
        mobileOpen ? "translate-x-0" : "translate-x-full invisible pointer-events-none"
      )}
    >
      {/* min-h-full + top padding: items start below the sticky header (z-50) and the
          panel scrolls on short screens. With h-full + justify-center, overflow was
          split above and below the viewport, hiding the first item ("About"). */}
      <nav className="min-h-full flex flex-col justify-center items-center gap-6 px-6 pt-28 pb-12">
        {navigation.filter(item => item.label !== "Contact").map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "text-3xl font-bold transition-all duration-300 font-[family-name:var(--font-fraunces)]",
                isActive ? "text-orange scale-110" : "text-charcoal hover:text-orange hover:scale-105"
              )}
            >
              {item.label}
            </Link>
          )
        })}
        <div className="mt-6">
          <Button href="/contact" size="lg" onClick={() => setMobileOpen(false)}>
            Get Involved
          </Button>
        </div>
      </nav>
    </div>
    </>
  )
}
