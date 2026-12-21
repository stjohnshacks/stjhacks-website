import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import {
  ApplicationSpotlight,
  DashboardSkeleton,
  ProgressCard,
} from "@/components/hacker-dashboard"
import { StormWatch } from "@/components/storm-watch"
import { getAdmin } from "@/lib/server/admin-applications"
import { getCurrentMember } from "@/lib/server/auth"
import { getMyRegistration } from "@/lib/server/registration"

export const metadata: Metadata = {
  title: "Dashboard | St. John's Hacks",
  robots: { index: false },
}

// The dashboard's front page: where their application stands, and the event.
// Someone who hasn't started an application yet sees a button to begin one
// (or, if they're an admin, goes to /admin).
export default function OverviewPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Overview />
    </Suspense>
  )
}

async function Overview() {
  const [member, mine] = await Promise.all([getCurrentMember(), getMyRegistration()])
  if (!member) redirect("/sign-in")
  // Organizers (admins) without an application go to the admin dashboard.
  if (!mine && (await getAdmin())) redirect("/admin")

  return (
    <div className="flex flex-col gap-6">
      {/* Red Storm Watch: the countdown to the event, across the top. */}
      <StormWatch />
      <ApplicationSpotlight mine={mine} />
      <ProgressCard mine={mine} />
    </div>
  )
}
