import "server-only"

import type { SupabaseClient } from "@supabase/supabase-js"
import { cache } from "react"

import { emptyRegistration, type RegistrationStatus, type RegistrationValues } from "@/lib/registration"
import { createAuthClient } from "@/lib/server/auth"

// Reads and writes the signed-in hacker's own application. Always through
// their own session, so the database's row-level security applies: they can
// only ever reach their own row (see the registrations migration).

export type MyRegistration = {
  status: RegistrationStatus
  values: RegistrationValues
  hasResume: boolean
  submittedAt: string | null
}

const ANSWERS = Object.keys(emptyRegistration) as (keyof RegistrationValues)[]
const NUMBERS = new Set<keyof RegistrationValues>(["age", "graduation_year"])

/**
 * The signed-in hacker's application, or null if they haven't started one.
 * cache(): loaded once per request, however many parts of the page ask.
 */
export const getMyRegistration = cache(async function getMyRegistration(): Promise<MyRegistration | null> {
  const supabase = await createAuthClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return null

  const { data, error } = await supabase
    .from("registrations")
    .select(["status", "resume_path", "submitted_at", ...ANSWERS].join(", "))
    .eq("user_id", auth.user.id)
    .maybeSingle()
  if (error) throw new Error(`Couldn't load registration: ${error.message}`)
  if (!data) return null

  const row = data as unknown as Record<string, unknown>
  const values = { ...emptyRegistration }
  for (const key of ANSWERS) {
    const value = row[key]
    if (value === null || value === undefined) continue
    ;(values as Record<string, unknown>)[key] = NUMBERS.has(key) ? String(value) : value
  }
  return {
    status: row.status as RegistrationStatus,
    values,
    hasResume: Boolean(row.resume_path),
    submittedAt: (row.submitted_at as string | null) ?? null,
  }
})

/** The answers as database values: blanks become null, numbers become numbers. */
function toRow(values: RegistrationValues) {
  const row: Record<string, unknown> = {}
  for (const key of ANSWERS) {
    const value = values[key]
    if (typeof value === "string") row[key] = value === "" ? null : NUMBERS.has(key) ? Number(value) : value
    else row[key] = value
  }
  return row
}

/** Saves the answers (and a new résumé, if there is one) as a draft. */
export async function saveMyDraft(supabase: SupabaseClient, userId: string, values: RegistrationValues, resume: File | null) {
  const row: Record<string, unknown> = { user_id: userId, ...toRow(values) }

  if (resume) {
    const path = `${userId}/resume.pdf`
    const { error } = await supabase.storage.from("resumes").upload(path, resume, { upsert: true, contentType: "application/pdf" })
    if (error) return { error: "resume" as const, detail: error.message }
    row.resume_path = path
  }

  const { error } = await supabase.from("registrations").upsert(row, { onConflict: "user_id" })
  if (error) return { error: "save" as const, detail: error.message }
  return { error: null }
}

/** Submits the draft. The database refuses if a required answer is missing. */
export async function submitMyRegistration(supabase: SupabaseClient) {
  const { error } = await supabase.rpc("submit_registration")
  return error ? error.message : null
}
