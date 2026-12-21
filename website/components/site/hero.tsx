import Image from "next/image"

import { RegisterButton } from "@/components/site/auth-buttons"
import { StormSkyline } from "@/components/site/storm-skyline"
import { mascot } from "@/lib/content"

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      <StormSkyline className="absolute inset-0 -z-10" />
      {/* Darkens the bottom so the text reads, and fades into the page below. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-linear-to-b from-transparent via-background/55 to-background"
      />
      {mascot && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[12vw] -z-10 mx-auto h-[45svh] w-full max-w-md">
          <Image
            src={mascot}
            alt="The St. John's mascot flexing"
            fill
            preload
            sizes="(min-width: 640px) 28rem, 100vw"
            className="object-contain object-bottom"
          />
        </div>
      )}

      {/* The date and address ride in on the subway train just below. */}
      <div className="mt-auto px-4 pt-36 pb-3 sm:px-8 sm:pb-4">
        <h1
          id="hero-title"
          className="font-display text-[15vw] leading-[0.92] tracking-tight whitespace-nowrap text-primary uppercase sm:text-[9vw] sm:leading-[0.86]"
        >
          St. John&rsquo;s <br className="sm:hidden" />
          Hacks
        </h1>
        {/* Sized and capped so it sets as two balanced lines on larger screens. */}
        <p className="mt-2 max-w-4xl text-lg leading-snug font-bold text-balance text-white uppercase sm:mt-3 sm:text-2xl">
          A Red Storm is brewing over NYC. Join us for an electrifying
          36-hour hackathon on March 13–14 at St. John&rsquo;s University.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 pb-4 sm:mt-3 sm:pb-6">
          <p className="text-lg font-bold tracking-wide text-white uppercase sm:text-2xl">
            Applications now open !
          </p>
          {/* A red glow around the button (the site's red, #cf102d) that grows on
              hover. The red fills the button's border too (bg-clip-border) and
              stays solid on hover, so no dark ring shows between it and the glow. */}
          <RegisterButton className="h-11 rounded-md bg-clip-border px-10 text-base font-bold tracking-wide uppercase shadow-[0_0_20px_4px_rgba(207,16,45,0.55)] duration-300 hover:bg-primary hover:shadow-[0_0_32px_8px_rgba(207,16,45,0.8)]" />
        </div>
      </div>
    </section>
  )
}
