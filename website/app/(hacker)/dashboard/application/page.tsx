import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { ApplicationCard } from "@/components/hacker-dashboard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { registration } from "@/lib/content"
import { getMyRegistration } from "@/lib/server/registration"

export const metadata: Metadata = {
  title: "Your application | St. John's Hacks",
  robots: { index: false },
}

// Their answers, read-only once submitted; a draft can be edited from here.
export default function ApplicationPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageTitle>Application</PageTitle>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-card" />}>
        <Application />
      </Suspense>
    </div>
  )
}

async function Application() {
  const mine = await getMyRegistration()
  if (mine) return <ApplicationCard mine={mine} />
  if (registration.open) redirect("/register")

  return (
    <Card>
      <CardHeader>
        <CardTitle>No application yet</CardTitle>
        <CardDescription>{registration.closedBody}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button nativeButton={false} variant="outline" render={<Link href="/dashboard" />}>
          Back to the dashboard
        </Button>
      </CardContent>
    </Card>
  )
}

function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="font-display text-4xl leading-none tracking-tight text-white uppercase sm:text-5xl">{children}</h1>
}
