import { Section } from "@/components/layout/section"
import { Button } from "@/components/ui/button"

export function CTA() {
  return (
    <Section bg="orange" className="py-20">
      <div className="text-center text-white">
        <h2 className="text-3xl md:text-4xl text-white">Get Involved</h2>
        <p className="mt-4 text-white/80 max-w-xl mx-auto text-lg">
          Join 132+ fellows working to improve the credibility of science through
          replication research.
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
