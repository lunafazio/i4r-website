"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { ProjectCard } from "@/components/projects/project-card"
import { CategoryFilter } from "@/components/blog/category-filter"

interface Project {
  slug: { current: string }
  title: string
  date: string
  author: string
  category: string
  status?: "ongoing" | "completed"
  excerpt: string
  featuredImage?: string
}

const PER_PAGE = 9

export function ProjectsPageClient({ projects }: { projects: Project[] }) {
  const [activeCategory, setActiveCategory] = useState("All")
  const [visibleCount, setVisibleCount] = useState(PER_PAGE)

  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))
    return ["All", ...cats]
  }, [projects])

  const filtered = useMemo(() => {
    if (activeCategory === "All") return projects
    return projects.filter((p) => p.category === activeCategory)
  }, [activeCategory, projects])

  const displayed = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  const featured = visibleCount <= PER_PAGE && activeCategory === "All" ? filtered[0] : null
  const remaining = featured ? displayed.slice(1) : displayed

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat)
    setVisibleCount(PER_PAGE)
  }

  const normalize = (p: Project) => ({
    slug: p.slug.current,
    title: p.title,
    date: p.date,
    author: p.author,
    category: p.category,
    status: p.status,
    excerpt: p.excerpt,
    featuredImage: p.featuredImage,
  })

  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>Projects</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Ongoing and completed research projects from the I4R community.
        </p>
        {categories.length > 2 && (
          <div className="mt-8">
            <CategoryFilter categories={categories} active={activeCategory} onChange={handleCategoryChange} />
          </div>
        )}
      </Section>

      <Section>
        {featured && (
          <div className="mb-12">
            <ProjectCard project={normalize(featured)} featured />
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {remaining.map((project) => (
            <ProjectCard key={project.slug.current} project={normalize(project)} />
          ))}
        </div>

        {displayed.length === 0 && (
          <p className="text-center text-muted py-12">No projects yet. Check back soon.</p>
        )}

        {hasMore && (
          <div className="mt-12 text-center">
            <button
              onClick={() => setVisibleCount((prev) => prev + PER_PAGE)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border text-sm font-semibold text-charcoal hover:border-orange hover:text-orange transition-colors font-[family-name:var(--font-plus-jakarta)] cursor-pointer"
            >
              Show more
              <span className="text-muted font-normal">
                ({filtered.length - visibleCount} remaining)
              </span>
            </button>
          </div>
        )}
      </Section>
    </>
  )
}
