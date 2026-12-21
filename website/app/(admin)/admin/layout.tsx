import { AppSidebar } from "@/components/app-sidebar"
import { DashboardNavbar } from "@/components/site/dashboard-navbar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

// The admin dashboard's frame, the same as the hacker dashboard's: the navbar
// across the top ("St. John's Hacks • Organizer", the email and Sign out),
// then under it the side panel (the admin pages, Settings at the bottom) and
// the page on the right, wide enough for the applications table.
// proxy.ts sends anyone signed out to sign in; each page then checks they're
// an admin (and shows "not found" if not).
export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <TooltipProvider>
      {/* open: the side panel always stays open on larger screens. */}
      <SidebarProvider open className="pt-16">
        {/* Fixed to the top; inside the provider so its open/close button works. */}
        <DashboardNavbar sidebar label="Organizer" />
        <AppSidebar
          menu="admin"
          // Starts below the navbar instead of at the top of the screen.
          className="top-16! h-[calc(100svh-4rem)]"
        />
        <SidebarInset>
          <div className="flex flex-1 flex-col p-4 md:p-8">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
