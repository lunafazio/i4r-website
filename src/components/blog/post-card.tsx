import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BlogPost } from "@/types"
import { formatDate } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"

interface PostCardProps {
  post: BlogPost
  featured?: boolean
}

export function PostCard({ post, featured = false }: PostCardProps) {
  if (featured) {
    return (
      <Link href={`/blog/${post.slug}`}>
        <Card hover className="overflow-hidden p-0">
          <div className="flex flex-col md:flex-row">
            {post.featuredImage && (
              <div className="relative w-full md:w-1/2 aspect-[16/9] md:aspect-auto md:min-h-[280px]">
                <Image
                  src={post.featuredImage}
                  alt={post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            )}
            <div className={`p-8 ${post.featuredImage ? "md:w-1/2" : "w-full"}`}>
              <Badge className="mb-4">{post.category}</Badge>
              <h2 className="text-2xl md:text-3xl mb-4">{post.title}</h2>
              <p className="text-muted text-base leading-relaxed mb-4 line-clamp-3">{post.excerpt}</p>
              <p className="text-sm text-muted">
                {formatDate(post.date)} &middot; {post.author}
              </p>
            </div>
          </div>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/blog/${post.slug}`}>
      <Card hover className="h-full flex flex-col overflow-hidden p-0">
        {post.featuredImage && (
          <div className="relative w-full aspect-[16/9]">
            <Image
              src={post.featuredImage}
              alt={post.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
  )
}
