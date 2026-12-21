"use server"

import { redirect } from "next/navigation"

import { MIN_PASSWORD_LENGTH } from "@/lib/auth"
import { deleteAccount } from "@/lib/server/admin"
import { createAuthClient } from "@/lib/server/auth"
import type { SettingsState } from "@/lib/settings"

// The dashboard's Settings page: change password, withdraw an application,
// delete the account. Each checks who's signed in first.

const text = (formData: FormData, key: string) => {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

/** Changes their password, after checking the current one. */
export async function changePassword(_previous: SettingsState, formData: FormData): Promise<SettingsState> {
  const current = text(formData, "current-password")
  const password = text(formData, "password")
  if (!current) return { status: "error", message: "Enter your current password." }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { status: "error", message: `Use at least ${MIN_PASSWORD_LENGTH} characters for your new password.` }
  }
  if (password !== text(formData, "confirm-password")) {
    return { status: "error", message: "The new passwords don't match." }
  }

  const supabase = await createAuthClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user?.email) redirect("/sign-in")

  // Their current password, checked by signing in with it again.
  const { error: checkError } = await supabase.auth.signInWithPassword({ email: data.user.email, password: current })
  if (checkError) return { status: "error", message: "Your current password isn't right." }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    if (error.code === "same_password") return { status: "error", message: "Pick a new password, not the one you have now." }
    if (error.code === "weak_password") return { status: "error", message: "Pick a stronger password." }
    console.error("Settings: password change failed:", error.message)
    return { status: "error", message: "We couldn't change your password. Please try again." }
  }
  return { status: "done", message: "Your password is changed." }
}

/** Withdraws their submitted (or accepted, or waitlisted) application. */
// The form's previous state isn't needed, but a form action is given it.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function withdrawApplication(_previous: SettingsState): Promise<SettingsState> {
  const supabase = await createAuthClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) redirect("/sign-in")

  const { error } = await supabase.rpc("withdraw_registration")
  if (error) {
    console.error("Settings: withdraw failed:", error.message)
    return { status: "error", message: "We couldn't withdraw your application. Please try again, or email us." }
  }
  // The dashboard now shows it as withdrawn.
  redirect("/dashboard")
}

/**
 * Deletes their account, application and resume, once they've typed their
 * email to confirm. Then they're signed out and sent to the home page.
 */
export async function deleteMyAccount(_previous: SettingsState, formData: FormData): Promise<SettingsState> {
  const supabase = await createAuthClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) redirect("/sign-in")

  const typed = text(formData, "confirm-email").trim().toLowerCase()
  if (!typed || typed !== (data.user.email ?? "").toLowerCase()) {
    return { status: "error", message: "Type your account's email exactly to confirm." }
  }

  const problem = await deleteAccount(data.user.id)
  if (problem) {
    console.error("Settings: account deletion failed:", problem)
    return { status: "error", message: "We couldn't delete your account. Please try again, or email us." }
  }

  // The account is gone: clear its sign-in cookies here.
  await supabase.auth.signOut({ scope: "local" })
  redirect("/")
}
