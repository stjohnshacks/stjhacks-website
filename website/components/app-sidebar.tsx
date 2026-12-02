"use client"

import {
  CalendarDaysIcon,
  FileTextIcon,
  HelpCircleIcon,
  LayoutDashboardIcon,
  MailIcon,
  ScaleIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { contact } from "@/lib/content"

// The hacker dashboard's left panel, from shadcn's sidebar-01: the name at the
// top, the dashboard's pages, links to the site's info, and the signed-in
// hacker at the bottom (passed in as `footer`, since it's loaded per request).
// On phones it slides in from the left via the button in the page header.

/** The dashboard's own pages. Keep in step with DashboardHeader's titles. */
export const dashboardPages = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboardIcon },
  { title: "Application", href: "/dashboard/application", icon: FileTextIcon },
  { title: "Event", href: "/dashboard/event", icon: CalendarDaysIcon },
]

const resources = [
  { title: "FAQ", href: "/dashboard/event#faq", icon: HelpCircleIcon },
  { title: "Code of Conduct", href: "/code-of-conduct", icon: ScaleIcon },
  { title: "Privacy Policy", href: "/privacy", icon: ShieldCheckIcon },
  { title: "Email us", href: `mailto:${contact.email}`, icon: MailIcon },
]

export function AppSidebar({ footer, ...props }: React.ComponentProps<typeof Sidebar> & { footer: ReactNode }) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  // On phones the panel covers the page, so close it after picking a page.
  const closeOnPhone = () => isMobile && setOpenMobile(false)

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <ZapIcon className="size-4" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-0.5 leading-none">
                <span className="font-bold uppercase">St. John&apos;s Hacks</span>
                <span className="text-xs text-sidebar-foreground/60">Hacker dashboard</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {dashboardPages.map((page) => (
                <SidebarMenuItem key={page.href}>
                  <SidebarMenuButton
                    isActive={pathname === page.href}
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

        <SidebarGroup>
          <SidebarGroupLabel>Resources</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {resources.map((link) => (
                <SidebarMenuItem key={link.title}>
                  <SidebarMenuButton render={<Link href={link.href} onClick={closeOnPhone} />}>
                    <link.icon aria-hidden="true" />
                    <span>{link.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>{footer}</SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
