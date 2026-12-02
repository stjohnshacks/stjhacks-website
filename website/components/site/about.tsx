import { WingPanel } from "@/components/site/wing-reveal"
import { about } from "@/lib/content"

// The About copy sits inside Johnny Thunderbird's wing, which grows to fit
// what it holds (on phones, a plain red block with feathers along the bottom). It
// reads straight down in steps, all on one left edge: the heading and intro, a
// row of quick facts, the weekend in four numbered points, and a closing note
// for beginners.
export function About() {
  return (
    <WingPanel id="about" className="mt-20 sm:mt-28">
      {/* Heading and intro. */}
      <h2 className="font-display text-4xl uppercase tracking-tight sm:text-6xl lg:text-7xl">{about.heading}</h2>
      <p className="mt-3 max-w-3xl text-base leading-relaxed sm:mt-5 sm:text-lg">{about.intro}</p>

      {/* Quick facts. */}
      <dl className="mt-6 grid grid-cols-2 gap-2 sm:mt-8 sm:gap-3 lg:grid-cols-4">
        {about.facts.map((fact) => (
          <div key={fact.value} className="flex flex-col rounded-lg border-2 border-white px-3 py-2 sm:px-4 sm:py-3">
            <dt className="font-display text-xl leading-none uppercase sm:text-3xl">{fact.value}</dt>
            <dd className="mt-1 text-xs sm:text-sm">{fact.label}</dd>
          </div>
        ))}
      </dl>

      {/* The weekend, in numbered points. The numbers sit in a fixed-width
          column so every title starts on the same line. */}
      <div className="mt-8 sm:mt-12">
        <h3 className="text-xl font-bold tracking-tight sm:text-2xl">{about.weekendHeading}</h3>
        <ol className="mt-3 grid max-w-4xl gap-x-10 gap-y-4 sm:mt-5 sm:grid-cols-2 sm:gap-y-6">
          {about.weekend.map((item, i) => (
            <li key={item.title} className="flex gap-3 sm:gap-4">
              <span aria-hidden="true" className="w-8 shrink-0 font-display text-2xl leading-none sm:w-10 sm:text-3xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-base font-bold sm:text-lg">{item.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed sm:text-base">{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Closing note for beginners, set off by a rule, with the call to action
          in bold. */}
      <div className="mt-8 max-w-2xl border-t-2 border-white/40 pt-5 sm:mt-12 sm:pt-7">
        <p className="text-base leading-relaxed sm:text-lg">{about.closing.body}</p>
        <p className="mt-2 font-display text-2xl uppercase sm:text-3xl">{about.closing.callToAction}</p>
      </div>
    </WingPanel>
  )
}
