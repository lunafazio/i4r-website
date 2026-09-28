import Link from "next/link"
import { navigation } from "@/data/navigation"

export function Footer() {
  return (
    <footer className="bg-charcoal text-white py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <Link href="/" className="font-[family-name:var(--font-fraunces)] text-2xl font-bold">
              I<span className="text-orange">4</span>R
            </Link>
            <p className="mt-4 text-gray-400 text-sm leading-relaxed">
              The Institute for Replication improves the credibility of science by systematically
              reproducing and replicating empirical research.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-[family-name:var(--font-plus-jakarta)] text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">
              Pages
            </h4>
            <nav className="flex flex-col gap-2">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-gray-300 hover:text-white transition-colors font-[family-name:var(--font-plus-jakarta)]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/newsletter"
                className="text-sm text-gray-300 hover:text-white transition-colors font-[family-name:var(--font-plus-jakarta)]"
              >
                Newsletter
              </Link>
            </nav>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-[family-name:var(--font-plus-jakarta)] text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">
              Connect
            </h4>
            <div className="flex flex-col gap-2 text-sm text-gray-300">
              <a
                href="https://x.com/I4Replication"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors font-[family-name:var(--font-plus-jakarta)]"
              >
                Twitter / X
              </a>
              <a
                href="https://bsky.app/profile/i4replication.bsky.social"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors font-[family-name:var(--font-plus-jakarta)]"
              >
                Bluesky
              </a>
              <a
                href="https://www.linkedin.com/company/institute-for-replication/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors font-[family-name:var(--font-plus-jakarta)]"
              >
                LinkedIn
              </a>
              <a
                href="https://www.youtube.com/@i4replication"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors font-[family-name:var(--font-plus-jakarta)]"
              >
                YouTube
              </a>
              <a
                href="mailto:instituteforreplication@gmail.com"
                className="hover:text-white transition-colors font-[family-name:var(--font-plus-jakarta)] break-all"
              >
                instituteforreplication@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-8 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Institute for Replication. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
