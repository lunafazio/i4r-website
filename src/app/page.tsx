import { Hero } from "@/components/home/hero"
import { Pillars } from "@/components/home/pillars"
import { BlogPreview } from "@/components/home/blog-preview"
import { Podcast } from "@/components/home/podcast"
import { Sponsors } from "@/components/home/sponsors"
import { CTA } from "@/components/home/cta"

export default function HomePage() {
  return (
    <>
      <Hero />
      <Pillars />
      <BlogPreview />
      <Podcast />
      <Sponsors />
      <CTA />
    </>
  )
}
