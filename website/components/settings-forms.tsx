"use client"

import { Loader2Icon } from "lucide-react"
import { useActionState, useState, type ReactNode } from "react"

import { changePassword, deleteMyAccount, withdrawApplication } from "@/app/actions/settings"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { MIN_PASSWORD_LENGTH } from "@/lib/auth"
import { initialSettingsState, type SettingsState } from "@/lib/settings"
import { cn } from "@/lib/utils"

// The dashboard's Settings page, in outlined boxes like the rest of the
// dashboard: Account (email, change password), Application (withdraw), and
// a Danger zone (delete account). The page loads who they are and passes it in.

/** An outlined box with a title, like the application's sections. */
function SettingsBox({
  title,
  danger,
  children,
}: {
  title: string
  /** Outlined in red, for the delete section. */
  danger?: boolean
  children: ReactNode
}) {
  return (
    <section className={cn("rounded-xl border p-4 sm:p-6", danger ? "border-destructive/60" : "border-input")}>
      <h2 className={cn("mb-4 text-base font-semibold", danger && "text-primary")}>{title}</h2>
      {children}
    </section>
  )
}

/** The result of a form: green-ish for done, red for a problem. */
function Message({ state }: { state: SettingsState }) {
  if (state.status === "idle") return null
  return (
    <p
      role={state.status === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-3 py-2 text-sm",
        state.status === "error" ? "border-destructive/40 bg-destructive/10 text-signal" : "border-input bg-input/30",
      )}
    >
      {state.message}
    </p>
  )
}

/** Account: their email (read-only) and changing the password. */
export function AccountSettings({ email }: { email: string }) {
  const [state, action, pending] = useActionState(changePassword, initialSettingsState)

  return (
    <SettingsBox title="Account">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="account-email">Email</FieldLabel>
          <Input id="account-email" value={email} readOnly disabled />
          <FieldDescription>To use a different email, email us from this one.</FieldDescription>
        </Field>

        <form action={action} className="flex flex-col gap-5 border-t border-input pt-5">
          <h3 className="text-sm font-semibold">Change password</h3>
          <Field>
            <FieldLabel htmlFor="current-password">Current password</FieldLabel>
            <Input id="current-password" name="current-password" type="password" autoComplete="current-password" required />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="new-password">New password</FieldLabel>
              <Input
                id="new-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={MIN_PASSWORD_LENGTH}
                required
              />
              <FieldDescription>At least {MIN_PASSWORD_LENGTH} characters.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm-password">Confirm new password</FieldLabel>
              <Input id="confirm-password" name="confirm-password" type="password" autoComplete="new-password" required />
            </Field>
          </div>
          <Message state={state} />
          <Button type="submit" variant="outline" className="self-start" disabled={pending}>
            {pending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
            Change password
          </Button>
        </form>
      </FieldGroup>
    </SettingsBox>
  )
}

/**
 * Application: withdraw a submitted (or accepted, or waitlisted) one, after
 * a second click to confirm. Otherwise, where it stands.
 */
export function ApplicationSettings({ status }: { status: string | null }) {
  const [state, action, pending] = useActionState(withdrawApplication, initialSettingsState)
  const [confirming, setConfirming] = useState(false)
  const canWithdraw = status === "submitted" || status === "accepted" || status === "waitlisted"

  return (
    <SettingsBox title="Application">
      {canWithdraw ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Can&apos;t make it anymore? Withdraw your application so we can give your spot to someone on the waitlist.
            This can&apos;t be undone from the site.
          </p>
          <Message state={state} />
          {confirming ? (
            <form action={action} className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4">
              <p className="text-sm font-semibold">Withdraw your application?</p>
              <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={pending}>
                  {pending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                  Yes, withdraw
                </Button>
                <Button type="button" variant="ghost" className="border-input" onClick={() => setConfirming(false)} disabled={pending}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <Button type="button" variant="outline" className="self-start" onClick={() => setConfirming(true)}>
              Withdraw application
            </Button>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {status === "withdrawn"
            ? "You withdrew your application. Changed your mind? Email us."
            : status === "draft"
              ? "You haven't submitted an application. A draft you don't submit is never reviewed."
              : status === "rejected"
                ? "There's nothing to change on your application."
                : "You haven't started an application."}
        </p>
      )}
    </SettingsBox>
  )
}

/** Danger zone: delete the account, once they've typed their email. */
export function DeleteAccount({ email, sharedWithMlh }: { email: string; sharedWithMlh: boolean }) {
  const [state, action, pending] = useActionState(deleteMyAccount, initialSettingsState)
  const [typed, setTyped] = useState("")
  const matches = typed.trim().toLowerCase() === email.toLowerCase()

  return (
    <SettingsBox title="Danger zone" danger>
      <form action={action} className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Delete your account, your application and your resume. This can&apos;t be undone, and you&apos;d need to
          apply again from scratch.
          {sharedWithMlh &&
            " You agreed to share your application with Major League Hacking: anything already shared with MLH stays with them, so ask MLH if you want it deleted there too."}
        </p>
        <Field>
          <FieldLabel htmlFor="confirm-email">
            Type <span className="font-semibold text-foreground">{email}</span> to confirm
          </FieldLabel>
          <Input
            id="confirm-email"
            name="confirm-email"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <Message state={state} />
        <Button type="submit" className="self-start" disabled={!matches || pending}>
          {pending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
          Delete my account
        </Button>
      </form>
    </SettingsBox>
  )
}
