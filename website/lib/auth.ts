// Shared by the sign-in forms (client) and the auth server actions.

/** The sign-in services offered alongside email, in the order they're shown. */
export const providers = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
] as const

export type ProviderId = (typeof providers)[number]["id"]

export const isProvider = (value: unknown): value is ProviderId =>
  providers.some((provider) => provider.id === value)

export const MIN_PASSWORD_LENGTH = 8

/**
 * Where people land after signing in or confirming their email: the hacker
 * dashboard. Anyone who hasn't started an application is sent on from there
 * to the form while registration is open.
 */
export const AFTER_SIGN_IN = "/dashboard"

/** What an email form shows after it's submitted. */
export type AuthFormState =
  | { status: "idle" }
  /** Done, and there's nothing more to do here (e.g. "check your email"). */
  | { status: "sent"; message: string }
  | {
      status: "error"
      message: string
      /** What was typed, so the form can put it back. Never the password. */
      name?: string
      email?: string
    }

export const initialAuthState: AuthFormState = { status: "idle" }

/** Messages for ?error= on /sign-in, set by the callback and the proxy. */
export const signInErrors: Record<string, string> = {
  cancelled: "Sign in was cancelled. Pick an account to continue.",
  callback: "Sign in didn't finish. Please try again.",
  start: "We couldn't reach that sign-in service. Please try again.",
  link: "That link has expired or was already used. Please try again.",
  provider: "That sign-in option isn't available.",
}
