import * as React from "react"

const MOBILE_BREAKPOINT = 768
const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

// Whether the screen is phone-sized, for the dashboard's side panel (which
// slides in on phones). shadcn's version set state inside an effect; this
// follows the media query with useSyncExternalStore instead, which React
// keeps in sync without an extra render. On the server it's false.
function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

export function useIsMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
