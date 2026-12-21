"use server"

import { redirect } from "next/navigation"

import { registration } from "@/lib/content"
import {
  checkRegistration,
  readRegistration,
  type RegistrationFormState,
} from "@/lib/registration"
import { createAuthClient } from "@/lib/server/auth"
import { getMyRegistration, saveMyDraft, submitMyRegistration } from "@/lib/server/registration"

/**
 * Saves the registration form, and submits it when the hacker pressed
 * Submit. Their answers are saved either way, so nothing is lost if something
 * required is still missing.
 */
export async function saveRegistration(_previous: RegistrationFormState, formData: FormData): Promise<RegistrationFormState> {
  if (!registration.open) {
    return { status: "error", message: "Registration is closed right now.", errors: {} }
  }

  const supabase = await createAuthClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) redirect("/sign-up")

  const submitting = formData.get("intent") === "submit"
  const values = readRegistration(formData)
  const errors = checkRegistration(values, { submitting: false })

  // The browser uploads the resume straight to storage (so it can be up to
  // 5 MB: lib/resume-upload.ts) and says so here; the save checks it's there.
  const resumeUploaded = formData.get("resume_uploaded") === "1"

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Some answers need fixing before we can save. They're marked below.", errors }
  }

  const saved = await saveMyDraft(supabase, auth.user.id, values, resumeUploaded)
  if (saved.error === "resume") {
    console.error("Registration: uploaded resume not found:", saved.detail)
    return { status: "error", message: "We couldn't find your uploaded resume. Please pick it again.", errors: { resume: "Upload failed." } }
  }
  if (saved.error) {
    console.error("Registration: save failed:", saved.detail)
    return { status: "error", message: "We couldn't save your answers. Please try again.", errors: {} }
  }

  if (!submitting) {
    return { status: "saved", message: "Saved. You can come back and finish anytime." }
  }

  const missing = checkRegistration(values, { submitting: true })
  // The resume is required too: just uploaded, or already on file.
  if (!resumeUploaded && !(await getMyRegistration())?.hasResume) missing.resume = "Upload your resume as a PDF."
  if (Object.keys(missing).length > 0) {
    return {
      status: "error",
      message: "Your answers are saved. Fill in the marked questions to submit.",
      errors: missing,
      saved: true,
    }
  }

  const submitError = await submitMyRegistration(supabase)
  if (submitError) {
    console.error("Registration: submit failed:", submitError)
    return { status: "error", message: "We couldn't submit your application. Please try again.", errors: {}, saved: true }
  }
  // Their dashboard shows the submitted application and what happens next.
  redirect("/dashboard")
}
