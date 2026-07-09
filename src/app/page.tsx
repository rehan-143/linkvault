import Link from "next/link";
import { Button } from "@/components/ui/button";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "LinkVault",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Create branded short links and see exactly who clicks, when, and from where.",
};

const liveLinks = [
  { slug: "launch", dest: "vercel.com", clicks: 142, live: true },
  { slug: "docs", dest: "nextjs.org/docs", clicks: 89, live: false },
  { slug: "resume", dest: "github.com/rehan-143", clicks: 31, live: false },
];

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col bg-surface-subtle">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-shell items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-ink text-xs font-bold text-white">
              LV
            </span>
            LinkVault
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-ink-muted hover:text-ink">
              Log in
            </Link>
            <Link href="/signup">
              <Button size="sm">Get started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero — asymmetric, with the product itself (not an abstraction) as the visual */}
      <section className="mx-auto grid w-full max-w-shell flex-1 grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-sm border border-border bg-white px-2.5 py-1 font-mono text-xs text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-pill bg-pulse pulse-ring" />
            $ track --every-click
          </p>

          <h1 className="mt-5 max-w-xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            The short link that doesn&apos;t go dark after you send it.
          </h1>

          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-muted">
            Most shorteners hide the click data or charge for it. LinkVault
            shows you the trend, the referrer, and the total — free,
            self-hosted, and open source.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/signup">
              <Button size="md">Create your first link</Button>
            </Link>
            <Link href="/login">
              <Button size="md" variant="secondary">
                I have an account
              </Button>
            </Link>
          </div>
          <p className="mt-3 font-mono text-xs text-ink-faint">
            demo login: demo@demo.com / demo1234
          </p>
        </div>

        {/* Signature element: the long→short compression, shown as the actual product chrome */}
        <div className="rounded-lg border border-border bg-white shadow-md">
          <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-pill bg-danger/70" />
            <span className="h-2.5 w-2.5 rounded-pill bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-pill bg-success/70" />
          </div>

          <div className="space-y-3 px-5 py-6">
            <p className="truncate font-mono text-[13px] text-ink-faint line-through decoration-ink-faint/60">
              yourcompany.com/campaigns/spring-2026/launch?utm_source=twitter
            </p>
            <div className="flex items-center gap-2 text-ink-faint">
              <span className="font-mono text-xs">compresses to</span>
              <span aria-hidden className="h-px flex-1 bg-border" />
            </div>
            <div className="flex items-center justify-between rounded-sm bg-accent-light px-3 py-2.5">
              <span className="font-mono text-sm font-semibold text-accent">
                linkvault.app/r/spring26
              </span>
              <span className="rounded-sm border border-accent/20 bg-white px-2 py-0.5 font-mono text-[11px] text-accent">
                copy
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-border bg-surface-subtle px-5 py-3 font-mono text-xs text-ink-muted">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute h-1.5 w-1.5 rounded-pill bg-pulse pulse-ring" />
              <span className="h-1.5 w-1.5 rounded-pill bg-pulse" />
            </span>
            1 click just now — twitter.com
          </div>
        </div>
      </section>

      {/* Feature showcase, styled as a real link log instead of icon cards */}
      <section className="border-t border-border bg-white py-16">
        <div className="mx-auto max-w-shell px-4 sm:px-6">
          <div className="max-w-lg">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Every link, still yours after it&apos;s shared
            </h2>
            <p className="mt-2 text-ink-muted">
              This is the exact table you&apos;ll see in your dashboard —
              search, sort, and click counts, live.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-lg border border-border">
            <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 border-b border-border bg-surface-subtle px-4 py-2.5 font-mono text-xs uppercase tracking-wide text-ink-faint">
              <span>Link</span>
              <span>Destination</span>
              <span>Clicks</span>
              <span>Status</span>
            </div>
            {liveLinks.map((l) => (
              <div
                key={l.slug}
                className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-4 border-b border-border px-4 py-3.5 font-mono text-sm last:border-b-0"
              >
                <span className="truncate text-ink">/r/{l.slug}</span>
                <span className="truncate text-ink-muted">{l.dest}</span>
                <span className="text-ink">{l.clicks}</span>
                <span className="flex items-center gap-1.5 text-xs text-ink-faint">
                  {l.live ? (
                    <>
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute h-1.5 w-1.5 rounded-pill bg-success pulse-ring" />
                        <span className="h-1.5 w-1.5 rounded-pill bg-success" />
                      </span>
                      live
                    </>
                  ) : (
                    "active"
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div>
              <h3 className="font-display text-base font-semibold text-ink">
                Search, sort, paginate
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                Server-side, so it stays fast past your first thousand links.
              </p>
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-ink">
                Referrer breakdown
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                See whether it was Twitter, a Slack drop, or a cold email that
                landed.
              </p>
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-ink">
                Own your data
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                Self-hosted, MIT-licensed. No third party sees your click
                data.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-border py-6 text-center text-sm text-ink-faint">
        Built for the Digital Heroes Full Stack Developer Trial ·{" "}
        <a href="https://github.com/rehan-143/linkvault" className="underline hover:text-ink">
          View source
        </a>
      </footer>
    </main>
  );
}