import Link from "next/link"

import { RegisterButton } from "@/components/site/auth-buttons"
import { MobileMenu } from "@/components/site/mobile-menu"
import { NavShell } from "@/components/site/nav-shell"
import { navLinks } from "@/lib/content"

// A bar across the full width of the page: the logo, links and buttons, on a
// dark, blurred background (NavShell). The MLH badge hangs from the right end.
export function Navbar() {
  return (
    <NavShell>
      <div className="flex h-16 items-center justify-between gap-6 pr-2 pl-4 sm:pr-4 sm:pl-8">
        <Link
          href="/"
          aria-label="St. John's Hacks home"
          className="shrink-0 rounded-full font-display text-2xl leading-none tracking-tight whitespace-nowrap text-primary uppercase outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          St. John&rsquo;s Hacks
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              className="rounded-full text-base font-medium whitespace-nowrap text-white/85 outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-ring/60"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4 self-stretch sm:gap-6">
          <div className="hidden items-center gap-1 lg:flex">
            {/* Styled like the hero's button: square-ish corners, bold capitals
                and a red glow that grows on hover (a little smaller to fit the bar). */}
            <RegisterButton className="h-10 rounded-md bg-clip-border px-7 text-sm font-bold tracking-wide uppercase shadow-[0_0_14px_2px_rgba(207,16,45,0.5)] duration-300 hover:bg-primary hover:shadow-[0_0_24px_6px_rgba(207,16,45,0.75)]" />
          </div>
          <MobileMenu />
          {/* MLH trust badge: pinned to the top of the bar and hanging below it. */}
          <a
            id="mlh-trust-badge"
            href="https://www.mlh.com/na?utm_source=na-hackathon&utm_medium=TrustBadge&utm_campaign=2027-season&utm_content=gray"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-[10vw] max-w-[100px] min-w-[60px] shrink-0 self-start outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://logged-assets.s3.amazonaws.com/trust-badge/2027/mlh-trust-badge-2027-red.svg"
              alt="Major League Hacking 2027 Hackathon Season"
              className="w-full"
            />
          </a>
        </div>
      </div>
    </NavShell>
  )
}
