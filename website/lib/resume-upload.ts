"use client"

import { createBrowserClient } from "@supabase/ssr"

import { RESUME_MAX_BYTES } from "@/lib/registration"

// Uploads a resume from the browser straight to Supabase storage, as the
// signed-in hacker (their session is in the sign-in cookies, so storage's
// row-level security applies: they can only write their own folder). It
// doesn't go through the site, so it isn't held to Vercel's 4.5 MB limit on
// requests. The server then checks it's there before saving the path
// (lib/server/registration.ts).

/** Where the settings come from: the page passes them in (both are public). */
export type SupabaseBrowserEnv = { url: string; key: string }

/** What's wrong with a picked file, or null if it's fine to upload. */
export function resumeProblem(file: File) {
  const isPdf = file.type === "application/pdf" && file.name.toLowerCase().endsWith(".pdf")
  if (!isPdf) return "Upload your resume as a PDF."
  if (file.size > RESUME_MAX_BYTES) return "Your resume needs to be under 5 MB."
  return null
}

/** Uploads (or replaces) their resume. Returns an error message, or null. */
export async function uploadResume(env: SupabaseBrowserEnv, userId: string, file: File) {
  const supabase = createBrowserClient(env.url, env.key)
  const { error } = await supabase.storage
    .from("resumes")
    .upload(`${userId}/resume.pdf`, file, { upsert: true, contentType: "application/pdf" })
  if (error) {
    console.error("Resume upload failed:", error.message)
    return "We couldn't upload your resume. Please try again."
  }
  return null
}
