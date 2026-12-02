import { Suspense } from "react"

import { AppSidebar } from "@/components/app-sidebar"
import { DashboardHeader } from "@/components/dashboard-header"
import { NavUser, NavUserSkeleton } from "@/components/nav-user"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { getCurrentMember } from "@/lib/server/auth"

// The hacker dashboard's frame, like an app: the side panel on the left
// (pages, resources, the signed-in hacker at the bottom) and the page on the
// right under a slim header. proxy.ts keeps anyone not signed in out.
export default function HackerLayout({ children }: LayoutProps<"/">) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar
          footer={
            <Suspense fallback={<NavUserSkeleton />}>
              <SignedInHacker />
            </Suspense>
          }
        />
        <SidebarInset>
          <DashboardHeader />
          <div className="flex flex-1 flex-col p-4 md:p-8">
            <div className="mx-auto w-full max-w-5xl">{children}</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}

async function SignedInHacker() {
  const member = await getCurrentMember()
  if (!member) return null
  return <NavUser {...member} />
}
