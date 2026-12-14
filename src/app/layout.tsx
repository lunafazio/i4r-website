import type { Metadata } from "next"
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"
import { SITE_URL, shareMetadata } from "@/lib/metadata"

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
})

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Institute for Replication (I4R)",
    template: "%s | I4R",
  },
  description:
    "The Institute for Replication improves the credibility of science by systematically reproducing and replicating empirical research.",
  ...shareMetadata({}),
  verification: {
    google: "xueRefB3QOvOehbMSbs_3Dyconeb3qBNVq8pJoLO--c",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${plusJakarta.variable}`}>{children}</body>
    </html>
  )
}
