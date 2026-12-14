import { Metadata } from "next"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import { PortableText, type PortableTextComponents } from "@portabletext/react"
import Image from "next/image"
import { Section } from "@/components/layout/section"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { sanityFetch, urlForImage } from "@/sanity/lib/client"
import { POST_BY_SLUG, POST_SLUGS } from "@/sanity/lib/queries"
import { formatDate } from "@/lib/utils"
import { sanityShareImageUrl, shareMetadata } from "@/lib/metadata"

// Word/WordPress footnote anchors come in pairs: a forward ref (#_ftnN) in the
// body and a back-ref (#_ftnrefN) in the footnote definition. Portable Text
// drops the HTML id targets, so the links jump nowhere. Give each link the id
// its partner points at so the round-trip works.
function footnoteAnchorId(href: string): string | undefined {
  if (!href.startsWith("#")) return undefined
  const t = href.slice(1)
  if (t.startsWith("_ftnref")) return "_ftn" + t.slice("_ftnref".length)
  if (t.startsWith("_ftn")) return "_ftnref" + t.slice("_ftn".length)
  return undefined
}

function parseYouTube(url?: string): { id?: string; start?: number } {
  if (!url) return {}
  try {
    const u = new URL(url)
    const id = u.hostname.includes("youtu.be") ? u.pathname.slice(1) : u.searchParams.get("v") || undefined
    const t = u.searchParams.get("t") || u.searchParams.get("start")
    const start = t ? parseInt(t, 10) : NaN
    return { id: id || undefined, start: Number.isFinite(start) ? start : undefined }
  } catch {
    return {}
  }
}

const portableTextComponents: PortableTextComponents = {
  types: {
    image: ({ value }: { value: { asset?: { _ref: string }; alt?: string } }) => {
      if (!value?.asset?._ref) return null
      const url = urlForImage(value).width(1600).fit("max").auto("format").url()
      // Asset _ref encodes dimensions: image-{id}-{width}x{height}-{format}
      const [width, height] = value.asset._ref.split("-")[2].split("x").map(Number)
      return (
        <figure className="my-8">
          <Image
            src={url}
            alt={value.alt ?? ""}
            width={width}
            height={height}
            className="w-full h-auto rounded-xl"
            sizes="(max-width: 768px) 100vw, 768px"
          />
          {value.alt && (
            <figcaption className="mt-2 text-sm text-muted text-center">{value.alt}</figcaption>
          )}
        </figure>
      )
    },
    youtube: ({ value }: { value: { url?: string } }) => {
      const { id, start } = parseYouTube(value?.url)
      if (!id) return null
      const src = `https://www.youtube.com/embed/${id}${start ? `?start=${start}` : ""}`
      return (
        <figure className="my-8">
          <div className="relative w-full aspect-video overflow-hidden rounded-xl">
            <iframe
              src={src}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              className="absolute inset-0 h-full w-full"
            />
          </div>
        </figure>
      )
    },
  },
  marks: {
    link: ({ value, children }: { value?: { href?: string }; children?: ReactNode }) => {
      const href = value?.href ?? ""
      const id = footnoteAnchorId(href)
      const external = /^https?:\/\//i.test(href)
      return (
        <a
          href={href}
          id={id}
          className={id ? "scroll-mt-24" : undefined}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      )
    },
  },
}

interface Post {
  slug: { current: string }
  title: string
  date: string
  author: string
  category: string
  excerpt: string
  featuredImage?: string
  featuredImageDimensions?: { width: number; height: number; aspectRatio: number }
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
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    ...shareMetadata({
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      image: post.featuredImage
        ? sanityShareImageUrl(post.featuredImage, post.featuredImageDimensions?.aspectRatio)
        : undefined,
    }),
  }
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
            {post.featuredImageDimensions && post.featuredImageDimensions.aspectRatio > 2 ? (
              // Ultra-wide banners (e.g. funding text screenshots) would lose their
              // sides under the 2:1 crop, so render them at natural aspect instead.
              <Image
                src={post.featuredImage}
                alt={post.title}
                width={post.featuredImageDimensions.width}
                height={post.featuredImageDimensions.height}
                className="w-full h-auto rounded-xl"
                sizes="(max-width: 768px) 100vw, 768px"
                priority
              />
            ) : (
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
            )}
          </div>
        </Section>
      )}

      <Section>
        <div className="max-w-3xl mx-auto prose">
          {post.body && post.body.length > 0 && (
            <PortableText value={post.body} components={portableTextComponents} />
          )}
        </div>
      </Section>
    </>
  )
}
