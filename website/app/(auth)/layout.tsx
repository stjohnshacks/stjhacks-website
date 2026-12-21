import { SimpleHeader } from "@/components/site/simple-header"
import { StormSkyline } from "@/components/site/storm-skyline"

// The frame for the account pages (sign-in and sign-up have their own, in
// (auth-split)): the hero's 3D storm over the
// city, fixed behind the page (click the sky to call down a bolt), a slim
// sticky bar with the name, and one card in the middle, at shadcn login-01's
// width.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative isolate flex flex-1 flex-col">
      <StormSkyline fadeOnScroll={false} className="fixed inset-0 -z-10" />
      {/* Darkens the edges a little, so the card and the bar stand out. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(5,10,26,0.55))]"
      />
      {/* Pinned to the top while the page scrolls (the registration form is
          long), with just the name; it links back home. */}
      <SimpleHeader sticky backLink={false} />
      <main className="relative flex flex-1 items-center justify-center px-4 py-10 md:p-10">
        {/* login-01's width. */}
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  )
}
