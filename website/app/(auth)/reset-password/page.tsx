import type { Metadata } from "next"

import { ResetPasswordForm } from "@/components/password-forms"

export const metadata: Metadata = {
  title: "Choose a new password | St. John's Hacks",
  robots: { index: false },
}

// Reached from the reset link in the email, which signs the person in first
// (see app/auth/callback). proxy.ts sends anyone without a session to /sign-in.
export default function ResetPasswordPage() {
  return <ResetPasswordForm />
}
