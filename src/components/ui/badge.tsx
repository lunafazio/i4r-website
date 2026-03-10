import { cn } from "@/lib/utils"

interface BadgeProps {
  children: React.ReactNode
  variant?: "default" | "orange" | "muted"
  className?: string
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const variants = {
    default: "bg-orange-light text-orange",
    orange: "bg-orange text-white",
    muted: "bg-gray-100 text-muted",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold font-[family-name:var(--font-plus-jakarta)]",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
