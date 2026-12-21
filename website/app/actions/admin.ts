"use server"

import { notFound, redirect } from "next/navigation"

import { getAdmin } from "@/lib/server/admin-applications"
import { createAuthClient } from "@/lib/server/auth"
import type { SettingsState } from "@/lib/settings"

// The admin dashboard's actions. Each checks the signed-in person is an
// admin; the database checks again (set_registration_decision,
// set_admin_notes).

const DECISIONS = ["accepted", "waitlisted", "rejected", "submitted"] as const

const text = (formData: FormData, key: string) => {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

/**
 * Accepts, waitlists or rejects an application (or puts it back to
 * submitted), then opens the next one waiting for review (`next`), or this
 * one again if there isn't one.
 */
export async function decideApplication(_previous: SettingsState, formData: FormData): Promise<SettingsState> {
  if (!(await getAdmin())) notFound()
  const id = text(formData, "id")
  const decision = text(formData, "decision")
  const next = text(formData, "next")
  if (!id || !(DECISIONS as readonly string[]).includes(decision)) {
    return { status: "error", message: "That decision didn't make sense. Please try again." }
  }

  const supabase = await createAuthClient()
  const { error } = await supabase.rpc("set_registration_decision", { target: id, decision })
  if (error) {
    console.error("Admin: decision failed:", error.message)
    return { status: "error", message: "We couldn't save that decision. It may have been withdrawn; reload and check." }
  }
  redirect(next ? `/admin/applications/${next}?decided=1` : `/admin/applications/${id}`)
}

/** Saves (or, when empty, clears) the internal note on an application. */
export async function saveNotes(_previous: SettingsState, formData: FormData): Promise<SettingsState> {
  if (!(await getAdmin())) notFound()
  const id = text(formData, "id")
  const notes = text(formData, "notes").slice(0, 2000)

  const supabase = await createAuthClient()
  const { error } = await supabase.rpc("set_admin_notes", { target: id, notes })
  if (error) {
    console.error("Admin: saving notes failed:", error.message)
    return { status: "error", message: "We couldn't save the note. Please try again." }
  }
  return { status: "done", message: "Note saved." }
}
