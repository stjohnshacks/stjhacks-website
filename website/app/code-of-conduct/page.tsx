import type { Metadata } from "next"

import { LegalPage } from "@/components/site/legal-page"
import { codeOfConduct } from "@/lib/content"

export const metadata: Metadata = {
  title: "Code of Conduct | St. John's Hacks",
  description: "How everyone at St. John's Hacks treats each other, and what to do if something goes wrong.",
  alternates: { canonical: "/code-of-conduct" },
}

// The code of conduct hackers agree to when they register. The words live in
// lib/content.ts (codeOfConduct).
export default function CodeOfConductPage() {
  return (
    <LegalPage
      {...codeOfConduct}
      contactPrompt="Questions about this code of conduct, or something to report after the event?"
    />
  )
}
