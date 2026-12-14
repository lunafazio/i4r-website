import { Metadata } from "next"
import { notFound } from "next/navigation"
import { PortableText } from "@portabletext/react"
import Image from "next/image"
import { Section } from "@/components/layout/section"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { sanityFetch } from "@/sanity/lib/client"
import { PROJECT_BY_SLUG, PROJECT_SLUGS } from "@/sanity/lib/queries"
import { formatDate } from "@/lib/utils"
import { sanityShareImageUrl, shareMetadata } from "@/lib/metadata"

interface Project {
  slug: { current: string }
  title: string
  date: string
  author: string
  category: string
  status?: "ongoing" | "completed"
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
    query: PROJECT_SLUGS,
    revalidate: 0,
  })
  return slugs.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await sanityFetch<Project | null>({
    query: PROJECT_BY_SLUG,
    params: { slug },
    tags: ["project"],
  })
  if (!project) return {}
  return {
    title: project.title,
    description: project.excerpt,
    alternates: { canonical: `/projects/${slug}` },
    ...shareMetadata({
      title: project.title,
      description: project.excerpt,
      image: project.featuredImage ? sanityShareImageUrl(project.featuredImage, project.featuredImageDimensions?.aspectRatio) : undefined,
    }),
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = await sanityFetch<Project | null>({
    query: PROJECT_BY_SLUG,
    params: { slug },
    tags: ["project"],
  })

  if (!project) notFound()

  return (
    <>
      <Section bg="cream" className="py-28">
        <div className="max-w-3xl mx-auto">
          <Button href="/projects" variant="ghost" size="sm" className="mb-6">
            &larr; Back to Projects
          </Button>
          <div className="flex items-center gap-2 mb-4">
            {project.category && <Badge>{project.category}</Badge>}
            {project.status && (
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  project.status === "ongoing"
                    ? "bg-orange/10 text-orange border-orange/20"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                }`}
              >
                {project.status === "ongoing" ? "Ongoing" : "Completed"}
              </span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl">{project.title}</h1>
          <p className="mt-4 text-muted">
            {formatDate(project.date)} &middot; {project.author}
          </p>
        </div>
      </Section>

      {project.featuredImage && (
        <Section className="pt-0 pb-0">
          <div className="max-w-3xl mx-auto">
            <div className="relative w-full aspect-[2/1] rounded-xl overflow-hidden">
              <Image
                src={project.featuredImage}
                alt={project.title}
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
          {project.body && project.body.length > 0 ? (
            <PortableText value={project.body} />
          ) : (
            <p className="text-muted">Project details coming soon.</p>
          )}
        </div>
      </Section>
    </>
  )
}
