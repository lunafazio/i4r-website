import Image from "next/image"
import { Card } from "@/components/ui/card"
import { TeamMember } from "@/types"

interface ScientistsProps {
  members: TeamMember[]
}

export function Scientists({ members }: ScientistsProps) {
  if (members.length === 0) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {members.map((member) => (
        <Card key={member.name} className="p-4 flex flex-row gap-3 items-start">
          {member.photo && (
            <div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0">
              <Image
                src={member.photo}
                alt={member.name}
                fill
                className="object-cover"
                sizes="56px"
              />
            </div>
          )}
          <div>
            <h4 className="font-[family-name:var(--font-fraunces)] text-base font-semibold text-charcoal">
              {member.name}
            </h4>
            {member.title && (
              <p className="text-xs text-orange font-medium mt-1 font-[family-name:var(--font-plus-jakarta)]">
                {member.title}
              </p>
            )}
            <p className="text-xs text-muted mt-1">{member.institution}</p>
          </div>
        </Card>
      ))}
    </div>
  )
}
