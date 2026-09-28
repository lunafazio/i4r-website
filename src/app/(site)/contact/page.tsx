import { Metadata } from "next"
import { Section } from "@/components/layout/section"
import { ContactForm } from "@/components/contact/contact-form"

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Institute for Replication.",
}

export default function ContactPage() {
  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>Contact Us</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Interested in replication research? We&apos;d love to hear from you.
        </p>
      </Section>

      <Section>
        <div className="max-w-2xl mx-auto">
          <h2 className="mb-6">Send us a message</h2>
          <ContactForm />
          <p className="mt-6 text-sm text-muted">
            Prefer email? Write to us directly at{" "}
            <a
              href="mailto:instituteforreplication@gmail.com"
              className="text-orange underline underline-offset-2 break-all"
            >
              instituteforreplication@gmail.com
            </a>
            .
          </p>
        </div>
      </Section>
    </>
  )
}
