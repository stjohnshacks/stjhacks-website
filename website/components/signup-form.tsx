"use client"

import { ChevronRightIcon } from "lucide-react"
import Link from "next/link"
import { useActionState } from "react"

import { signUp } from "@/app/actions/auth"
import {
  authButtonClass,
  AuthHeading,
  authInputClass,
  AuthTabs,
  EmailSent,
  Required,
  SubmitButton,
} from "@/components/auth-parts"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { initialAuthState, MIN_PASSWORD_LENGTH } from "@/lib/auth"
import { cn } from "@/lib/utils"

// Creating an account with email and password. Email sign-ups confirm their
// address from a link before they can sign in. The page's layout puts it in
// a card beside the city.
export function SignupForm({ className, ...props }: React.ComponentProps<"form">) {
  const [state, formAction, pending] = useActionState(signUp, initialAuthState)
  const error = state.status === "error" ? state : null

  const heading = (
    <AuthHeading title="Create an account">
      Your account keeps your St. John&rsquo;s Hacks 2027 application in one place, so you can save it and come back.
    </AuthHeading>
  )

  // After signing up: just "Check your email" (no "Create an account" above it).
  if (state.status === "sent") {
    return (
      <FieldGroup className={className}>
        <EmailSent title="Check your email">{state.message}</EmailSent>
        <FieldDescription className="text-base text-white">
          Already confirmed?{" "}
          <Link href="/sign-in" className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80">
            Sign in
          </Link>
        </FieldDescription>
      </FieldGroup>
    )
  }

  return (
    <form action={formAction} className={cn("flex flex-col gap-6", className)} {...props}>
      <FieldGroup>
        {heading}
        <AuthTabs active="sign-up" />
        <div className="grid gap-6 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="first-name" className="font-bold">
              First name <Required />
            </FieldLabel>
            <Input
              id="first-name"
              name="first-name"
              type="text"
              autoComplete="given-name"
              defaultValue={error?.firstName ?? ""}
              className={authInputClass}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="last-name" className="font-bold">
              Last name <Required />
            </FieldLabel>
            <Input
              id="last-name"
              name="last-name"
              type="text"
              autoComplete="family-name"
              defaultValue={error?.lastName ?? ""}
              className={authInputClass}
              required
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="email" className="font-bold">
            Email <Required />
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={error?.email ?? ""}
            className={authInputClass}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">
            Password <Required />
          </FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            className={authInputClass}
            required
          />
          <FieldDescription>At least {MIN_PASSWORD_LENGTH} characters.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm-password">
            Confirm password <Required />
          </FieldLabel>
          <Input
            id="confirm-password"
            name="confirm-password"
            type="password"
            autoComplete="new-password"
            className={authInputClass}
            required
          />
        </Field>
        <Field>
          {error && <FieldError>{error.message}</FieldError>}
          <SubmitButton pending={pending} className={authButtonClass}>
            Create account
            <ChevronRightIcon className="size-5" aria-hidden="true" />
          </SubmitButton>
          <FieldDescription>
            By creating an account, you agree to our{" "}
            <Link href="/privacy" className="underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
