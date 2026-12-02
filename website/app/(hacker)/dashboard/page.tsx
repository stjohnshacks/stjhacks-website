import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { DashboardSkeleton, EventCard, Greeting, StatusCard } from "@/components/hacker-dashboard"
import { registration } from "@/lib/content"
import { getCurrentMember } from "@/lib/server/auth"
import { getMyRegistration } from "@/lib/server/registration"

export const metadata: Metadata = {
  title: "Dashboard | St. John's Hacks",
  robots: { index: false },
}

// The dashboard's front page: where their application stands, and the event.
// Someone who hasn't started an application yet goes straight to the form
// while registration is open.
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
  if (!mine && registration.open) redirect("/register")

  return (
    <div className="flex flex-col gap-6">
      <Greeting member={member} />
      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <StatusCard mine={mine} />
        <EventCard />
      </div>
    </div>
  )
}
