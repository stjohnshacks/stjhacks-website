"use client"

import { useEffect, useState } from "react"

import { event } from "@/lib/content"

// "Red Storm Watch": a red banner across the top of the dashboard with a live
// countdown to the event (event.startsAt in lib/content.ts), ticking every
// second. The time left is worked out in the browser only, so the page never
// shows a server's stale clock; until then the numbers show as dashes.

const START = new Date(event.startsAt).getTime()

type Left = { days: number; hours: number; minutes: number; seconds: number }

function timeLeft(now: number): Left | null {
  const ms = START - now
  if (ms <= 0) return null
  const total = Math.floor(ms / 1000)
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

export function StormWatch() {
  // undefined: not worked out yet (first render); null: it's started.
  const [left, setLeft] = useState<Left | null | undefined>(undefined)

  useEffect(() => {
    const tick = () => setLeft(timeLeft(Date.now()))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [])

  const units: { label: string; value: number | undefined }[] = [
    { label: "Days", value: left?.days },
    { label: "Hours", value: left?.hours },
    { label: "Minutes", value: left?.minutes },
    { label: "Seconds", value: left?.seconds },
  ]

  return (
    <section
      aria-label="Red Storm Watch"
      className="flex flex-col gap-5 rounded-2xl bg-primary px-6 py-6 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8"
    >
      <div>
        <p className="font-display text-4xl leading-none tracking-tight uppercase sm:text-5xl">Red Storm Watch</p>
        <p className="mt-2 text-sm text-white/85">
          {left === null ? "The storm is here. St. John's Hacks has started!" : `St. John's Hacks starts ${event.date}.`}
        </p>
      </div>
      {left !== null && (
        // Not read out as it ticks (every second would be noisy).
        <div className="flex gap-3 sm:gap-4" role="timer" aria-live="off">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="flex min-w-16 flex-col items-center rounded-xl bg-black/20 px-3 py-2 sm:min-w-20"
            >
              <span className="font-display text-3xl leading-none tabular-nums sm:text-4xl">
                {unit.value === undefined ? "--" : String(unit.value).padStart(2, "0")}
              </span>
              <span className="mt-1 text-[0.65rem] font-semibold tracking-wider text-white/80 uppercase">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
