import type { Metadata } from "next"

import { ForgotPasswordForm } from "@/components/password-forms"

export const metadata: Metadata = {
  title: "Reset your password | St. John's Hacks",
  robots: { index: false },
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />
}
