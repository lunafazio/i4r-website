import { Section } from "@/components/layout/section"
import { Card } from "@/components/ui/card"
import Link from "next/link"

const pillars = [
  {
    title: "Games & Events",
    description:
      "We organize replication games worldwide, bringing together researchers to reproduce and replicate influential studies in economics and social sciences.",
    href: "/games",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: "Discussion Papers",
    description:
      "Our growing collection of 232+ discussion papers documents reproduction and replication attempts, contributing to a transparent scientific record.",
    href: "/papers",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: "Replication Tools",
    description:
      "We develop and curate tools that help researchers verify, reproduce, and build upon existing empirical work more efficiently.",
    href: "/tools",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
]

export function Pillars() {
  return (
    <Section>
      <div className="text-center mb-12">
        <h2>What We Do</h2>
        <p className="mt-3 text-muted max-w-2xl mx-auto">
          Three pillars driving credibility in empirical research
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {pillars.map((pillar) => (
          <Link key={pillar.title} href={pillar.href}>
            <Card hover className="h-full">
              <div className="text-orange mb-4">{pillar.icon}</div>
              <h3 className="text-xl mb-3">{pillar.title}</h3>
              <p className="text-muted text-base leading-relaxed">{pillar.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </Section>
  )
}
