import { sanityFetch } from "@/sanity/lib/client"
import { ALL_POSTS } from "@/sanity/lib/queries"
import { BlogPageClient } from "@/components/blog/blog-page-client"

interface Post {
  slug: { current: string }
  title: string
  date: string
  author: string
  category: string
  excerpt: string
  featuredImage?: string
}

export default async function BlogPage() {
  const posts = await sanityFetch<Post[]>({ query: ALL_POSTS, tags: ["blogPost"] })
  return <BlogPageClient posts={posts} />
}
