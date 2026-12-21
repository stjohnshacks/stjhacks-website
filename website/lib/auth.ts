// Shared by the sign-in forms (client) and the auth server actions.

export const MIN_PASSWORD_LENGTH = 8

/**
 * Where people land after signing in or confirming their email: the hacker
 * dashboard, where anyone who hasn't started an application gets a button to
 * begin one while registration is open.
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
      firstName?: string
      lastName?: string
      email?: string
    }

export const initialAuthState: AuthFormState = { status: "idle" }

/** Messages for ?error= on /sign-in, set by the callback and the proxy. */
export const signInErrors: Record<string, string> = {
  callback: "Sign in didn't finish. Please try again.",
  link: "That link has expired or was already used. Please try again.",
}
