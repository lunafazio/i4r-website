import { Metadata } from "next"
import { Section } from "@/components/layout/section"
import { Card } from "@/components/ui/card"
import { ContactForm } from "@/components/contact/contact-form"

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Institute for Replication.",
}

const actions = [
  {
    title: "Become a Fellow",
    description: "Join our global network of researchers committed to reproducible science.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ),
  },
  {
    title: "Host a Game",
    description: "Organize a replication game at your institution or conference.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: "Support Our Work",
    description: "Learn about partnership and funding opportunities with I4R.",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
]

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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {actions.map((action) => (
            <Card key={action.title} className="text-center">
              <div className="text-orange mx-auto mb-3">{action.icon}</div>
              <h3 className="text-lg mb-2">{action.title}</h3>
              <p className="text-sm text-muted">{action.description}</p>
            </Card>
          ))}
        </div>

        <div className="max-w-2xl mx-auto">
          <h2 className="mb-6">Send us a message</h2>
          <ContactForm />
        </div>
      </Section>
    </>
  )
}
