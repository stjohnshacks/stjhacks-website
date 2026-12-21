import Link from "next/link"

import { SponsorLogo } from "@/components/site/sponsor-logo"
import { Button } from "@/components/ui/button"
import { currentSponsors, sponsors } from "@/lib/content"

// This year's sponsors on the home page: their logos sliding across the
// page, and a link on to /sponsors for more about each of them, the sponsors
// from past years, and how to become one.
export function Sponsors() {
  return (
    <section id="sponsors" className="bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-8 sm:pt-16">
        <h2 className="font-display text-6xl uppercase tracking-tight sm:text-8xl">
          {sponsors.heading} {sponsors.year}
        </h2>
        {currentSponsors.length === 0 && <p className="mt-4 text-lg">{sponsors.comingSoon}</p>}
      </div>

      {currentSponsors.length > 0 && <LogoMarquee />}

      <div className="flex justify-center px-4 pb-12 sm:pb-16">
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<Link href={sponsors.viewAllHref} />}
          className="border-2 border-white bg-transparent text-white hover:bg-white hover:text-primary"
        >
          {sponsors.viewAllLabel}
        </Button>
      </div>
    </section>
  )
}

// This year's sponsor logos sliding from right to left across the full width
// of the page, on a loop that never stops, even on hover. The row is doubled
// and slid by one copy's width so there's no seam. With reduced motion it
// stands still and can be scrolled sideways by hand instead. The edges fade
// into the section.
function LogoMarquee() {
  return (
    <div
      role="region"
      aria-label={`${sponsors.year} sponsors`}
      className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:overflow-x-auto"
    >
      {/* Vertical padding inside the clipped strip leaves room for a card to
          lift and glow on hover without being cut off. */}
      <div className="flex w-max animate-ticker py-8 motion-reduce:animate-none">
        <LogoRow />
        <LogoRow hidden />
      </div>
    </div>
  )
}

// One copy of the row. There are enough copies of the list to fill a wide
// screen even with only a few sponsors.
function LogoRow({ hidden = false }: { hidden?: boolean }) {
  const repeats = Math.max(1, Math.ceil(8 / currentSponsors.length))
  const items = Array.from({ length: repeats }, () => currentSponsors).flat()
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8">
      {items.map((sponsor, i) => {
        // Only the first copy of the list is read out and reachable by Tab;
        // the repeats are just there to keep the loop full.
        const repeat = hidden || i >= currentSponsors.length
        const card = (
          <SponsorLogo
            sponsor={sponsor}
            sizes="(min-width: 640px) 320px, 256px"
            className="h-28 w-64 shadow-lg shadow-black/20 transition-[translate,box-shadow] duration-300 group-hover/logo:-translate-y-1 group-hover/logo:shadow-[0_0_18px_6px_rgba(255,255,255,0.95),0_0_48px_16px_rgba(255,255,255,0.6)] sm:h-36 sm:w-80"
          />
        )
        return (
          <li key={i} aria-hidden={repeat || undefined} className="shrink-0">
            {sponsor.href ? (
              <a
                href={sponsor.href}
                target="_blank"
                rel="noreferrer"
                tabIndex={repeat ? -1 : undefined}
                className="group/logo block rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-white/70"
              >
                {card}
                {!repeat && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            ) : (
              card
            )}
          </li>
        )
      })}
    </ul>
  )
}
