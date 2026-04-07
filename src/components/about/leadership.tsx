import Image from "next/image"
import { Card } from "@/components/ui/card"
import { TeamMember } from "@/types"

interface LeadershipProps {
  members: TeamMember[]
}

export function Leadership({ members }: LeadershipProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {members.map((member) => (
        <Card key={member.name} className="flex flex-row gap-4 items-start">
          {member.photo && (
            <div className="relative w-20 h-20 rounded-full overflow-hidden shrink-0">
              <Image
                src={member.photo}
                alt={member.name}
                fill
                className="object-cover"
                sizes="80px"
              />
            </div>
          )}
          <div className="flex flex-col">
            <h3 className="text-xl">{member.name}</h3>
            <p className="text-orange font-medium text-sm mt-1 font-[family-name:var(--font-plus-jakarta)]">
              {member.title}
            </p>
            <p className="text-muted text-sm mt-1">{member.institution}</p>
            {member.url && (
              <a
                href={member.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-orange hover:text-orange-dark mt-2 font-[family-name:var(--font-plus-jakarta)]"
              >
                Website &rarr;
              </a>
            )}
          </div>
        </Card>
      ))}
    </div>
  )
}
