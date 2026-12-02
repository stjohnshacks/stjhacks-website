"use client"

import Link from "next/link"
import { useActionState } from "react"

import { requestPasswordReset, updatePassword } from "@/app/actions/auth"
import { EmailSent, SubmitButton } from "@/components/auth-parts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { initialAuthState, MIN_PASSWORD_LENGTH } from "@/lib/auth"

// The two steps of a forgotten password, in the same cards as login-01:
// ask for a reset link by email, then (back from the link) pick a new one.

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, initialAuthState)
  const error = state.status === "error" ? state : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset your password</CardTitle>
        <CardDescription>Enter your email and we&apos;ll send you a link to reset your password</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          {state.status === "sent" ? (
            <EmailSent title="Check your email">{state.message}</EmailSent>
          ) : (
            <form action={formAction}>
              <FieldGroup>
                <Field data-invalid={!!error || undefined}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@school.edu"
                    defaultValue={error?.email ?? ""}
                    aria-invalid={!!error || undefined}
                    required
                  />
                  {error && <FieldError>{error.message}</FieldError>}
                </Field>
                <Field>
                  <SubmitButton pending={pending}>Send reset link</SubmitButton>
                </Field>
              </FieldGroup>
            </form>
          )}
          <FieldDescription className="text-center">
            Remembered it? <Link href="/sign-in">Back to login</Link>
          </FieldDescription>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, initialAuthState)
  const error = state.status === "error" ? state : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>You&apos;ll stay signed in with your new password</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="password">New Password</FieldLabel>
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
            </Field>
            <Field>
              {error && <FieldError>{error.message}</FieldError>}
              <SubmitButton pending={pending}>Update password</SubmitButton>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
