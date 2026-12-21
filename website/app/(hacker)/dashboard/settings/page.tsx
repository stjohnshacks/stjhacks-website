import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { AccountSettings, ApplicationSettings, DeleteAccount } from "@/components/settings-forms"
import { getCurrentMember } from "@/lib/server/auth"
import { getMyRegistration } from "@/lib/server/registration"

export const metadata: Metadata = {
  title: "Settings | St. John's Hacks",
  robots: { index: false },
}

// Their account: change password, withdraw an application, delete the account.
export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl leading-none tracking-tight text-primary uppercase sm:text-5xl">Settings</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-card" />}>
        <Settings />
      </Suspense>
    </div>
  )
}

async function Settings() {
  const [member, mine] = await Promise.all([getCurrentMember(), getMyRegistration()])
  if (!member) redirect("/sign-in")

  return (
    <div className="flex flex-col gap-5">
      <AccountSettings email={member.email} />
      <ApplicationSettings status={mine?.status ?? null} />
      <DeleteAccount email={member.email} sharedWithMlh={mine?.values.mlh_share_info ?? false} />
    </div>
  )
}
