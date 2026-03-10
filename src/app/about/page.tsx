import { Metadata } from "next"
import { Section } from "@/components/layout/section"
import { Leadership } from "@/components/about/leadership"
import { Board } from "@/components/about/board"
import { Scientists } from "@/components/about/scientists"
import { Fellows } from "@/components/about/fellows"
import { leadership, board, scientists, fellows } from "@/data/team"

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about the Institute for Replication, our mission, leadership, and fellows.",
}

export default function AboutPage() {
  return (
    <>
      <Section bg="cream" className="py-28">
        <div className="max-w-3xl">
          <h1>About I4R</h1>
          <p className="mt-6 text-lg text-slate leading-relaxed">
            The Institute for Replication (I4R) is an international organization dedicated to
            improving the credibility of science. We coordinate systematic reproductions and
            replications of important empirical research in the social sciences, with a focus on
            economics.
          </p>
          <p className="mt-4 text-muted leading-relaxed">
            Founded with the conviction that transparent, reproducible research is essential for
            scientific progress, I4R brings together a global network of researchers committed to
            verifying and building upon existing findings.
          </p>
        </div>
      </Section>

      <Section>
        <h2 className="mb-8">Leadership</h2>
        <Leadership members={leadership} />
      </Section>

      {board.length > 0 && (
        <Section bg="cream">
          <h2 className="mb-8">Board of Directors</h2>
          <Board members={board} />
        </Section>
      )}

      {scientists.length > 0 && (
        <Section>
          <h2 className="mb-8">Research Scientists</h2>
          <Scientists members={scientists} />
        </Section>
      )}

      <Section bg="cream">
        <h2 className="mb-8">Fellows</h2>
        <Fellows fellows={fellows} />
      </Section>
    </>
  )
}
