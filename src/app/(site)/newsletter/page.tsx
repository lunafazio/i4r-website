import { Metadata } from "next"
import { Section } from "@/components/layout/section"

export const metadata: Metadata = {
  title: "Newsletter",
  description:
    "Subscribe to the Institute for Replication newsletter for updates on replication reports, games, papers, and events.",
}

export default function NewsletterPage() {
  return (
    <Section className="py-24">
      <h1 className="sr-only">Newsletter</h1>
      <div className="max-w-2xl mx-auto">
        <iframe
          src="https://preview.mailerlite.io/forms/2570966/197683372335564470/share"
          title="Subscribe to the I4R newsletter"
          className="w-full h-[340px] rounded-lg overflow-hidden"
          loading="lazy"
        />
        <p className="mt-6 text-center text-muted text-sm">
          Form not loading?{" "}
          <a
            href="https://preview.mailerlite.io/forms/2570966/197683372335564470/share"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-orange transition-colors"
          >
            Open it in a new tab
          </a>
          .
        </p>
      </div>
    </Section>
  )
}
