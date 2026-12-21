import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { ApplicationSummary } from "@/components/application-summary"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { registration } from "@/lib/content"
import { getCurrentMember } from "@/lib/server/auth"
import { getMyRegistration } from "@/lib/server/registration"

export const metadata: Metadata = {
  title: "Your application | St. John's Hacks",
  robots: { index: false },
}

// Their answers, read-only once submitted; a draft can be edited from here.
export default function ApplicationPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageTitle>Your application</PageTitle>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-card" />}>
        <Application />
      </Suspense>
    </div>
  )
}

async function Application() {
  const [member, mine] = await Promise.all([getCurrentMember(), getMyRegistration()])
  if (!member) redirect("/sign-in")
  if (mine) {
    // A draft can still be changed (Edit goes back to the form); once
    // submitted, it's read-only.
    const canEdit = mine.status === "draft" && registration.open
    return (
      <div className="flex flex-col gap-5">
        <p className="text-sm text-muted-foreground">
          {mine.status === "draft"
            ? "What you've saved so far. Use Edit to keep going."
            : "What you sent us. Need to change something? Email us from your account's email."}
        </p>
        <ApplicationSummary
          values={mine.values}
          email={member.email}
          hasResume={mine.hasResume}
          editHref={canEdit ? "/register" : undefined}
        />
      </div>
    )
  }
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
  return <h1 className="font-display text-4xl leading-none tracking-tight text-primary uppercase sm:text-5xl">{children}</h1>
}
