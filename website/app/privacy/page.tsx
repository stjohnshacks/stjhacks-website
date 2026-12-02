import type { Metadata } from "next"

import { LegalPage } from "@/components/site/legal-page"
import { privacy } from "@/lib/content"

export const metadata: Metadata = {
  title: "Privacy Policy | St. John's Hacks",
  description: "What St. John's Hacks collects, how we use it, and the choices you have.",
  alternates: { canonical: "/privacy" },
}

// The privacy policy. The words live in lib/content.ts (privacy).
export default function PrivacyPage() {
  return (
    <LegalPage
      {...privacy}
      contactPrompt="Questions, or want to see, change or delete your information?"
    />
  )
}
