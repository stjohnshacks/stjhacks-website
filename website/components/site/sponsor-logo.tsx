import Image from "next/image"

import type { Sponsor } from "@/lib/content"
import { cn } from "@/lib/utils"

/**
 * A sponsor's logo as a tile in the logo's own background color, framed to
 * fill it, so logos that come as squares and as wide banners line up as
 * matching tiles. Without a logo file it shows the sponsor's name instead.
 * The size comes from `className`; `sizes` is passed on to the image.
 */
export function SponsorLogo({
  sponsor,
  sizes,
  className,
}: {
  sponsor: Sponsor
  sizes: string
  className?: string
}) {
  return (
    <div
      className={cn("@container relative flex items-center justify-center overflow-hidden rounded-xl", className)}
      style={{ backgroundColor: sponsor.background }}
    >
      {sponsor.logo ? (
        <Image
          src={sponsor.logo}
          alt={sponsor.name}
          fill
          sizes={sizes}
          className={sponsor.fit === "cover" ? "object-cover" : "object-contain"}
          style={{ transform: sponsor.zoom !== 1 ? `scale(${sponsor.zoom})` : undefined }}
        />
      ) : (
        <span className="px-[6cqw] text-center font-display text-[9cqw] leading-none text-white uppercase">
          {sponsor.name}
        </span>
      )}
    </div>
  )
}
