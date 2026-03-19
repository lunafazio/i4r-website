import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-charcoal flex items-center">
      {/* Video background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        poster="/hero-bg.png"
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/hero.mp4" type="video/mp4" />
      </video>

      {/* Dark overlay — stronger gradient for text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal/80 via-charcoal/60 to-charcoal/40" aria-hidden="true" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 md:px-10 py-28 md:py-36 animate-[hero-fade-in_1s_ease-out]">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
            Institute for
            <br />
            <span className="text-orange drop-shadow-[0_2px_8px_rgba(255,121,63,0.3)]">Replication</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-white/90 max-w-2xl leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.3)]">
            Improving the credibility of science by systematically reproducing and
            replicating important empirical research in the social sciences.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button href="/papers" size="lg">
              Explore Papers
            </Button>
            <Button href="/about" variant="outline-light" size="lg">
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom fade to next section */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-cream to-transparent" aria-hidden="true" />
    </section>
  )
}
