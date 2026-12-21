import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { RegistrationForm } from "@/components/registration-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { registration } from "@/lib/content"
import { emptyRegistration } from "@/lib/registration"
import { getCurrentMember } from "@/lib/server/auth"
import { getMyRegistration } from "@/lib/server/registration"
import { supabaseAuthEnv } from "@/lib/supabase-auth-env"

export const metadata: Metadata = {
  title: "Register | St. John's Hacks",
  robots: { index: false },
}

// The application form. proxy.ts sends anyone not signed in to /sign-up
// first. Then:
// - already submitted: on to the dashboard, which shows their status;
// - registration open: the form (picking up any saved draft);
// - not open yet: they're all set, and we'll email them.
export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-white/5" />}>
      <Registration />
    </Suspense>
  )
}

async function Registration() {
  const [member, mine] = await Promise.all([getCurrentMember(), getMyRegistration()])
  if (!member) redirect("/sign-up")
  if (mine && mine.status !== "draft") redirect("/dashboard")

  if (!registration.open) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{registration.closedHeading}</CardTitle>
          <CardDescription>{registration.closedBody}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="rounded-lg border px-4 py-3 text-sm text-muted-foreground">
            We&apos;ll email <span className="font-semibold text-foreground">{member.email || member.name}</span> when
            registration opens.
          </p>
          <Button nativeButton={false} variant="outline" render={<Link href="/dashboard" />}>
            Go to your dashboard
          </Button>
        </CardContent>
      </Card>
    )
  }

  // A new application starts with the name from their account: the first and
  // last name they signed up with, or (older accounts, with one full name)
  // its first word and the rest.
  const [first = "", ...rest] = member.name.trim().split(/\s+/)
  const initial = mine?.values ?? {
    ...emptyRegistration,
    first_name: member.firstName || first,
    last_name: member.firstName ? member.lastName : rest.join(" "),
  }
  return (
    // No box: the form sits straight on the page's background.
    <Card className="gap-8 overflow-visible bg-transparent ring-0 [--card-spacing:0]">
      <CardContent>
        <RegistrationForm
          initial={initial}
          email={member.email}
          hasResume={mine?.hasResume ?? false}
          hasDraft={!!mine}
          userId={member.id}
          // For uploading the resume straight from the browser. The
          // publishable key is meant to be public: storage's rules still
          // only let them write their own folder.
          supabase={supabaseAuthEnv()}
        />
      </CardContent>
    </Card>
  )
}
