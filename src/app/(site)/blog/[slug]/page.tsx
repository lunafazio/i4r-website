import { Metadata } from "next"
import { notFound } from "next/navigation"
import { PortableText } from "@portabletext/react"
import Image from "next/image"
import { Section } from "@/components/layout/section"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { sanityFetch } from "@/sanity/lib/client"
import { POST_BY_SLUG, POST_SLUGS } from "@/sanity/lib/queries"
import { formatDate } from "@/lib/utils"

interface Post {
  slug: { current: string }
  title: string
  date: string
  author: string
  category: string
  excerpt: string
  featuredImage?: string
  legacyContent?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body?: any[]
}

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<{ slug: string }[]>({
    query: POST_SLUGS,
    revalidate: 0,
  })
  return slugs.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await sanityFetch<Post | null>({
    query: POST_BY_SLUG,
    params: { slug },
    tags: ["blogPost"],
  })
  if (!post) return {}
  return { title: post.title, description: post.excerpt }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = await sanityFetch<Post | null>({
    query: POST_BY_SLUG,
    params: { slug },
    tags: ["blogPost"],
  })

  if (!post) notFound()

  return (
    <>
      <Section bg="cream" className="py-28">
        <div className="max-w-3xl mx-auto">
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

      {post.featuredImage && (
        <Section className="pt-0 pb-0">
          <div className="max-w-3xl mx-auto">
            <div className="relative w-full aspect-[2/1] rounded-xl overflow-hidden">
              <Image
                src={post.featuredImage}
                alt={post.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 768px"
                priority
              />
            </div>
          </div>
        </Section>
      )}

      <Section>
        <div className="max-w-3xl mx-auto prose">
          {post.body && post.body.length > 0 ? (
            <PortableText value={post.body} />
          ) : (
            <div dangerouslySetInnerHTML={{ __html: post.legacyContent ?? "" }} />
          )}
        </div>
      </Section>
    </>
  )
}
