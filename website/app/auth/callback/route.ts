import type { EmailOtpType } from "@supabase/supabase-js"
import { NextResponse, type NextRequest } from "next/server"

import { AFTER_SIGN_IN } from "@/lib/auth"
import { createAuthClient } from "@/lib/server/auth"

// Where people land from Google or GitHub, and from the links in our emails
// (confirm your email, reset your password). Either way the link carries a
// one-time code, traded here for a session saved in cookies.
//
// Two kinds of code arrive:
// - `code`: Google, GitHub, and email links opened in the same browser that
//   asked for them.
// - `token_hash` and `type`: email links from Supabase email templates that
//   point here directly; these work in any browser.

// Only these pages can be the next stop, so the link can't send people off-site.
const NEXT_PAGES = [AFTER_SIGN_IN, "/register", "/reset-password"]

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const code = searchParams.get("code")
  const tokenHash = searchParams.get("token_hash")
  const type = searchParams.get("type") as EmailOtpType | null
  const askedFor = searchParams.get("next")
  let next = NEXT_PAGES.includes(askedFor ?? "") ? askedFor! : AFTER_SIGN_IN
  if (type === "recovery") next = "/reset-password"

  if (code || (tokenHash && type)) {
    const supabase = await createAuthClient()
    const flowId = searchParams.get("sb_flow_id")
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined)
      : await supabase.auth.verifyOtp({ type: type!, token_hash: tokenHash! })
    if (!error) return NextResponse.redirect(new URL(next, request.url))
    console.error("Sign in: code exchange failed:", error.message)
    return NextResponse.redirect(new URL("/sign-in?error=link", request.url))
  }

  // No code means they cancelled, or the provider sent back an error.
  const reason = searchParams.get("error") === "access_denied" ? "cancelled" : "callback"
  return NextResponse.redirect(new URL(`/sign-in?error=${reason}`, request.url))
}
