"use client"

import { ChevronsUpDownIcon, HomeIcon, LogOutIcon } from "lucide-react"
import Link from "next/link"
import { useTransition } from "react"

import { signOut } from "@/app/actions/auth"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"

type NavUserProps = { name: string; email: string; avatarUrl: string | null; provider: string }

/**
 * The signed-in hacker at the bottom of the side panel, like Claude's: their
 * picture, name and email. Clicking opens a menu with a way back to the site
 * and Sign out.
 */
export function NavUser({ name, email, avatarUrl, provider }: NavUserProps) {
  const { isMobile } = useSidebar()
  const [signingOut, startSignOut] = useTransition()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton size="lg" className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground" />}
          >
            <UserAvatar name={name} avatarUrl={avatarUrl} />
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">{name}</span>
              <span className="truncate text-xs text-sidebar-foreground/60">{email}</span>
            </div>
            <ChevronsUpDownIcon className="ml-auto" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-2 px-1 py-1.5 font-normal">
                <UserAvatar name={name} avatarUrl={avatarUrl} />
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold text-foreground">{name}</span>
                  <span className="truncate text-xs text-muted-foreground">Signed in with {provider}</span>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/" />}>
              <HomeIcon aria-hidden="true" />
              Back to the site
            </DropdownMenuItem>
            <DropdownMenuItem disabled={signingOut} onClick={() => startSignOut(() => signOut())}>
              <LogOutIcon aria-hidden="true" />
              {signingOut ? "Signing out…" : "Sign out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

/**
 * Shown while the signed-in hacker loads, the same size as NavUser. (Not
 * shadcn's SidebarMenuSkeleton: its random width can't be prerendered.)
 */
export function NavUserSkeleton() {
  return (
    <div className="flex h-12 items-center gap-2 p-2" aria-hidden="true">
      <span className="size-8 shrink-0 animate-pulse rounded-lg bg-sidebar-accent" />
      <span className="flex flex-1 flex-col gap-1.5">
        <span className="h-3 w-24 animate-pulse rounded bg-sidebar-accent" />
        <span className="h-2.5 w-32 animate-pulse rounded bg-sidebar-accent" />
      </span>
    </div>
  )
}

function UserAvatar({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  return avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- avatars come from Google or GitHub, whose hosts vary.
    <img src={avatarUrl} alt="" referrerPolicy="no-referrer" className="size-8 shrink-0 rounded-lg" />
  ) : (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
      {name[0]?.toUpperCase()}
    </span>
  )
}
