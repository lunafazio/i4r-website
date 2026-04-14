import { Metadata } from "next"
import { sanityFetch } from "@/sanity/lib/client"
import { ALL_PROJECTS } from "@/sanity/lib/queries"
import { ProjectsPageClient } from "@/components/projects/projects-page-client"

interface Project {
  slug: { current: string }
  title: string
  date: string
  author: string
  category: string
  excerpt: string
  featuredImage?: string
}

export const metadata: Metadata = {
  title: "Projects",
  description: "Research projects from the I4R community.",
}

export default async function ProjectsPage() {
  const projects = await sanityFetch<Project[]>({ query: ALL_PROJECTS, tags: ["project"] })
  return <ProjectsPageClient projects={projects} />
}
