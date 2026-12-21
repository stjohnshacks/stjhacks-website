import { AppSidebar } from "@/components/app-sidebar"
import { DashboardNavbar } from "@/components/site/dashboard-navbar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

// The hacker dashboard's frame, like an app: a navbar across the top with
// the name and Sign out (fixed, 4rem tall), then under it the side panel on
// the left (pages and resources) and the page on the right. proxy.ts keeps
// anyone not signed in out.
export default function HackerLayout({ children }: LayoutProps<"/">) {
  return (
    <TooltipProvider>
      {/* open: the side panel always stays open on larger screens (the
          Ctrl/Cmd+B shortcut can't close it either). */}
      <SidebarProvider open className="pt-16">
        {/* Fixed to the top; inside the provider so its open/close button works. */}
        <DashboardNavbar sidebar />
        <AppSidebar
          // Starts below the navbar instead of at the top of the screen.
          className="top-16! h-[calc(100svh-4rem)]"
        />
        <SidebarInset>
          <div className="flex flex-1 flex-col p-4 md:p-8">
            <div className="mx-auto w-full max-w-5xl">{children}</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
