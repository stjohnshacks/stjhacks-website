"use client"

import { Loader2Icon } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { signInErrors } from "@/lib/auth"
import { cn } from "@/lib/utils"

// Pieces shared by the sign-in, sign-up and password forms.

/** A form's main button, with a spinner while it's working. */
export function SubmitButton({
  pending,
  className,
  children,
}: {
  pending: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <Button type="submit" disabled={pending} className={className}>
      {pending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
      {children}
    </Button>
  )
}

// The chunky look shared by the sign-in and sign-up cards.
export const authInputClass = "h-12 rounded-md border-2 border-foreground/70 bg-background/40 px-3 text-base"
export const authButtonClass =
  "h-12 self-start rounded-md border-0 px-7 text-base font-bold shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] transition-[transform,box-shadow] hover:translate-x-px hover:translate-y-px hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.7)]"

/** A label's red asterisk, marking the question as required. */
export function Required() {
  return (
    <span className="text-primary" aria-hidden="true">
      *
    </span>
  )
}

/** "I'm new here" / "I have an account": switches between sign-up and sign-in. */
export function AuthTabs({ active }: { active: "sign-in" | "sign-up" }) {
  const tabs = [
    { id: "sign-up", label: "I'm new here", href: "/sign-up" },
    { id: "sign-in", label: "I have an account", href: "/sign-in" },
  ] as const
  return (
    <nav aria-label="Account" className="flex gap-8 border-b-2 border-border">
      {tabs.map((tab) => {
        const current = tab.id === active
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "relative -mb-0.5 pb-3 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
              current
                ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:bg-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}

/** The card's big heading and the line under it. */
export function AuthHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-primary uppercase">{title}</h1>
      <p className="text-base leading-relaxed text-pretty text-foreground/85">{children}</p>
    </div>
  )
}

/** Why the last attempt failed, from ?error= in the URL. Sits under a Suspense boundary. */
export function UrlError() {
  const code = useSearchParams().get("error")
  if (!code) return null
  return (
    <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-signal">
      {signInErrors[code] ?? signInErrors.callback}
    </p>
  )
}

/** Shown in place of a form once its email has been sent. */
export function EmailSent({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-start gap-3 py-2 text-left">
      <p className="font-display text-4xl leading-[0.95] tracking-tight text-primary uppercase sm:text-5xl">{title}</p>
      <p className="text-base text-white">{children}</p>
    </div>
  )
}
