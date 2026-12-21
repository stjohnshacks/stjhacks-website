import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { supabaseAuthEnv } from "@/lib/supabase-auth-env"

// Pages for people who aren't signed in yet, and where signed-in visitors go
// instead: someone signing up is on their way to register.
const SIGNED_OUT_PAGES: Record<string, string> = {
  "/sign-in": "/dashboard",
  "/sign-up": "/register",
  "/forgot-password": "/dashboard",
}
// Pages that need a session, and where everyone else goes instead: Register
// leads to making an account first; the rest to signing in.
const SIGNED_IN_PAGES: Record<string, string> = {
  "/register": "/sign-up",
  "/dashboard": "/sign-in",
  "/admin": "/sign-in",
  "/reset-password": "/sign-in?error=link",
}

// Runs before the sign-in and account pages only, so the rest of the site
// stays static. It refreshes the sign-in session when it's due (pages can't
// write cookies themselves), and sends people to the right page for whether
// they're signed in. This is just a quick check; the pages and actions that
// need a session check it again themselves.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const { url, key } = supabaseAuthEnv()

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options)
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value)
      },
    },
  })

  const { data } = await supabase.auth.getClaims()
  const signedIn = Boolean(data?.claims)
  const { pathname } = request.nextUrl

  const goTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url))
    // Keep any refreshed session cookies.
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie)
    return redirect
  }
  // The dashboard's pages (/dashboard/application...) count as /dashboard,
  // and the admin pages as /admin.
  const page = pathname.startsWith("/dashboard/") ? "/dashboard" : pathname.startsWith("/admin/") ? "/admin" : pathname
  if (!signedIn && page in SIGNED_IN_PAGES) return goTo(SIGNED_IN_PAGES[page])
  if (signedIn && pathname in SIGNED_OUT_PAGES) return goTo(SIGNED_OUT_PAGES[pathname])

  // Session cookies must never be cached and served to someone else.
  response.headers.set("Cache-Control", "private, no-store")
  return response
}

export const config = {
  // Keep in step with the two lists above.
  matcher: ["/sign-in", "/sign-up", "/forgot-password", "/register", "/dashboard", "/dashboard/:path*", "/admin", "/admin/:path*", "/reset-password"],
}
