import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { ApplicationsTable } from "@/components/admin-applications-table"
import { getAdmin, listApplications } from "@/lib/server/admin-applications"

export const metadata: Metadata = {
  title: "Admin | St. John's Hacks",
  robots: { index: false },
}

// The admin dashboard's front page: every submitted application in a table
// (components/admin-applications-table.tsx) to sort, search, filter by status
// and page through. Each row opens the application to decide it.
export default function AdminPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl leading-none tracking-tight text-primary uppercase sm:text-5xl">Applications</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white/5" />}>
        <Applications />
      </Suspense>
    </div>
  )
}

async function Applications() {
  const admin = await getAdmin()
  if (!admin) notFound()
  const applications = await listApplications()

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        Signed in as <span className="font-semibold text-foreground">{admin.name}</span>. Your name is recorded on each
        decision you make.
      </p>
      <ApplicationsTable data={applications} />
    </div>
  )
}
