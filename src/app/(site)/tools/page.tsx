import { Metadata } from "next"
import { Section } from "@/components/layout/section"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { tools } from "@/data/tools"

export const metadata: Metadata = {
  title: "AI Engine",
  description: "AI-powered replication tools and resources developed by I4R.",
}

export default function ToolsPage() {
  return (
    <>
      <Section bg="cream" className="py-28">
        <h1>AI Engine</h1>
        <p className="mt-4 text-muted text-lg max-w-2xl">
          Resources and tools to help researchers verify, reproduce, and replicate empirical work.
        </p>
      </Section>

      <Section>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tools.map((tool) => (
            <Card key={tool.title} hover className="flex flex-col">
              <Badge className="w-fit mb-4">{tool.category}</Badge>
              <h3 className="text-xl mb-3">{tool.title}</h3>
              <p className="text-muted text-sm mb-6 flex-1 leading-relaxed">{tool.description}</p>
              <Button href={tool.url} size="sm" variant="outline" external className="w-fit">
                Learn More &rarr;
              </Button>
            </Card>
          ))}
        </div>
        {tools.length === 0 && (
          <p className="text-center text-muted py-12">Tools coming soon.</p>
        )}
      </Section>
    </>
  )
}
