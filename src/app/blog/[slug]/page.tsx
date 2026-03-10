import { Metadata } from "next"
import { notFound } from "next/navigation"
import { Section } from "@/components/layout/section"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { blogPosts } from "@/data/blog-posts"
import { formatDate } from "@/lib/utils"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = blogPosts.find((p) => p.slug === slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = blogPosts.find((p) => p.slug === slug)

  if (!post) notFound()

  return (
    <>
      <Section bg="cream" className="py-28">
        <div className="max-w-3xl">
          <Button href="/blog" variant="ghost" size="sm" className="mb-6">
            &larr; Back to Blog
          </Button>
          <Badge className="mb-4">{post.category}</Badge>
          <h1 className="text-3xl md:text-4xl">{post.title}</h1>
          <p className="mt-4 text-muted">
            {formatDate(post.date)} &middot; {post.author}
          </p>
        </div>
      </Section>

      <Section>
        <div className="max-w-3xl prose" dangerouslySetInnerHTML={{ __html: post.content }} />
      </Section>
    </>
  )
}
