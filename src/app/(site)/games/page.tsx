import { sanityFetch } from "@/sanity/lib/client"
import { ALL_EVENTS } from "@/sanity/lib/queries"
import { GamesPageClient } from "@/components/games/games-page-client"
import { GameEvent } from "@/types"

export default async function GamesPage() {
  const events = await sanityFetch<GameEvent[]>({ query: ALL_EVENTS, tags: ["gameEvent"] })
  return <GamesPageClient events={events} />
}
