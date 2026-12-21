import { contact, event } from "@/lib/content"

// A one-line footer for the signed-in pages (the dashboard and the
// application): the event on the left; the contact email and MLH's code of
// conduct on the right, as red links. On phones the two
// halves stack.
export function AppFooter() {
  return (
    <footer className="border-t border-border">
      <div className="flex flex-col gap-3 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-8">
        <p>
          St. John&apos;s Hacks 2027 · St. John&apos;s University, Queens · {event.date}
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          <p>
            Questions?{" "}
            <a href={`mailto:${contact.email}`} className={LINK}>
              {contact.email}
            </a>
          </p>
          <a
            href="https://github.com/MLH/mlh-policies/blob/main/code-of-conduct.md"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            MLH Code of Conduct
          </a>
        </div>
      </div>
    </footer>
  )
}

const LINK =
  "font-semibold text-primary transition-colors hover:text-primary/80"
