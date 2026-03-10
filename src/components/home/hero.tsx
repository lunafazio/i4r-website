import { Section } from "@/components/layout/section"
import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <Section bg="cream" className="py-28 md:py-36">
      <div className="max-w-3xl">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
          Institute for
          <br />
          <span className="text-orange">Replication</span>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-slate max-w-2xl leading-relaxed">
          Improving the credibility of science by systematically reproducing and
          replicating important empirical research in the social sciences.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Button href="/papers" size="lg">
            Explore Papers
          </Button>
          <Button href="/about" variant="outline" size="lg">
            Learn More
          </Button>
        </div>
      </div>
    </Section>
  )
}
