import type { Metadata } from "next"

import { Footer } from "@/components/site/footer"
import { Navbar } from "@/components/site/navbar"
import { SponsorLogo } from "@/components/site/sponsor-logo"
import { Button } from "@/components/ui/button"
import { currentSponsors, pastSponsors, sponsors, type Sponsor } from "@/lib/content"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Sponsors | St. John's Hacks",
  description: `The companies and partners behind St. John's Hacks ${sponsors.year}, and the sponsors from past years.`,
  alternates: { canonical: "/sponsors" },
}

// Everyone who sponsors St. John's Hacks: this year's sponsors with a little
// about each, the sponsors from past years, and how to become one. The words
// and the list live in lib/content.ts (sponsors).
export default function SponsorsPage() {
  const { page } = sponsors
  return (
    <>
      {/* The landing page's navbar (fixed to the top), so main starts below it. */}
      <Navbar />
      <main className="flex-1 pt-16">
        <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-20 sm:px-8 sm:pt-16 sm:pb-28">
          <h1 className="text-center font-display text-6xl leading-none tracking-tight text-primary uppercase sm:text-8xl">
            {page.heading}
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-center text-lg leading-relaxed text-white/85">{page.intro}</p>

          {/* This year's sponsors: no heading on screen (the page title covers it). */}
          <Section label={`${sponsors.year} sponsors`}>
            {currentSponsors.length > 0 ? (
              // Each sponsor in its own box, outlined like the registration form's,
              // in a four-column grid: large cards take the full row, normal
              // ones half, small ones a quarter (half on phones).
              <ul className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                {currentSponsors.map((sponsor) => (
                  <li key={sponsor.name} className={CARD_SPAN[sponsor.size ?? "normal"]}>
                    <SponsorCard sponsor={sponsor} size={sponsor.size ?? "normal"} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-lg text-white/80">{sponsors.comingSoon}</p>
            )}
          </Section>

          {pastSponsors.length > 0 && (
            <Section heading={page.pastHeading}>
              {/* The same small cards as this year's, with the years they sponsored. */}
              <ul className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                {pastSponsors.map((sponsor) => (
                  <li key={sponsor.name}>
                    <SponsorCard
                      sponsor={sponsor}
                      size="small"
                      years={sponsor.years.filter((year) => year < sponsors.year).sort()}
                    />
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <section className="mt-20 rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:mt-28 sm:px-12 sm:py-14">
            <h2 className="font-display text-4xl leading-none tracking-tight uppercase sm:text-6xl">
              {page.callToAction.heading}
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed">{page.callToAction.body}</p>
            <Button
              variant="secondary"
              size="lg"
              nativeButton={false}
              render={<a href={sponsors.contactHref} />}
              className="mt-6 bg-white text-primary hover:bg-white/90"
            >
              {sponsors.contactLabel}
            </Button>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}

/**
 * A section of the page, with its heading in red, or (with label`n * instead) no heading on screen, just a name for screen readers.
 */
function Section({ heading, label, children }: { heading?: string; label?: string; children: React.ReactNode }) {
  return (
    // Less space above a section with no heading (the first one, right under
    // the intro); more above one with a heading.
    <section className={heading ? "mt-16 sm:mt-24" : "mt-8 sm:mt-10"} aria-label={heading ? undefined : label}>
      {heading && (
        <h2 className="mb-8 font-display text-3xl leading-none tracking-tight text-primary uppercase sm:mb-10 sm:text-5xl">
          {heading}
        </h2>
      )}
      <div>{children}</div>
    </section>
  )
}

/** How wide a sponsor's logo tile is in its card, by its size. */
const LOGO_WIDTH = { large: "max-w-md sm:max-w-lg", wide: "max-w-sm", normal: "max-w-xs", small: "" }
const LOGO_SIZES = { large: "32rem", wide: "24rem", normal: "20rem", small: "(min-width: 640px) 16rem, 50vw" }
/** How much of the four-column row a sponsor's card takes, by its size. */
const CARD_SPAN = { large: "col-span-2 sm:col-span-4", wide: "col-span-2 sm:col-span-4", normal: "col-span-2", small: "col-span-1" }

/**
 * One sponsor in an outlined box, like the registration form's: the logo at
 * the top, then the name (and, unless it's small, their description; for past
 * sponsors, their years), all centered. With a website, the whole card opens
 * it in a new tab and its outline turns red on hover.
 */
function SponsorCard({ sponsor, size, years }: { sponsor: Sponsor; size: keyof typeof LOGO_WIDTH; years?: number[] }) {
  const small = size === "small"
  const card = (
    <>
      <SponsorLogo sponsor={sponsor} sizes={LOGO_SIZES[size]} className={cn("aspect-[16/7] w-full", LOGO_WIDTH[size])} />
      <div>
        <h3 className={cn("font-bold tracking-tight text-white", small ? "text-base leading-snug" : "text-2xl")}>{sponsor.name}</h3>
        {/* Small cards are too narrow for a paragraph: logo and name only. */}
        {sponsor.about && !small && <p className="mx-auto mt-2 max-w-prose leading-relaxed text-white/80">{sponsor.about}</p>}
        {years && years.length > 0 && <p className="mt-1 text-sm text-muted-foreground">{years.join(" · ")}</p>}
      </div>
    </>
  )
  const box = cn(
    "flex h-full flex-col items-center gap-5 rounded-xl border border-input text-center",
    small ? "p-4 sm:gap-4 sm:p-5" : "p-5 sm:gap-6 sm:p-8",
  )
  if (!sponsor.href) return <div className={box}>{card}</div>
  return (
    <a
      href={sponsor.href}
      target="_blank"
      rel="noreferrer"
      className={cn(box, "outline-none transition-colors hover:border-primary focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/50")}
    >
      {card}
      <span className="sr-only"> (opens {sponsor.name}&rsquo;s site in a new tab)</span>
    </a>
  )
}