"use client"

import { Loader2Icon } from "lucide-react"
import { useActionState, useState } from "react"

import { decideApplication, saveNotes } from "@/app/actions/admin"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { initialSettingsState } from "@/lib/settings"
import { cn } from "@/lib/utils"

// The admin's controls on one application: the decision buttons and the
// internal note.

const CHOICES = [
  { decision: "accepted", label: "Accept" },
  { decision: "waitlisted", label: "Waitlist" },
  { decision: "rejected", label: "Reject" },
] as const

/**
 * Accept / Waitlist / Reject. The current decision is filled in red. Deciding
 * opens the next application waiting for review (`next`), if there is one.
 * "Undo decision" puts it back to submitted.
 */
export function DecisionButtons({ id, status, next }: { id: string; status: string; next: string | null }) {
  const [state, action, pending] = useActionState(decideApplication, initialSettingsState)
  const [clicked, setClicked] = useState<string | null>(null)
  const decided = status === "accepted" || status === "waitlisted" || status === "rejected"

  return (
    <form action={action} className="flex flex-col gap-3" onSubmit={(event) => {
      const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
      setClicked(submitter?.value ?? null)
    }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="flex flex-wrap gap-2">
        {CHOICES.map((choice) => {
          const current = status === choice.decision
          return (
            <Button
              key={choice.decision}
              type="submit"
              name="decision"
              value={choice.decision}
              variant={current ? "default" : "outline"}
              disabled={pending || current}
              aria-pressed={current}
              className={cn("min-w-28", current && "disabled:opacity-100")}
            >
              {pending && clicked === choice.decision && <Loader2Icon className="animate-spin" aria-hidden="true" />}
              {choice.label}
            </Button>
          )
        })}
        {decided && (
          <Button type="submit" name="decision" value="submitted" variant="ghost" className="border-input" disabled={pending}>
            Undo decision
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {next ? "Deciding opens the next application waiting for review." : "This is the last application waiting for review."}
      </p>
      {state.status === "error" && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-signal">
          {state.message}
        </p>
      )}
    </form>
  )
}

/** The internal note: only admins see it. */
export function NotesForm({ id, notes, byName }: { id: string; notes: string; byName: string | null }) {
  const [state, action, pending] = useActionState(saveNotes, initialSettingsState)

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <Textarea name="notes" defaultValue={notes} maxLength={2000} placeholder="Only admins see this." className="min-h-28" />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="outline" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
          Save note
        </Button>
        <p className="text-xs text-muted-foreground" role="status">
          {state.status === "done" ? state.message : state.status === "error" ? state.message : byName ? `Last edited by ${byName}` : ""}
        </p>
      </div>
    </form>
  )
}
