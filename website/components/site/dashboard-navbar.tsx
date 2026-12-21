import Link from "next/link"
import { Suspense } from "react"

import { signOut } from "@/app/actions/auth"
import { NavShell } from "@/components/site/nav-shell"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { getCurrentMember } from "@/lib/server/auth"

// The dashboard's navbar: the same bar as the home page's (NavShell), with
// the side panel's open/close button and the name (linking home) on the
// left, and the signed-in email and Sign out on the right. With `sidebar`
// (the dashboard) it shows the side panel's button on phones, and must then
// sit inside SidebarProvider; without it (the registration page) there's no
// side panel. label adds a word after the name, also in red ("Organizer" on
// the admin pages).
export function DashboardNavbar({ sidebar = false, label }: { sidebar?: boolean; label?: string }) {
  return (
    <NavShell>
      {/* pl-4: the name starts 16px in, in line with the side panel's text and
          icons below it (its group's 8px padding + each item's 8px). */}
      <div className="flex h-16 items-center justify-between gap-6 pr-4 pl-4 sm:pr-8">
        <div className="flex items-center gap-1">
          {/* The side panel is always open on larger screens. On phones it
              can't fit, so this button slides it in (and only shows there). */}
          {sidebar && (
            <SidebarTrigger className="-ml-2 size-10 text-primary hover:bg-white/10 hover:text-primary md:hidden [&_svg]:size-6!" />
          )}
          <Link
            href="/"
            aria-label="St. John's Hacks home"
            className="shrink-0 rounded-full font-display text-2xl leading-none tracking-tight whitespace-nowrap text-primary uppercase outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
          >
            St. John&rsquo;s Hacks
          </Link>
          {label && (
            <span className="ml-2 flex items-center gap-2 font-display text-2xl leading-none tracking-tight whitespace-nowrap text-primary uppercase">
              {/* A dot between the name and the label. */}
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              {label}
            </span>
          )}
        </div>
        <div className="flex min-w-0 items-center gap-4">
          {/* Loaded per request, so it streams in after the bar. */}
          <Suspense fallback={null}>
            <SignedInEmail />
          </Suspense>          {/* A form, so signing out works before any JavaScript loads. */}
          <form action={signOut}>
            <Button type="submit" className="rounded-md font-semibold">
              Sign out
            </Button>
          </form>
        </div>
      </div>
    </NavShell>
  )
}

/** Who's signed in. Hidden on phones, where there's no room beside the name. */
async function SignedInEmail() {
  const member = await getCurrentMember()
  if (!member?.email) return null
  return (
    <p className="hidden min-w-0 truncate text-sm text-white/75 sm:block">
      <span className="sr-only">Signed in as </span>
      {member.email}
    </p>
  )
}
