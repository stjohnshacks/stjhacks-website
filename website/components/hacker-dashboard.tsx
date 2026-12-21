import { CheckIcon, ChevronRightIcon } from "lucide-react"
import Link from "next/link"

import { StormSkyline } from "@/components/site/storm-skyline"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { registration } from "@/lib/content"
import type { RegistrationStatus } from "@/lib/registration"
import type { Member } from "@/lib/server/auth"
import type { MyRegistration } from "@/lib/server/registration"
import { cn } from "@/lib/utils"

// The hacker dashboard's cards, shared by its pages (app/(hacker)/dashboard):
// where their application stands.
// Each page loads the data and passes it in.

/* -------------------------------------------------------------------------- */
/* Application status                                                         */
/* -------------------------------------------------------------------------- */

/** Each status's badge colors (also used by the admin pages). */
export const STATUS_BADGE: Record<RegistrationStatus, string> = {
  draft: "border-white/20 bg-white/10 text-white",
  submitted: "border-sky-400/30 bg-sky-400/15 text-sky-200",
  accepted: "border-green-400/30 bg-green-400/15 text-green-200",
  waitlisted: "border-amber-400/30 bg-amber-400/15 text-amber-200",
  rejected: "border-white/15 bg-white/5 text-white/70",
  withdrawn: "border-white/15 bg-white/5 text-white/70",
}

// Keep in step with STEPS in registration-form.tsx (each Next saves).
const FORM_OVERVIEW =
  "There are five short pages: about you, your school, your resume and logistics, a few short answers, and some final questions. Your answers save as you go, so you can stop and come back."

/**
 * The big box at the top of the dashboard: what to do next with their
 * application, beside a view of the storm over the city, both with rounded
 * corners.
 */
export function ApplicationSpotlight({ mine }: { mine: MyRegistration | null }) {
  const draft = mine?.status === "draft"

  const content = !mine
    ? registration.open
      ? // Their first time here: nothing started yet.
        {
          heading: "Begin your application",
          lead: "Apply to hack with us at St. John's Hacks.",
          body: FORM_OVERVIEW,
          action: { label: "Begin application", href: "/register" },
        }
      : // Registration isn't open and they haven't started: nothing to do yet.
        { heading: registration.closedHeading, lead: registration.closedBody, body: null, action: null }
    : draft
      ? {
          heading: "Continue your application",
          lead: registration.open
            ? "Your draft is saved. You can finish it any time while applications are open."
            : "Registration is closed, so drafts can't be submitted any more.",
          body: registration.open ? FORM_OVERVIEW : null,
          action: registration.open ? { label: "Continue my application", href: "/register" } : null,
        }
      : {
          heading: registration.statuses[mine.status].heading,
          lead: registration.statuses[mine.status].body,
          body: null,
          action: { label: "View my application", href: "/dashboard/application" },
        }

  return (
    <section aria-labelledby="spotlight-heading" className="flex flex-col gap-3">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        {/* The text panel. */}
        <div className="rounded-2xl border border-input">
          <div className="flex flex-col gap-4 p-8 sm:p-10">
            <h1
              id="spotlight-heading"
              className="font-display text-4xl leading-[0.95] tracking-tight text-primary uppercase sm:text-5xl"
            >
              {content.heading}
            </h1>
            <p className="text-base leading-relaxed font-bold text-white">{content.lead}</p>
            {content.body && <p className="text-base leading-relaxed text-white/85">{content.body}</p>}
            {content.action && (
              <Button
                nativeButton={false}
                render={<Link href={content.action.href} />}
                className="mt-2 h-12 self-start rounded-md px-7 text-base font-bold"
              >
                {content.action.label}
                <ChevronRightIcon className="size-5" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>

        {/* The picture panel: the storm over the city. */}
        <div className="relative hidden min-h-80 overflow-hidden rounded-2xl lg:block">
          <StormSkyline fadeOnScroll={false} className="absolute inset-0" />
        </div>
      </div>
    </section>
  )
}

/** Where their application stands: the steps from account to decision. */
export function ProgressCard({ mine }: { mine: MyRegistration | null }) {
  if (!mine) return null
  const status = registration.statuses[mine.status]
  return (
    <Card className={CARD}>
      <CardHeader>
        <CardDescription>Your application</CardDescription>
        <CardTitle className="text-xl">Progress</CardTitle>
        <CardAction>
          <Badge variant="outline" className={cn("px-2.5 py-1", STATUS_BADGE[mine.status])}>
            {status.label}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Timeline mine={mine} />
      </CardContent>
    </Card>
  )
}

/** Where they are: applied, under review, decision. */
function Timeline({ mine }: { mine: MyRegistration }) {
  // Withdrawing ends it like a decision would.
  const decided =
    mine.status === "accepted" || mine.status === "waitlisted" || mine.status === "rejected" || mine.status === "withdrawn"
  const submitted = mine.status !== "draft"
  const steps = [
    { label: "Account created", state: "done" },
    {
      label: "Application submitted",
      detail: mine.submittedAt ? formatDate(mine.submittedAt) : undefined,
      state: submitted ? "done" : "current",
    },
    { label: "Under review", state: decided ? "done" : submitted ? "current" : "upcoming" },
    {
      label:
        mine.status === "withdrawn"
          ? "Withdrawn"
          : decided
            ? `Decision: ${registration.statuses[mine.status].label}`
            : "Decision",
      state: decided ? "done" : "upcoming",
    },
  ] as const

  return (
    <ol className="flex flex-col gap-0">
      {steps.map((step, i) => (
        <li key={step.label} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
                step.state === "done" && "border-primary bg-primary text-white",
                step.state === "current" && "border-primary text-primary",
                step.state === "upcoming" && "border-white/20 text-white/40",
              )}
            >
              {step.state === "done" ? <CheckIcon className="size-3.5" aria-hidden="true" /> : i + 1}
            </span>
            {i < steps.length - 1 && (
              <span className={cn("my-1 w-0.5 flex-1", step.state === "done" ? "bg-primary" : "bg-white/15")} />
            )}
          </div>
          <div className="pb-5">
            <p className={cn("text-sm font-semibold", step.state === "upcoming" && "text-white/50")}>
              {step.label}
              {step.state === "current" && <span className="sr-only"> (current step)</span>}
            </p>
            {"detail" in step && step.detail && <p className="text-xs text-muted-foreground">{step.detail}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

/* -------------------------------------------------------------------------- */
/* Bits                                                                       */
/* -------------------------------------------------------------------------- */

export function Avatar({ member, className }: { member: Member; className?: string }) {
  return member.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- avatars come from Google or GitHub, whose hosts vary.
    <img src={member.avatarUrl} alt="" referrerPolicy="no-referrer" className={cn("shrink-0 rounded-full", className)} />
  ) : (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground",
        className,
      )}
    >
      {member.name[0]?.toUpperCase()}
    </span>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="h-14 w-64 animate-pulse rounded-lg bg-white/10" />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="h-96 animate-pulse rounded-xl bg-card" />
        <div className="h-72 animate-pulse rounded-xl bg-card" />
      </div>
    </div>
  )
}

/** A date as "March 13, 2027", in New York time. */
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" })
}

// The cards' look, like the boxes on the application form: see-through,
// outlined in the fields' border color.
const CARD = "bg-transparent ring-input"
