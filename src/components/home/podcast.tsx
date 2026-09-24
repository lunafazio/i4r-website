import { Section } from "@/components/layout/section"
import { Button } from "@/components/ui/button"

export function Podcast() {
  return (
    <Section>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-sm font-semibold text-orange uppercase tracking-wider mb-3 font-[family-name:var(--font-plus-jakarta)]">
            Podcast
          </p>
          <h2 className="text-3xl md:text-4xl">
            Allegedly Does
            <br />
            Not Replicate
          </h2>
          <p className="mt-4 text-muted leading-relaxed">
            Our podcast explores the replication crisis, discusses controversial findings, and
            interviews researchers working to improve the credibility of science. New episodes
            regularly.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              href="https://open.spotify.com/show/1gH9YRve1SpkH8OvaWI0i7"
              variant="primary"
              size="sm"
              external
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
              </svg>
              Spotify
            </Button>
            <Button
              href="https://www.youtube.com/@i4replication"
              variant="primary"
              size="sm"
              external
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
              YouTube
            </Button>
          </div>
        </div>
        <div className="bg-cream rounded-2xl p-8 flex items-center justify-center min-h-[280px]">
          <div className="text-center">
            <div className="w-24 h-24 bg-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-orange" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
              </svg>
            </div>
            <p className="font-[family-name:var(--font-fraunces)] text-xl font-semibold text-charcoal">
              Allegedly Does Not Replicate
            </p>
            <p className="text-sm text-muted mt-1">The I4R Podcast</p>
          </div>
        </div>
      </div>
    </Section>
  )
}
