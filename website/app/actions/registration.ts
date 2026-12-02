"use server"

import { redirect } from "next/navigation"

import { registration } from "@/lib/content"
import {
  checkRegistration,
  readRegistration,
  RESUME_MAX_BYTES,
  type RegistrationFormState,
} from "@/lib/registration"
import { createAuthClient } from "@/lib/server/auth"
import { saveMyDraft, submitMyRegistration } from "@/lib/server/registration"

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

  const upload = formData.get("resume")
  const resume = upload instanceof File && upload.size > 0 ? upload : null
  if (resume) {
    const isPdf = resume.type === "application/pdf" && resume.name.toLowerCase().endsWith(".pdf")
    if (!isPdf) errors.resume = "Upload your résumé as a PDF."
    else if (resume.size > RESUME_MAX_BYTES) errors.resume = "Your résumé needs to be under 2 MB."
  }

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Some answers need fixing before we can save. They're marked below.", errors }
  }

  const saved = await saveMyDraft(supabase, auth.user.id, values, resume)
  if (saved.error === "resume") {
    console.error("Registration: résumé upload failed:", saved.detail)
    return { status: "error", message: "We couldn't upload your résumé. Please try again.", errors: { resume: "Upload failed." } }
  }
  if (saved.error) {
    console.error("Registration: save failed:", saved.detail)
    return { status: "error", message: "We couldn't save your answers. Please try again.", errors: {} }
  }

  if (!submitting) {
    return { status: "saved", message: "Saved. You can come back and finish anytime." }
  }

  const missing = checkRegistration(values, { submitting: true })
  if (Object.keys(missing).length > 0) {
    return {
      status: "error",
      message: "Your answers are saved. Fill in the marked questions to submit.",
      errors: missing,
    }
  }

  const submitError = await submitMyRegistration(supabase)
  if (submitError) {
    console.error("Registration: submit failed:", submitError)
    return { status: "error", message: "We couldn't submit your application. Please try again.", errors: {} }
  }
  // Their dashboard shows the submitted application and what happens next.
  redirect("/dashboard")
}
