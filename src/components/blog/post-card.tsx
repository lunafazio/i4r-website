import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BlogPost } from "@/types"
import { formatDate } from "@/lib/utils"
import Link from "next/link"

interface PostCardProps {
  post: BlogPost
  featured?: boolean
}

export function PostCard({ post, featured = false }: PostCardProps) {
  if (featured) {
    return (
      <Link href={`/blog/${post.slug}`}>
        <Card hover className="p-8">
          <Badge className="mb-4">{post.category}</Badge>
          <h2 className="text-2xl md:text-3xl mb-4">{post.title}</h2>
          <p className="text-muted text-base leading-relaxed mb-4 line-clamp-3">{post.excerpt}</p>
          <p className="text-sm text-muted">
            {formatDate(post.date)} &middot; {post.author}
          </p>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/blog/${post.slug}`}>
      <Card hover className="h-full flex flex-col">
        <Badge className="w-fit mb-4">{post.category}</Badge>
        <h3 className="text-lg mb-2 line-clamp-2">{post.title}</h3>
        <p className="text-muted text-sm mb-4 line-clamp-3 flex-1">{post.excerpt}</p>
        <p className="text-xs text-muted">
          {formatDate(post.date)} &middot; {post.author}
        </p>
      </Card>
    </Link>
  )
}
