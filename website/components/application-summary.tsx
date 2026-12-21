"use client"

import Link from "next/link"
import { Fragment } from "react"

import { Button } from "@/components/ui/button"
import type { RegistrationValues } from "@/lib/registration"
import { cn } from "@/lib/utils"

// Every answer on an application, grouped by the form's steps, each group in
// an outlined box. Used twice: the review before submitting (Edit opens that
// step of the form) and the dashboard's View Application page (Edit, while
// it's a draft, goes to the form). Blank answers show as "Not answered".

/** The form's steps, in order. Keep in step with STEPS in registration-form.tsx. */
const SECTION_TITLES = ["About you", "School", "Resume and logistics", "Short answers", "Final questions"]

type Row = {
  label: string
  value: string
  /** A written answer: the question above, and the answer in its own box. */
  long?: boolean
  /** A web address: shown as a link. */
  link?: boolean
}

function sections(v: RegistrationValues, email: string, hasResume: boolean): Row[][] {
  const yes = (agreed: boolean) => (agreed ? "Yes" : "No")
  const list = (picked: string[], other: string) => [...picked, other].filter(Boolean).join(", ")
  return [
    [
      { label: "Name", value: `${v.first_name} ${v.last_name}`.trim() },
      { label: "Email", value: email },
      { label: "Phone", value: v.phone },
      { label: "Age", value: v.age },
      { label: "Country of residence", value: v.country },
    ],
    [
      { label: "School", value: v.school },
      { label: "Where your school is", value: v.school_location },
      { label: "Graduation year", value: v.graduation_year },
      { label: "Level of study", value: v.level_of_study },
      { label: "Major / field of study", value: v.major },
    ],
    [
      { label: "Resume", value: hasResume ? "Uploaded" : "" },
      { label: "LinkedIn", value: v.linkedin_url, link: true },
      { label: "GitHub", value: v.github_url, link: true },
      { label: "Personal website", value: v.website_url, link: true },
      { label: "Portfolio", value: v.portfolio_url, link: true },
      { label: "Dietary restrictions", value: list(v.dietary_restrictions, v.dietary_other) },
      { label: "Sleeping", value: v.sleeping_plans },
      { label: "Attended St. John's Hacks before", value: v.attended_before },
      { label: "Team members", value: v.has_team === "No" ? "No team" : v.team_members || v.has_team },
    ],
    [
      { label: "Why you want to attend", value: v.why_attend, long: true },
      { label: "The coolest thing you've built", value: v.proud_project, long: true },
      { label: "How you heard about us", value: v.heard_from, long: true },
      { label: "Anything else", value: v.anything_else, long: true },
    ],
    [
      { label: "Gender", value: v.gender },
      { label: "Pronouns", value: v.pronouns },
      { label: "Race / ethnicity", value: list(v.race_ethnicity, v.race_other) },
      { label: "Underrepresented group in tech", value: v.underrepresented },
      { label: "Sexual orientation", value: v.sexual_orientation },
      { label: "Highest education completed", value: v.highest_education },
      { label: "Photo and video release", value: yes(v.agreed_media_release) },
      { label: "MLH Code of Conduct", value: yes(v.mlh_code_of_conduct) },
      { label: "Share with MLH", value: yes(v.mlh_share_info) },
      { label: "Emails from MLH + DEV", value: yes(v.mlh_emails) },
    ],
  ]
}

export function ApplicationSummary({
  values,
  email,
  hasResume,
  onEdit,
  editHref,
}: {
  values: RegistrationValues
  email: string
  hasResume: boolean
  /** Edit opens this step of the form (the review before submitting). */
  onEdit?: (step: number) => void
  /** Or Edit goes to this page (the dashboard, while it's a draft). */
  editHref?: string
}) {
  const all = sections(values, email, hasResume)

  return (
    <div className="flex flex-col gap-5">
      {SECTION_TITLES.map((title, i) => (
        <section key={title} className="rounded-xl border border-input p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold">{title}</h2>
            {onEdit ? (
              <Button type="button" variant="ghost" size="sm" className="border-input" onClick={() => onEdit(i)}>
                Edit
              </Button>
            ) : editHref ? (
              <Button nativeButton={false} variant="ghost" size="sm" className="border-input" render={<Link href={editHref} />}>
                Edit
              </Button>
            ) : null}
          </div>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[minmax(0,14rem)_1fr]">
            {all[i].map((row) => (
              <Fragment key={row.label}>
                {/* Written answers: the question above, full width, and the
                    answer set apart in its own outlined box. */}
                <dt className={cn("text-sm text-muted-foreground", row.long && "sm:col-span-2")}>{row.label}</dt>
                <dd
                  className={cn(
                    "text-sm break-words",
                    row.long && "rounded-lg border border-input px-4 py-3 whitespace-pre-wrap sm:col-span-2",
                    !row.value && "text-muted-foreground/70 italic",
                  )}
                >
                  {!row.value ? (
                    "Not answered"
                  ) : row.link ? (
                    <a href={row.value} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                      {row.value.replace(/^https?:\/\//, "")}
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </Fragment>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
