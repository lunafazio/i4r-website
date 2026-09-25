import { Analytics } from "@vercel/analytics/next"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"

// Vercel Web Analytics lives here (not in the root layout) so that visits to
// the Sanity Studio at /studio are not counted as site traffic.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <Analytics />
    </>
  )
}
