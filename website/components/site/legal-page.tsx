import type { ReactNode } from "react"

import { Footer } from "@/components/site/footer"
import { Navbar } from "@/components/site/navbar"
import type { LegalBlock, LegalSection } from "@/lib/privacy-policy"

/** A policy page (the privacy policy): a big title, the date, and sections with a red rule. */
export function LegalPage({
  heading,
  updated,
  intro,
  sections,
}: {
  heading: string
  updated: string
  intro: LegalBlock[]
  sections: LegalSection[]
}) {
  return (
    <>
      {/* The landing page's navbar (fixed to the top), so main starts below it. */}
      <Navbar />
      <main className="flex-1 pt-16">
        <article className="mx-auto w-full max-w-3xl px-4 pt-10 pb-20 sm:px-8 sm:pt-16 sm:pb-28">
          <h1 className="font-display text-6xl leading-none tracking-tight text-primary uppercase sm:text-8xl">{heading}</h1>
          <p className="mt-4 text-sm font-semibold tracking-[0.15em] text-white uppercase">Last updated {updated}</p>

          <div className="mt-10 space-y-4 text-lg leading-relaxed text-white/85">
            <Blocks blocks={intro} />
          </div>

          {sections.map((section) => (
            <section key={section.heading} className="mt-12 border-l-4 border-primary pl-5 sm:pl-8">
              <h2 className="text-2xl font-bold tracking-tight text-primary">{section.heading}</h2>
              <div className="mt-3 space-y-4 leading-relaxed text-white/80">
                <Blocks blocks={section.blocks} />
              </div>
            </section>
          ))}
        </article>
      </main>
      <Footer />
    </>
  )
}

/** Paragraphs, smaller headings and bulleted lists, in order. */
function Blocks({ blocks }: { blocks: LegalBlock[] }) {
  return blocks.map((block, i) => {
    if (typeof block === "string") {
      return (
        <p key={i} className="break-words">
          {inline(block)}
        </p>
      )
    }
    if ("subheading" in block) {
      return (
        <h3 key={i} className="pt-4 text-lg font-bold text-white">
          {block.subheading}
        </h3>
      )
    }
    return (
      <ul key={i} className="list-disc space-y-2 pl-5 marker:text-primary">
        {block.list.map((item) => (
          <li key={item}>{inline(item)}</li>
        ))}
      </ul>
    )
  })
}

/** Text with its **bold** words and [links](address) drawn. */
function inline(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      return (
        <a
          key={i}
          href={link[2]}
          {...(link[2].startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
          className="font-semibold text-primary underline underline-offset-4 transition-colors hover:text-white"
        >
          {link[1].replaceAll("**", "")}
        </a>
      )
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return part
  })
}
