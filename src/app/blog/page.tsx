"use client"

import { useState, useMemo } from "react"
import { Section } from "@/components/layout/section"
import { PostCard } from "@/components/blog/post-card"
import { CategoryFilter } from "@/components/blog/category-filter"
import { Pagination } from "@/components/ui/pagination"
import { blogPosts } from "@/data/blog-posts"

const POSTS_PER_PAGE = 9

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState("All")
  const [currentPage, setCurrentPage] = useState(1)

  const categories = useMemo(() => {
    const cats = Array.from(new Set(blogPosts.map((p) => p.category)))
    return ["All", ...cats]
  }, [])

  const filtered = useMemo(() => {
    if (activeCategory === "All") return blogPosts
    return blogPosts.filter((p) => p.category === activeCategory)
  }, [activeCategory])

  const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE)
  const paginated = filtered.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE)

  const featured = currentPage === 1 && activeCategory === "All" ? filtered[0] : null
  const remaining = featured ? paginated.slice(1) : paginated

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat)
    setCurrentPage(1)
  }

  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>Blog</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Insights, commentary, and updates from the replication community.
        </p>
        <div className="mt-8">
          <CategoryFilter categories={categories} active={activeCategory} onChange={handleCategoryChange} />
        </div>
      </Section>

      <Section>
        {featured && (
          <div className="mb-12">
            <PostCard post={featured} featured />
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {remaining.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            className="mt-12"
          />
        )}
      </Section>
    </>
  )
}
