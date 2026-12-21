"use client"

import { FileTextIcon, InboxIcon, LayoutDashboardIcon, SettingsIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Suspense } from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

// The dashboards' left panel, from shadcn's sidebar-01: the hacker dashboard's
// pages, or (menu "admin") the admin dashboard's. The name and Sign out are
// in the navbar above.
// On phones it slides in from the left via the button in the navbar.

/** Each dashboard's pages, its group's label, and which pages count as each. */
const MENUS = {
  hacker: {
    label: "Dashboard",
    pages: [
      { title: "Overview", href: "/dashboard", icon: LayoutDashboardIcon },
      { title: "View Application", href: "/dashboard/application", icon: FileTextIcon },
    ],
  },
  admin: {
    label: "Admin",
    // Applications covers the list and each application (/admin/applications/...).
    pages: [{ title: "Applications", href: "/admin", icon: InboxIcon, also: "/admin/applications/" }],
  },
} as const

/**
 * The menu items: the page you're on has red text (and icon); hovering shows
 * a red outline. Never a highlight behind them.
 */
const ITEM =
  "hover:bg-transparent hover:text-sidebar-foreground hover:ring-1 hover:ring-primary active:bg-transparent data-active:bg-transparent data-active:text-primary data-active:hover:text-primary"

/** At the bottom of the panel, under a line. */
const SETTINGS = { title: "Settings", href: "/dashboard/settings" }

type PanelProps = React.ComponentProps<typeof Sidebar> & { menu?: keyof typeof MENUS }

/**
 * The panel, marking the page you're on. Pages with an id in their address
 * (/admin/applications/[id]) don't have one until someone visits, so there
 * the build makes the panel with nothing marked, and the mark appears on load.
 */
export function AppSidebar(props: PanelProps) {
  return (
    <Suspense fallback={<Panel {...props} pathname="" />}>
      <CurrentPanel {...props} />
    </Suspense>
  )
}

function CurrentPanel(props: PanelProps) {
  return <Panel {...props} pathname={usePathname()} />
}

function Panel({ menu: which = "hacker", pathname, ...props }: PanelProps & { pathname: string }) {
  const menu = MENUS[which]
  const { isMobile, setOpenMobile } = useSidebar()
  // On phones the panel covers the page, so close it after picking a page.
  const closeOnPhone = () => isMobile && setOpenMobile(false)

  return (
    <Sidebar {...props}>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{menu.label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menu.pages.map((page) => (
                <SidebarMenuItem key={page.href}>
                  <SidebarMenuButton
                    className={ITEM}
                    isActive={pathname === page.href || ("also" in page && pathname.startsWith(page.also))}
                    render={<Link href={page.href} onClick={closeOnPhone} />}
                  >
                    <page.icon aria-hidden="true" />
                    <span>{page.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {/* Settings at the very bottom, with a line above it. */}
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className={ITEM}
              isActive={pathname === SETTINGS.href}
              render={<Link href={SETTINGS.href} onClick={closeOnPhone} />}
            >
              <SettingsIcon aria-hidden="true" />
              <span>{SETTINGS.title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
