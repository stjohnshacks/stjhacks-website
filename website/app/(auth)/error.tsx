"use client" // Error boundaries must be Client Components

import Link from "next/link"
import { useEffect } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { contact } from "@/lib/content"

// Shown in place of a sign-in, account or registration page if something
// breaks while loading it (say, Supabase is down), inside the same frame.
export default function AuthError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Something went wrong</CardTitle>
        <CardDescription>
          We couldn&apos;t load this page. Please try again in a moment. If it keeps happening, email{" "}
          <a href={`mailto:${contact.email}`} className="underline underline-offset-4">
            {contact.email}
          </a>
          .
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Button type="button" onClick={() => retry()}>
          Try again
        </Button>
        <Button nativeButton={false} variant="outline" render={<Link href="/" />}>
          Back to the site
        </Button>
      </CardContent>
    </Card>
  )
}
