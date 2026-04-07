import { sanityFetch } from "@/sanity/lib/client"
import { ALL_REPORTS } from "@/sanity/lib/queries"
import { ReportsPageClient } from "@/components/reports/reports-page-client"
import { ReplicationReport } from "@/types"

export default async function ReportsPage() {
  const reports = await sanityFetch<ReplicationReport[]>({ query: ALL_REPORTS, tags: ["replicationReport"] })
  return <ReportsPageClient reports={reports} />
}
