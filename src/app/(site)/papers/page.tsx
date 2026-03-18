import { sanityFetch } from "@/sanity/lib/client"
import { ALL_PAPERS } from "@/sanity/lib/queries"
import { PapersPageClient } from "@/components/papers/papers-page-client"
import { Paper } from "@/types"

export default async function PapersPage() {
  const papers = await sanityFetch<Paper[]>({ query: ALL_PAPERS, tags: ["paper"] })
  return <PapersPageClient papers={papers} />
}
