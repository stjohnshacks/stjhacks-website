"use client"

import { cn } from "cn"
import Link from "next/link"
import { Suspense, useActionState } from "react"

import { signInWithEmail } from "@/app/actions/auth"
import { ProviderButtons, SubmitButton, UrlError } from "@/components/auth-parts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { initialAuthState } from "@/lib/auth"

// shadcn's login-01, signing in with email and password, or Google or GitHub.
export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const [state, formAction, pending] = useActionState(signInWithEmail, initialAuthState)
  const error = state.status === "error" ? state : null

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>Enter your email below to login to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Suspense>
              <UrlError />
            </Suspense>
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
                </Field>
                <Field data-invalid={!!error || undefined}>
                  <div className="flex items-center">
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <Link href="/forgot-password" className="ml-auto inline-block text-sm underline-offset-4 hover:underline">
                      Forgot your password?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    aria-invalid={!!error || undefined}
                    required
                  />
                  {error && <FieldError>{error.message}</FieldError>}
                </Field>
                <Field>
                  <SubmitButton pending={pending}>Login</SubmitButton>
                </Field>
              </FieldGroup>
            </form>
            <ProviderButtons />
            <FieldDescription className="text-center">
              Don&apos;t have an account? <Link href="/sign-up">Sign up</Link>
            </FieldDescription>
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  )
}
