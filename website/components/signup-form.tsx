"use client"

import Link from "next/link"
import { useActionState } from "react"

import { signUp } from "@/app/actions/auth"
import { EmailSent, ProviderButtons, SubmitButton } from "@/components/auth-parts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { initialAuthState, MIN_PASSWORD_LENGTH } from "@/lib/auth"

// shadcn's signup-01: an account with email and password, or Google or GitHub.
// Email sign-ups confirm their address from a link before they can sign in.
export function SignupForm({ ...props }: React.ComponentProps<typeof Card>) {
  const [state, formAction, pending] = useActionState(signUp, initialAuthState)
  const error = state.status === "error" ? state : null

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>Enter your information below to create your account</CardDescription>
      </CardHeader>
      <CardContent>
        {state.status === "sent" ? (
          <FieldGroup>
            <EmailSent title="Check your email">{state.message}</EmailSent>
            <FieldDescription className="text-center">
              Already confirmed? <Link href="/sign-in">Sign in</Link>
            </FieldDescription>
          </FieldGroup>
        ) : (
          <FieldGroup>
            <form action={formAction}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="name">Full Name</FieldLabel>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Johnny Thunderbird"
                    defaultValue={error?.name ?? ""}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@school.edu"
                    defaultValue={error?.email ?? ""}
                    required
                  />
                  <FieldDescription>
                    We&apos;ll use this to contact you. We will not share your email with anyone else.
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                  />
                  <FieldDescription>Must be at least {MIN_PASSWORD_LENGTH} characters long.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
                  <Input id="confirm-password" name="confirm-password" type="password" autoComplete="new-password" required />
                  <FieldDescription>Please confirm your password.</FieldDescription>
                </Field>
                <Field>
                  {error && <FieldError>{error.message}</FieldError>}
                  <SubmitButton pending={pending}>Create Account</SubmitButton>
                  <FieldDescription className="text-center">
                    By creating an account, you agree to our <Link href="/privacy">Privacy Policy</Link>.
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </form>
            <ProviderButtons />
            <FieldDescription className="px-6 text-center">
              Already have an account? <Link href="/sign-in">Sign in</Link>
            </FieldDescription>
          </FieldGroup>
        )}
      </CardContent>
    </Card>
  )
}
