import { cn } from "@/lib/utils"

interface SectionProps {
  children: React.ReactNode
  className?: string
  bg?: "white" | "cream" | "orange"
  id?: string
}

export function Section({ children, className, bg = "white", id }: SectionProps) {
  const bgs = {
    white: "bg-white",
    cream: "bg-cream",
    orange: "bg-orange",
  }

  return (
    <section id={id} className={cn("py-20", bgs[bg], className)}>
      <div className="max-w-6xl mx-auto px-6">{children}</div>
    </section>
  )
}
