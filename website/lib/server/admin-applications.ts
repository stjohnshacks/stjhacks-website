import "server-only"

import { cache } from "react"

import type { RegistrationStatus, RegistrationValues } from "@/lib/registration"
import { createAuthClient } from "@/lib/server/auth"
import { ANSWER_COLUMNS, rowToValues } from "@/lib/server/registration"

// The admin dashboard's data. Always read as the signed-in person, so the
// database decides what they may see: admins (public.admins) can read every
// application, notes and resume; anyone else gets nothing (see
// supabase/migrations/20261220170000_admin_review.sql).

export type Admin = { id: string; name: string }

/** The signed-in admin, or null if they aren't one. */
export const getAdmin = cache(async function getAdmin(): Promise<Admin | null> {
  const supabase = await createAuthClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return null
  const { data } = await supabase.from("admins").select("user_id, name").eq("user_id", auth.user.id).maybeSingle()
  return data ? { id: data.user_id as string, name: data.name as string } : null
})

/** The statuses an admin reviews (drafts aren't applications yet). */
export const REVIEW_STATUSES = ["submitted", "accepted", "waitlisted", "rejected", "withdrawn"] as const satisfies RegistrationStatus[]
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]

export type ApplicationListItem = {
  id: string
  name: string
  email: string
  school: string
  levelOfStudy: string
  status: ReviewStatus
  submittedAt: string | null
  decidedByName: string | null
  hasResume: boolean
}

/** Every submitted application (not drafts), oldest submitted first. */
export const listApplications = cache(async function listApplications(): Promise<ApplicationListItem[]> {
  const supabase = await createAuthClient()
  const { data, error } = await supabase
    .from("registrations")
    .select("user_id, first_name, last_name, email, school, level_of_study, status, submitted_at, decided_by_name, resume_path")
    .neq("status", "draft")
    .order("submitted_at", { ascending: true, nullsFirst: false })
  if (error) throw new Error(`Couldn't load applications: ${error.message}`)
  return (data ?? []).map((row) => ({
    id: row.user_id as string,
    name: `${row.first_name ?? ""} ${row.last_name ?? ""}`.trim() || "(no name)",
    email: row.email as string,
    school: (row.school as string | null) ?? "",
    levelOfStudy: (row.level_of_study as string | null) ?? "",
    status: row.status as ReviewStatus,
    submittedAt: (row.submitted_at as string | null) ?? null,
    decidedByName: (row.decided_by_name as string | null) ?? null,
    hasResume: Boolean(row.resume_path),
  }))
})

export type ApplicationDetail = {
  id: string
  email: string
  status: ReviewStatus
  values: RegistrationValues
  hasResume: boolean
  submittedAt: string | null
  decidedByName: string | null
  decidedAt: string | null
  notes: string
  notesByName: string | null
}

/** One application in full, with its note, or null if there isn't one. */
export async function getApplication(id: string): Promise<ApplicationDetail | null> {
  const supabase = await createAuthClient()
  const [{ data, error }, { data: note }] = await Promise.all([
    supabase
      .from("registrations")
      .select(["email", "status", "resume_path", "submitted_at", "decided_by_name", "decided_at", ...ANSWER_COLUMNS].join(", "))
      .eq("user_id", id)
      .neq("status", "draft")
      .maybeSingle(),
    supabase.from("application_notes").select("notes, updated_by_name").eq("user_id", id).maybeSingle(),
  ])
  if (error) throw new Error(`Couldn't load the application: ${error.message}`)
  if (!data) return null
  const row = data as unknown as Record<string, unknown>
  return {
    id,
    email: row.email as string,
    status: row.status as ReviewStatus,
    values: rowToValues(row),
    hasResume: Boolean(row.resume_path),
    submittedAt: (row.submitted_at as string | null) ?? null,
    decidedByName: (row.decided_by_name as string | null) ?? null,
    decidedAt: (row.decided_at as string | null) ?? null,
    notes: (note?.notes as string | undefined) ?? "",
    notesByName: (note?.updated_by_name as string | null | undefined) ?? null,
  }
}

/** A private link to an applicant's resume, good for 10 minutes. */
export async function resumeLink(id: string) {
  const supabase = await createAuthClient()
  const { data, error } = await supabase.storage.from("resumes").createSignedUrl(`${id}/resume.pdf`, 600)
  if (error) return null
  return data.signedUrl
}
