"use client"

import { ChevronRightIcon } from "lucide-react"
import Link from "next/link"
import { Suspense, useActionState } from "react"

import { signInWithEmail } from "@/app/actions/auth"
import {
  authButtonClass,
  AuthHeading,
  authInputClass,
  AuthTabs,
  Required,
  SubmitButton,
  UrlError,
} from "@/components/auth-parts"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { initialAuthState } from "@/lib/auth"
import { cn } from "@/lib/utils"

// Signing in with email and password. The page's layout puts it in a card
// beside the city.
export function LoginForm({ className, ...props }: React.ComponentProps<"form">) {
  const [state, formAction, pending] = useActionState(signInWithEmail, initialAuthState)
  const error = state.status === "error" ? state : null

  return (
    <form action={formAction} className={cn("flex flex-col gap-6", className)} {...props}>
      <FieldGroup>
        <AuthHeading title="Sign in">
          Sign in to work on your St. John&rsquo;s Hacks 2027 application, check its status, or RSVP.
        </AuthHeading>
        <AuthTabs active="sign-in" />
        <Suspense>
          <UrlError />
        </Suspense>
        <Field data-invalid={!!error || undefined}>
          <FieldLabel htmlFor="email">
            Email <Required />
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={error?.email ?? ""}
            aria-invalid={!!error || undefined}
            className={authInputClass}
            required
          />
        </Field>
        <Field data-invalid={!!error || undefined}>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">
              Password <Required />
            </FieldLabel>
            <Link href="/forgot-password" className="ml-auto text-sm underline-offset-4 hover:underline">
              Forgot your password?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!error || undefined}
            className={authInputClass}
            required
          />
          {error && <FieldError>{error.message}</FieldError>}
        </Field>
        <Field>
          <SubmitButton pending={pending} className={authButtonClass}>
            Sign in
            <ChevronRightIcon className="size-5" aria-hidden="true" />
          </SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  )
}
