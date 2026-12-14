import type { Metadata } from "next"

export const SITE_URL = "https://www.i4replication.org"
export const SITE_NAME = "Institute for Replication (I4R)"

// 1200x630 logo card, used when a page has no image of its own.
export const DEFAULT_SHARE_IMAGE = {
  url: "/og-default.png",
  width: 1200,
  height: 630,
  alt: "Institute for Replication",
}

/**
 * Turn a Sanity CDN asset URL into a 1200x630 JPEG for link previews
 * (Bluesky, X, LinkedIn, Slack...). Images close to the 1.91:1 card shape are
 * cropped to fill it; anything much taller or wider (charts, text banners) is
 * letterboxed on the site background so labels and edges are not cut off.
 */
export function sanityShareImageUrl(assetUrl: string, aspectRatio?: number): string {
  const u = new URL(assetUrl)
  u.searchParams.set("w", "1200")
  u.searchParams.set("h", "630")
  if (aspectRatio && (aspectRatio < 1.5 || aspectRatio > 2.2)) {
    u.searchParams.set("fit", "fill")
    u.searchParams.set("bg", "FAFAF7")
  } else {
    u.searchParams.set("fit", "crop")
  }
  u.searchParams.set("fm", "jpg")
  u.searchParams.set("q", "85")
  return u.toString()
}

/**
 * Open Graph + Twitter card fields for a page. Next.js replaces (does not merge)
 * a parent's `openGraph`/`twitter` objects, so pages that set their own must
 * carry the image fallback themselves; this helper does that.
 */
export function shareMetadata({
  title,
  description,
  image,
  imageAlt,
  type = "website",
  publishedTime,
}: {
  title?: string
  description?: string
  image?: string
  imageAlt?: string
  type?: "website" | "article"
  publishedTime?: string
}): Pick<Metadata, "openGraph" | "twitter"> {
  const img = image ? { url: image, width: 1200, height: 630, alt: imageAlt ?? title ?? SITE_NAME } : DEFAULT_SHARE_IMAGE
  return {
    openGraph: {
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      ...(title && { title }),
      ...(description && { description }),
      ...(type === "article" && publishedTime && { publishedTime }),
      images: [img],
    },
    twitter: {
      card: "summary_large_image",
      ...(title && { title }),
      ...(description && { description }),
      images: [img],
    },
  }
}
