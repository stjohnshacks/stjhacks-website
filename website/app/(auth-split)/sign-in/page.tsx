import type { Metadata } from "next"

import { LoginForm } from "@/components/login-form"

export const metadata: Metadata = {
  title: "Sign in | St. John's Hacks",
  robots: { index: false },
}

export default function SignInPage() {
  return <LoginForm />
}
