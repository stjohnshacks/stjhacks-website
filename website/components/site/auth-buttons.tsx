"use client"

import Link from "next/link"

import { Button } from "@/components/ui/button"
import { registerHref } from "@/lib/content"

// The navbar's two account buttons. Both are plain links; proxy.ts sends
// people on to the right page for whether they're signed in.

// Sign in goes to the sign-in page. Someone already signed in is sent on from
// there to their account page.
export function SignInButton({ className }: { className?: string }) {
  return (
    <Button nativeButton={false} variant="ghost" size="lg" render={<Link href="/sign-in" />} className={className}>
      Sign in
    </Button>
  )
}

// Register goes to the registration page. Someone not signed in is sent on
// from there to create an account first, then brought back. `onNavigate` lets
// a parent (the mobile menu) close itself on the way.
export function RegisterButton({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  return (
    <Button nativeButton={false} size="lg" render={<Link href={registerHref} onClick={onNavigate} />} className={className}>
      Apply now
    </Button>
  )
}
