import Link from "next/link"

import { StormSkyline } from "@/components/site/storm-skyline"

// shadcn's login-02 frame for the sign-in and sign-up pages: the name and the
// form on the left, and the hero's 3D storm over the city filling the right
// half (click the sky to call down a bolt). Below lg the city is hidden and
// the form takes the whole width.
export default function SplitAuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-svh flex-1 lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center md:justify-start">
          <Link
            href="/"
            aria-label="St. John's Hacks home"
            className="rounded-full font-display text-2xl leading-none tracking-tight text-primary uppercase outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
          >
            St. John&rsquo;s Hacks
          </Link>
        </div>
        <main className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-lg">{children}</div>
        </main>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <StormSkyline fadeOnScroll={false} className="absolute inset-0" />
      </div>
    </div>
  )
}
