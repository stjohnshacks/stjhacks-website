import "server-only"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { connection } from "next/server"
import { cache } from "react"

import { supabaseAuthEnv } from "@/lib/supabase-auth-env"

// The only module that signs people in or reads who's signed in. Sign-in runs
// through Supabase Auth (email and password), with the session kept in
// cookies.

/** A Supabase client for this request, acting as whoever is signed in. */
export async function createAuthClient() {
  // Cookies first: that marks the page as per-request, so it's never
  // prerendered at build time, when these settings may not be there.
  const store = await cookies()
  // And wait for a real visit. Pages are otherwise prefetched ahead of time
  // with the visitor's cookies, and Supabase checks a session's expiry
  // against the clock (Date.now()), which isn't allowed then. It also keeps
  // prefetches from calling Supabase.
  await connection()
  const { url, key } = supabaseAuthEnv()
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) store.set(name, value, options)
        } catch {
          // Server Components can't set cookies. That's fine: proxy.ts
          // refreshes the session before the page renders.
        }
      },
    },
  })
}

/** What the pages show about the signed-in person. */
export type Member = {
  /** Their Supabase user id (their resume lives at <id>/resume.pdf). */
  id: string
  name: string
  /** As they typed them at sign-up (blank for older accounts, which only have a full name). */
  firstName: string
  lastName: string
  email: string
  avatarUrl: string | null
  provider: string
}

/** The signed-in person, checked with Supabase, or null if no one is. */
// cache(): the dashboard's side panel and page both ask, so it's checked with
// Supabase once per request.
export const getCurrentMember = cache(async function getCurrentMember(): Promise<Member | null> {
  const supabase = await createAuthClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return null

  const { user } = data
  const meta = user.user_metadata ?? {}
  const via = user.app_metadata?.provider
  const provider = via === "email" ? "email" : "your account"
  return {
    id: user.id,
    name: meta.full_name || meta.name || meta.user_name || user.email?.split("@")[0] || "Hacker",
    firstName: typeof meta.first_name === "string" ? meta.first_name : "",
    lastName: typeof meta.last_name === "string" ? meta.last_name : "",
    email: user.email ?? "",
    avatarUrl: meta.avatar_url || meta.picture || null,
    provider,
  }
})
