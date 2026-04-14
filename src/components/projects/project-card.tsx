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
              <Badge className="mb-4">{project.category}</Badge>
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
          <Badge className="w-fit mb-4">{project.category}</Badge>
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
