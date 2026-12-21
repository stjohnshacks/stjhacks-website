import Link from "next/link"

import { cn } from "@/lib/utils"

/**
 * The slim bar on pages away from the home page: the name, which links home.
 * `sticky` keeps it pinned to the top while the page scrolls under it (dark
 * and blurred, like the home page's navbar once you scroll). `backLink` adds
 * "Back to the site" on the right.
 */
export function SimpleHeader({ sticky = false, backLink = true }: { sticky?: boolean; backLink?: boolean }) {
  return (
    <header
      className={cn(
        "relative z-20 flex h-16 shrink-0 items-center justify-between px-4 sm:px-8",
        sticky && "sticky top-0 border-b border-white/10 bg-background/70 backdrop-blur-md",
      )}
    >
      <Link
        href="/"
        aria-label="St. John's Hacks home"
        // The site's logo: the name in red, in the display font.
        className="rounded-full font-display text-2xl leading-none tracking-tight whitespace-nowrap text-primary uppercase outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        St. John&rsquo;s Hacks
      </Link>
      {backLink && (
        <Link
          href="/"
          className="rounded-full text-sm font-medium text-white/75 outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          &larr; Back to the site
        </Link>
      )}
    </header>
  )
}
