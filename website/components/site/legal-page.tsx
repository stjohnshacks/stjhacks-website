import { Footer } from "@/components/site/footer"
import { SimpleHeader } from "@/components/site/simple-header"
import { contact, type LegalSection } from "@/lib/content"

/** A policy page (privacy policy, code of conduct): a big title, the date, and sections with a red rule. */
export function LegalPage({
  heading,
  updated,
  intro,
  sections,
  contactPrompt,
}: {
  heading: string
  updated: string
  intro: string[]
  sections: LegalSection[]
  contactPrompt: string
}) {
  return (
    <>
      <SimpleHeader />
      <main className="flex-1">
        <article className="mx-auto w-full max-w-3xl px-4 pt-10 pb-20 sm:px-8 sm:pt-16 sm:pb-28">
          <h1 className="font-display text-6xl leading-none tracking-tight text-white uppercase sm:text-8xl">{heading}</h1>
          <p className="mt-4 text-sm font-semibold tracking-[0.15em] text-signal uppercase">Last updated {updated}</p>

          <div className="mt-10 space-y-4 text-lg leading-relaxed text-white/85">
            {intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {sections.map((section) => (
            <Section key={section.heading} heading={section.heading}>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.list && (
                <ul className="list-disc space-y-2 pl-5 marker:text-primary">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.after?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </Section>
          ))}

          <Section heading="Contact us">
            <p>
              {contactPrompt} Email{" "}
              <a
                href={`mailto:${contact.email}`}
                className="font-semibold text-white underline underline-offset-4 hover:text-signal"
              >
                {contact.email}
              </a>
              .
            </p>
          </Section>
        </article>
      </main>
      <Footer />
    </>
  )
}

function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="mt-12 border-l-4 border-primary pl-5 sm:pl-8">
      <h2 className="text-2xl font-bold tracking-tight text-white">{heading}</h2>
      <div className="mt-3 space-y-4 leading-relaxed text-white/80">{children}</div>
    </section>
  )
}
