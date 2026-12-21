import "server-only"

import { createClient } from "@supabase/supabase-js"

// Supabase with the secret key: it skips row-level security, so it's only for
// what a hacker can't do as themselves. Right now that's deleting their own
// account from Settings (app/actions/settings.ts), after the action has
// checked who they are.

function createAdminClient() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set.")
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

/**
 * Deletes a hacker's account and everything with it: their resume in
 * storage, then the account (their application goes with it, on delete
 * cascade). Returns an error message for the log, or null.
 */
export async function deleteAccount(userId: string) {
  const admin = createAdminClient()

  const { error: storageError } = await admin.storage.from("resumes").remove([`${userId}/resume.pdf`])
  if (storageError) return `resume: ${storageError.message}`

  const { error } = await admin.auth.admin.deleteUser(userId)
  if (error) return `account: ${error.message}`
  return null
}
