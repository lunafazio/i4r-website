import { Section } from "@/components/layout/section"
import { Button } from "@/components/ui/button"
import { sanityFetch } from "@/sanity/lib/client"
import { FELLOW_COUNT } from "@/sanity/lib/queries"

export async function CTA() {
  // Read the count rather than hardcoding it — /about already renders
  // fellows.length, so a literal here drifts every time the sync runs.
  const count = await sanityFetch<number>({ query: FELLOW_COUNT, tags: ["fellow"] })

  return (
    <Section bg="orange" className="py-20">
      <div className="text-center text-white">
        <h2 className="text-3xl md:text-4xl text-white">Get Involved</h2>
        <p className="mt-4 text-white/80 max-w-xl mx-auto text-lg">
          Join {count > 0 ? `${count}+` : "our"} fellows working to improve the
          credibility of science through replication research.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button href="/contact" variant="secondary" size="lg">
            Contact Us
          </Button>
          <Button
            href="/games"
            variant="ghost"
            size="lg"
            className="text-white border-2 border-white/30 hover:bg-white/10"
          >
            Join a Game
          </Button>
        </div>
      </div>
    </Section>
  )
}
