import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GameEvent } from "@/types"
import { formatDate } from "@/lib/utils"

interface EventCardProps {
  event: GameEvent
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="text-lg">{event.title}</h3>
        <Badge variant={event.status === "upcoming" ? "orange" : "muted"} className="shrink-0">
          {event.status === "upcoming" ? "Upcoming" : "Past"}
        </Badge>
      </div>
      <div className="space-y-2 text-sm text-muted mb-4 flex-1">
        <p className="flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {formatDate(event.date)}
        </p>
        {event.location && (
          <p className="flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {event.location}
          </p>
        )}
        {event.organizers && (
          <p className="flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {event.organizers}
          </p>
        )}
        {event.deadline && (
          <p className="flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Deadline: {formatDate(event.deadline)}
          </p>
        )}
      </div>
      <p className="text-sm text-slate mb-4">{event.description}</p>
      {event.registrationUrl && event.status === "upcoming" && (
        <Button href={event.registrationUrl} size="sm" external className="w-fit">
          Register
        </Button>
      )}
    </Card>
  )
}
