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
    <Suspense fallback={<Card className="h-80 animate-pulse" />}>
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

  // A new application starts with the name from their account.
  const initial = mine?.values ?? { ...emptyRegistration, full_name: member.name }
  return (
    // data-wide: the layout gives this card more room than the sign-in cards.
    <Card data-wide>
      <CardHeader>
        <CardTitle className="font-display text-4xl tracking-tight uppercase">{registration.heading}</CardTitle>
        <CardDescription>{registration.intro}</CardDescription>
        {mine && (
          <p className="text-xs font-semibold tracking-[0.15em] text-signal uppercase">Draft saved, not submitted yet</p>
        )}
      </CardHeader>
      <CardContent>
        <RegistrationForm initial={initial} email={member.email} hasResume={mine?.hasResume ?? false} />
      </CardContent>
    </Card>
  )
}
