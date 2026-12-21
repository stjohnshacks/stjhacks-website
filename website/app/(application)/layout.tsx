import { AppFooter } from "@/components/site/app-footer"
import { DashboardNavbar } from "@/components/site/dashboard-navbar"

// The frame for the registration form: the dashboard's navbar (the name and
// Sign out) on the dashboard's plain dark background, without its side
// panel, so the form has the page to itself.
export default function ApplicationLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-1 flex-col bg-background pt-16">
      <DashboardNavbar />
      <main className="flex flex-1 flex-col px-4 py-8 md:py-12">
        <div className="mx-auto w-full max-w-3xl">{children}</div>
      </main>
      <AppFooter />
    </div>
  )
}
