import type { Metadata } from "next"

import { SignupForm } from "@/components/signup-form"

export const metadata: Metadata = {
  title: "Create an account | St. John's Hacks",
  robots: { index: false },
}

export default function SignUpPage() {
  return <SignupForm />
}
