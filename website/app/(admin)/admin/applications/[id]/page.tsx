import { ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { DecisionButtons, NotesForm } from "@/components/admin-review"
import { ApplicationSummary } from "@/components/application-summary"
import { STATUS_BADGE } from "@/components/hacker-dashboard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { registration } from "@/lib/content"
import { getAdmin, getApplication, listApplications, resumeLink } from "@/lib/server/admin-applications"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Application | Admin | St. John's Hacks",
  robots: { index: false },
}

// One application, to decide: who they are and where it stands, the resume,
// Accept / Waitlist / Reject (which moves on to the next one waiting for
// review), an internal note, Previous / Next, then every answer (the same
// layout the hacker sees on View Application).
export default function AdminApplicationPage({ params, searchParams }: PageProps<"/admin/applications/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white/5" />}>
      <Application params={params} searchParams={searchParams} />
    </Suspense>
  )
}

async function Application({
  params,
  searchParams,
}: {
  params: PageProps<"/admin/applications/[id]">["params"]
  searchParams: PageProps<"/admin/applications/[id]">["searchParams"]
}) {
  if (!(await getAdmin())) notFound()
  const { id } = await params
  const { decided } = await searchParams

  const [app, all] = await Promise.all([getApplication(id), listApplications()])
  if (!app) notFound()

  // Previous / Next in the list's order (oldest submitted first), and the
  // next one waiting for review, for after deciding this one.
  const index = all.findIndex((a) => a.id === id)
  const previous = index > 0 ? all[index - 1] : null
  const following = index >= 0 && index < all.length - 1 ? all[index + 1] : null
  const nextToReview =
    all.slice(index + 1).find((a) => a.status === "submitted") ?? all.slice(0, Math.max(index, 0)).find((a) => a.status === "submitted") ?? null
  const toReview = all.filter((a) => a.status === "submitted").length

  const resume = app.hasResume ? await resumeLink(id) : null
  const name = `${app.values.first_name} ${app.values.last_name}`.trim() || "(no name)"
  const canDecide = app.status !== "withdrawn"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button nativeButton={false} variant="ghost" className="-ml-2 border-input" render={<Link href="/admin" />}>
          <ChevronLeftIcon aria-hidden="true" />
          All applications
        </Button>
        <p className="text-sm text-muted-foreground">
          {toReview} waiting for review{index >= 0 && ` · ${index + 1} of ${all.length}`}
        </p>
      </div>

      {decided === "1" && (
        <p role="status" className="rounded-lg border border-input bg-input/30 px-3 py-2 text-sm">
          Decision saved. Here&apos;s the next application waiting for review.
        </p>
      )}

      {/* Who, and where it stands. */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-4xl leading-none tracking-tight text-primary uppercase sm:text-5xl">{name}</h1>
          <Badge variant="outline" className={cn("px-2.5 py-1", STATUS_BADGE[app.status])}>
            {app.status === "submitted" ? "To review" : registration.statuses[app.status].label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {app.email}
          {app.submittedAt && ` · Submitted ${longDate(app.submittedAt)}`}
          {app.decidedByName && app.decidedAt && (
            <>
              {" · "}
              <span className="text-foreground">
                {registration.statuses[app.status].label} by {app.decidedByName} on {longDate(app.decidedAt)}
              </span>
            </>
          )}
        </p>
      </div>

      {/* Deciding: the resume, the decision and the note. */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl border border-input p-4 sm:p-6">
          <h2 className="text-base font-semibold">Decision</h2>
          {resume ? (
            <Button
              nativeButton={false}
              variant="outline"
              className="self-start"
              render={<a href={resume} target="_blank" rel="noopener noreferrer" />}
            >
              View resume
              <ArrowUpRightIcon aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">{app.hasResume ? "The resume couldn't be opened. Reload to try again." : "No resume uploaded."}</p>
          )}
          {canDecide ? (
            <DecisionButtons id={id} status={app.status} next={nextToReview?.id ?? null} />
          ) : (
            <p className="text-sm text-muted-foreground">They withdrew their application, so it can&apos;t be decided.</p>
          )}
        </section>
        <section className="flex flex-col gap-4 rounded-xl border border-input p-4 sm:p-6">
          <h2 className="text-base font-semibold">Internal note</h2>
          <NotesForm id={id} notes={app.notes} byName={app.notesByName} />
        </section>
      </div>

      {/* Previous / Next, in the list's order. */}
      <nav aria-label="Other applications" className="flex justify-between gap-3">
        {previous ? (
          <Button nativeButton={false} variant="ghost" className="border-input" render={<Link href={`/admin/applications/${previous.id}`} />}>
            <ChevronLeftIcon aria-hidden="true" />
            Previous
          </Button>
        ) : (
          <span />
        )}
        {following && (
          <Button nativeButton={false} variant="ghost" className="border-input" render={<Link href={`/admin/applications/${following.id}`} />}>
            Next
            <ChevronRightIcon aria-hidden="true" />
          </Button>
        )}
      </nav>

      {/* Every answer, as the hacker sees it on View Application. */}
      <ApplicationSummary values={app.values} email={app.email} hasResume={app.hasResume} />
    </div>
  )
}

/** "March 3, 2027", in New York time. */
function longDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" })
}
