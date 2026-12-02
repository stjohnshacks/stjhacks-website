import { ArrowUpRightIcon, CalendarIcon, CheckIcon, MapPinIcon } from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { event, location, registration } from "@/lib/content"
import { checkRegistration, REQUIRED, type RegistrationStatus } from "@/lib/registration"
import type { Member } from "@/lib/server/auth"
import type { MyRegistration } from "@/lib/server/registration"
import { cn } from "@/lib/utils"

// The hacker dashboard's cards, shared by its pages (app/(hacker)/dashboard):
// a greeting, where their application stands, their answers, and the event.
// Each page loads the data and passes it in.

export function Greeting({ member }: { member: Member }) {
  const firstName = member.name.split(" ")[0]
  return (
    <div className="flex items-center gap-4">
      <Avatar member={member} className="size-14 text-xl" />
      <div>
        <p className="text-sm font-semibold tracking-[0.15em] text-signal uppercase">Hacker dashboard</p>
        <h1 className="font-display text-4xl leading-none tracking-tight text-white uppercase sm:text-5xl">
          Hey, {firstName}
        </h1>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Application status                                                         */
/* -------------------------------------------------------------------------- */

const STATUS_BADGE: Record<RegistrationStatus, string> = {
  draft: "border-white/20 bg-white/10 text-white",
  submitted: "border-sky-400/30 bg-sky-400/15 text-sky-200",
  accepted: "border-green-400/30 bg-green-400/15 text-green-200",
  waitlisted: "border-amber-400/30 bg-amber-400/15 text-amber-200",
  rejected: "border-white/15 bg-white/5 text-white/70",
}

export function StatusCard({ mine }: { mine: MyRegistration | null }) {
  // Registration hasn't opened and they haven't started: nothing to track yet.
  if (!mine) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{registration.closedHeading}</CardTitle>
          <CardDescription>{registration.closedBody}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const status = registration.statuses[mine.status]
  const missing = REQUIRED.filter((key) => checkRegistration(mine.values, { submitting: true })[key]).length
  const done = REQUIRED.length - missing

  return (
    <Card>
      <CardHeader>
        <CardDescription>Your application</CardDescription>
        <CardTitle className="text-2xl">{status.heading}</CardTitle>
        <CardAction>
          <Badge variant="outline" className={cn("px-2.5 py-1", STATUS_BADGE[mine.status])}>
            {status.label}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <p className="text-sm leading-relaxed text-muted-foreground">{status.body}</p>

        {mine.status === "draft" && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Required questions answered</span>
              <span className="font-semibold">
                {done} of {REQUIRED.length}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-primary" style={{ width: `${(done / REQUIRED.length) * 100}%` }} />
            </div>
            {registration.open ? (
              <Button nativeButton={false} render={<Link href="/register" />} className="self-start">
                Continue your application
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">Registration is closed, so drafts can&apos;t be submitted.</p>
            )}
          </div>
        )}

        <Timeline mine={mine} />
      </CardContent>
    </Card>
  )
}

/** Where they are: applied, under review, decision. */
function Timeline({ mine }: { mine: MyRegistration }) {
  const decided = mine.status === "accepted" || mine.status === "waitlisted" || mine.status === "rejected"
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
      label: decided ? `Decision: ${registration.statuses[mine.status].label}` : "Decision",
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
/* Their answers                                                              */
/* -------------------------------------------------------------------------- */

export function ApplicationCard({ mine }: { mine: MyRegistration | null }) {
  if (!mine) return null
  const v = mine.values
  const links = [
    { label: "GitHub", href: v.github_url },
    { label: "LinkedIn", href: v.linkedin_url },
    { label: "Website", href: v.portfolio_url },
  ].filter((link) => link.href)

  const rows: { label: string; value: React.ReactNode }[] = [
    { label: "School", value: v.school },
    { label: "Level of study", value: v.level_of_study },
    { label: "Graduation year", value: v.graduation_year },
    { label: "Major", value: v.major },
    { label: "Hackathons", value: v.hackathons_attended },
    { label: "Experience", value: v.skill_level },
    { label: "Team", value: v.team_status },
    { label: "T-shirt", value: v.shirt_size },
    {
      label: "Dietary needs",
      value: [...v.dietary_restrictions, v.dietary_other].filter(Boolean).join(", ") || "None",
    },
    {
      label: "Links",
      value: links.length ? (
        <span className="flex flex-wrap gap-x-3">
          {links.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
              {link.label}
            </a>
          ))}
        </span>
      ) : (
        "None"
      ),
    },
    {
      label: "Résumé",
      value: mine.hasResume
        ? v.share_resume_with_sponsors
          ? "On file, shared with sponsors"
          : "On file, not shared with sponsors"
        : "Not uploaded",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your answers</CardTitle>
        <CardDescription>
          {mine.status === "draft"
            ? "What you've saved so far."
            : "What you sent us. Need to change something? Email us from your account's email."}
        </CardDescription>
        {mine.status === "draft" && registration.open && (
          <CardAction>
            <Button nativeButton={false} variant="outline" size="sm" render={<Link href="/register" />}>
              Edit
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[auto_1fr]">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="font-medium break-words">{row.value || <span className="text-white/40">Not answered</span>}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Sidebar cards                                                              */
/* -------------------------------------------------------------------------- */

export function EventCard() {
  const days = daysUntil(event.startDate)
  const countdown =
    days > 1 ? `${days} days to go` : days === 1 ? "Tomorrow!" : days === 0 ? "Today!" : "Thanks for hacking with us"
  return (
    <Card>
      <CardHeader>
        <CardDescription>The event</CardDescription>
        <CardTitle className="font-display text-3xl tracking-tight text-primary uppercase">{countdown}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <p className="flex items-start gap-2">
          <CalendarIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          {event.date}
        </p>
        <p className="flex items-start gap-2">
          <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>
            {location.place}, {location.campus}
            <br />
            <span className="text-muted-foreground">{location.address}</span>
          </span>
        </p>
        <Button
          nativeButton={false}
          variant="outline"
          size="sm"
          render={<a href={location.mapsHref} target="_blank" rel="noreferrer" />}
          className="self-start"
        >
          Get directions
          <ArrowUpRightIcon aria-hidden="true" />
          <span className="sr-only">(opens Google Maps in a new tab)</span>
        </Button>
      </CardContent>
    </Card>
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

/** Whole days from today to a date, both in New York time. */
function daysUntil(isoDate: string) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" })
  return Math.round((Date.parse(isoDate) - Date.parse(today)) / 86_400_000)
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" })
}
