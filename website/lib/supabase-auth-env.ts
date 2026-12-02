// The Supabase settings for signing people in. Shared by lib/server/auth.ts
// and proxy.ts. This uses the publishable key, never the secret one: it acts
// as the signed-in person, so row-level security still applies.
export function supabaseAuthEnv() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set.")
  }
  return { url, key }
}
