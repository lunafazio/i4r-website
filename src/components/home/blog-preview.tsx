import { Section } from "@/components/layout/section"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { sanityFetch } from "@/sanity/lib/client"
import { LATEST_POSTS } from "@/sanity/lib/queries"
import { formatDate } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"

interface Post {
  slug: { current: string }
  title: string
  date: string
  author: string
  category: string
  excerpt: string
  featuredImage?: string
}

export async function BlogPreview() {
  const latestPosts = await sanityFetch<Post[]>({ query: LATEST_POSTS, tags: ["blogPost"] })

  return (
    <Section bg="cream">
      <div className="flex items-end justify-between mb-12">
        <div>
          <h2>Latest from the Blog</h2>
          <p className="mt-3 text-muted">Insights, updates, and commentary on replication research</p>
        </div>
        <Button href="/blog" variant="ghost" className="hidden md:inline-flex">
          View All Posts &rarr;
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {latestPosts.map((post) => (
          <Link key={post.slug.current} href={`/blog/${post.slug.current}`}>
            <Card hover className="h-full flex flex-col overflow-hidden p-0">
              {post.featuredImage && (
                <div className="relative w-full aspect-[16/9]">
                  <Image
                    src={post.featuredImage}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
              )}
              <div className="p-6 flex flex-col flex-1">
                <Badge className="w-fit mb-4">{post.category}</Badge>
                <h3 className="text-lg mb-2 line-clamp-2">{post.title}</h3>
                <p className="text-muted text-sm mb-4 line-clamp-3 flex-1">{post.excerpt}</p>
                <p className="text-xs text-muted">
                  {formatDate(post.date)} &middot; {post.author}
                </p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
      <div className="mt-8 text-center md:hidden">
        <Button href="/blog" variant="ghost">
          View All Posts &rarr;
        </Button>
      </div>
    </Section>
  )
}
