import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Project } from "@/types"
import { formatDate } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"

interface ProjectCardProps {
  project: Project
  featured?: boolean
}

function StatusBadge({ status }: { status?: "ongoing" | "completed" }) {
  if (!status) return null
  const label = status === "ongoing" ? "Ongoing" : "Completed"
  const classes =
    status === "ongoing"
      ? "bg-orange/10 text-orange border-orange/20"
      : "bg-emerald-50 text-emerald-700 border-emerald-200"
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${classes}`}
    >
      {label}
    </span>
  )
}

export function ProjectCard({ project, featured = false }: ProjectCardProps) {
  if (featured) {
    return (
      <Link href={`/projects/${project.slug}`}>
        <Card hover className="overflow-hidden p-0">
          <div className="flex flex-col md:flex-row">
            {project.featuredImage && (
              <div className="relative w-full md:w-1/2 aspect-[16/9] md:aspect-auto md:min-h-[280px]">
                <Image
                  src={project.featuredImage}
                  alt={project.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            )}
            <div className={`p-8 ${project.featuredImage ? "md:w-1/2" : "w-full"}`}>
              <div className="flex items-center gap-2 mb-4">
                <Badge>{project.category}</Badge>
                <StatusBadge status={project.status} />
              </div>
              <h2 className="text-2xl md:text-3xl mb-4">{project.title}</h2>
              <p className="text-muted text-base leading-relaxed mb-4 line-clamp-3">{project.excerpt}</p>
              <p className="text-sm text-muted">
                {formatDate(project.date)} &middot; {project.author}
              </p>
            </div>
          </div>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/projects/${project.slug}`}>
      <Card hover className="h-full flex flex-col overflow-hidden p-0">
        {project.featuredImage && (
          <div className="relative w-full aspect-[16/9]">
            <Image
              src={project.featuredImage}
              alt={project.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
        )}
        <div className="p-6 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-4">
            <Badge>{project.category}</Badge>
            <StatusBadge status={project.status} />
          </div>
          <h3 className="text-lg mb-2 line-clamp-2">{project.title}</h3>
          <p className="text-muted text-sm mb-4 line-clamp-3 flex-1">{project.excerpt}</p>
          <p className="text-xs text-muted">
            {formatDate(project.date)} &middot; {project.author}
          </p>
        </div>
      </Card>
    </Link>
  )
}
