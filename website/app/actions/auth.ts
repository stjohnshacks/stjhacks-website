"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { AFTER_SIGN_IN, isProvider, MIN_PASSWORD_LENGTH, type AuthFormState } from "@/lib/auth"
import { siteUrl } from "@/lib/content"
import { createAuthClient } from "@/lib/server/auth"
import { normalizeEmail, normalizeName } from "@/lib/waitlist"

/**
 * The site this request came from (localhost while developing), for links
 * that bring people back. Supabase only allows addresses on its Redirect URLs
 * list.
 */
async function origin() {
  return (await headers()).get("origin") ?? siteUrl
}

const text = (formData: FormData, key: string) => {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

/** Starts sign-in with Google or GitHub: they send the browser back to /auth/callback. */
export async function signInWith(provider: string) {
  if (!isProvider(provider)) redirect("/sign-in?error=provider")

  const supabase = await createAuthClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${await origin()}/auth/callback` },
  })

  if (error || !data.url) {
    console.error("Sign in: couldn't start", provider, error?.message)
    redirect("/sign-in?error=start")
  }
  redirect(data.url)
}

export async function signInWithEmail(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = normalizeEmail(formData.get("email"))
  const password = text(formData, "password")
  if (!email || !password) {
    return { status: "error", message: "Enter your email and password.", email: text(formData, "email") }
  }

  const supabase = await createAuthClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    const message =
      error.code === "email_not_confirmed"
        ? "Confirm your email first: open the link we sent you."
        : error.code === "invalid_credentials"
          ? "That email and password don't match."
          : "Sign in didn't work. Please try again."
    if (message.startsWith("Sign in didn't")) console.error("Sign in: password sign-in failed:", error.message)
    return { status: "error", message, email }
  }
  redirect(AFTER_SIGN_IN)
}

export async function signUp(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const entered = { name: text(formData, "name"), email: text(formData, "email") }
  const name = normalizeName(formData.get("name"))
  const email = normalizeEmail(formData.get("email"))
  const password = text(formData, "password")

  if (!name) return { status: "error", message: "Enter your name.", ...entered }
  if (!email) return { status: "error", message: "Enter a valid email address.", ...entered }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { status: "error", message: `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`, ...entered }
  }
  if (password !== text(formData, "confirm-password")) {
    return { status: "error", message: "The passwords don't match.", ...entered }
  }

  const supabase = await createAuthClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${await origin()}/auth/callback`, data: { full_name: name } },
  })
  if (error) {
    const message =
      error.code === "weak_password"
        ? "Pick a stronger password."
        : error.code === "over_email_send_rate_limit"
          ? "Too many sign-ups right now. Please try again in a few minutes."
          : "We couldn't create your account. Please try again."
    if (!["weak_password", "over_email_send_rate_limit"].includes(error.code ?? "")) {
      console.error("Sign up failed:", error.message)
    }
    return { status: "error", message, ...entered }
  }

  // With email confirmation turned off in Supabase, they're signed in now.
  if (data.session) redirect(AFTER_SIGN_IN)
  // Otherwise they confirm by email first. An email that already has an
  // account gets the same answer, so the form doesn't reveal who's signed up.
  return { status: "sent", message: `We sent a link to ${email}. Open it to confirm your email and finish signing up.` }
}

export async function requestPasswordReset(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = normalizeEmail(formData.get("email"))
  if (!email) return { status: "error", message: "Enter a valid email address.", email: text(formData, "email") }

  const supabase = await createAuthClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origin()}/auth/callback?next=/reset-password`,
  })
  if (error) console.error("Password reset email failed:", error.message)

  // The same answer either way, so the form doesn't reveal who has an account.
  return { status: "sent", message: `If ${email} has an account, we sent it a link to reset the password.` }
}

export async function updatePassword(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = text(formData, "password")
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { status: "error", message: `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.` }
  }
  if (password !== text(formData, "confirm-password")) {
    return { status: "error", message: "The passwords don't match." }
  }

  const supabase = await createAuthClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    if (error.code === "same_password") return { status: "error", message: "Pick a password you haven't used here before." }
    if (error.code === "weak_password") return { status: "error", message: "Pick a stronger password." }
    console.error("Password update failed:", error.message)
    return { status: "error", message: "We couldn't update your password. Open the reset link again and retry." }
  }
  redirect(AFTER_SIGN_IN)
}

export async function signOut() {
  const supabase = await createAuthClient()
  await supabase.auth.signOut()
  redirect("/sign-in")
}
