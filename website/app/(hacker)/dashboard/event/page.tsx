import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"

import { EventCard } from "@/components/hacker-dashboard"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { faqs } from "@/lib/content"

export const metadata: Metadata = {
  title: "Event | St. John's Hacks",
  robots: { index: false },
}

// The event: when and where, with directions, and the FAQ. The schedule,
// Discord and what to bring go here as the event gets closer.
export default function EventPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl leading-none tracking-tight text-white uppercase sm:text-5xl">Event</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.5fr]">
        {/* The countdown reads today's date, so it waits for the request. */}
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-card" />}>
          <Countdown />
        </Suspense>
        <Card id="faq" className="scroll-mt-20">
          <CardHeader>
            <CardTitle>Frequently asked questions</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion>
              {faqs.map((faq) => (
                <AccordionItem key={faq.question} value={faq.question}>
                  <AccordionTrigger className="font-semibold">{faq.question}</AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-muted-foreground">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

async function Countdown() {
  await connection()
  return <EventCard />
}
