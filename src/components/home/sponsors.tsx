import { Section } from "@/components/layout/section"
import { sponsors } from "@/data/sponsors"

export function Sponsors() {
  return (
    <Section bg="cream">
      <div className="text-center mb-10">
        <p className="text-sm font-semibold text-muted uppercase tracking-wider font-[family-name:var(--font-plus-jakarta)]">
          Supported By
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-12 md:gap-16">
        {sponsors.map((sponsor) => (
          <a
            key={sponsor.name}
            href={sponsor.url}
            target="_blank"
            rel="noopener noreferrer"
            className="grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
            title={sponsor.name}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sponsor.logoUrl}
              alt={sponsor.name}
              className="h-12 md:h-16 max-w-[200px] md:max-w-[240px] w-auto object-contain"
            />
          </a>
        ))}
      </div>
    </Section>
  )
}
