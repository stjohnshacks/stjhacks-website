import type { ReactNode } from "react"

// The fixed bar behind the navbar: always dark and blurred, so the links stay
// readable over the hero and the sections below.
export function NavShell({ children }: { children: ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-background/75 backdrop-blur-md">
      {children}
    </header>
  )
}
