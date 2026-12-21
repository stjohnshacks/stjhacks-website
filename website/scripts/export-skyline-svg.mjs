// Writes the hero's storm skyline out as SVG files, for social posts, banners
// and anything else that needs the city without the website.
//
// It lays the scene out with the same code and seed as the site
// (lib/three/skyline-data.ts), so the buildings, windows, stars and clouds are
// the ones the hero shows. Then it draws each piece as a vector shape instead
// of through WebGL. Every part sits in its own named group (sky, stars, moon,
// clouds, skyline-far, ...), so it can be edited in Figma, Illustrator or
// Inkscape.
//
// Run from website/ (needs Node 22.18 or later, to load the .ts module):
//
//   npm run export:skyline                         every preset, into exports/skyline/
//   npm run export:skyline -- 1500x500             one custom size
//   npm run export:skyline -- --out some/dir
//
// Each size comes in two versions: a calm night, and "-storm", with a bolt of
// red lightning mid-strike lighting up the clouds and rooftops around it.

import { mkdirSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"

import {
  CAMERA_Z,
  CLOUD_DARK,
  CLOUD_FLASH,
  CLOUD_LIGHT,
  GROUND,
  KIND_METAL,
  KIND_WINDOWS,
  MAX_ASPECT,
  MOON,
  PUFF_SIZE,
  RED,
  SCENE_SEED,
  SKY_COLORS,
  STAR_Z,
  BUILDING_NAVY,
  BUILDING_NAVY_TOP,
  WINDOW_CELL,
  boltStrokes,
  cloudLayout,
  halfH,
  mulberry32,
  range,
  skylineLayers,
  starField,
} from "../lib/three/skyline-data.ts"

const PRESETS = [
  { name: "skyline-16x9", width: 1920, height: 1080 },
  { name: "skyline-square", width: 1080, height: 1080 },
  { name: "skyline-4x5", width: 1080, height: 1350 },
  { name: "skyline-story-9x16", width: 1080, height: 1920 },
  { name: "skyline-header-3x1", width: 1500, height: 500 },
]

/**
 * How bright the storm version's flash is, from 0 to 1. On the site the peak
 * lasts a split second; held still, the full flash turns the whole city red.
 */
const FLASH = 0.55

/* -------------------------------------------------------------------------- */
/* Color                                                                      */
/* -------------------------------------------------------------------------- */

// The scene is lit in linear color, like three.js, and converted to sRGB hex
// only when written out.

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
const toSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)
const clamp01 = (x) => Math.min(1, Math.max(0, x))

/** "#rrggbb" to linear [r, g, b]. */
function lin(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => toLinear(v / 255))
}

/** Linear [r, g, b] to "#rrggbb", clipping anything brighter than white. */
function hex(rgb) {
  return "#" + rgb.map((c) => Math.round(toSrgb(clamp01(c)) * 255).toString(16).padStart(2, "0")).join("")
}

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const add = (a, b) => a.map((v, i) => v + b[i])
const scale = (a, k) => a.map((v) => v * k)

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

/**
 * The opacity that makes a glow drawn normally look like the scene's
 * additive one. On a near-black background, adding k of a color in linear
 * light comes out at about toSrgb(k) of that color in sRGB.
 */
const glowAlpha = (k) => toSrgb(clamp01(k))

/* -------------------------------------------------------------------------- */
/* The window shader, in float32                                              */
/* -------------------------------------------------------------------------- */

// The GPU decides which windows are lit with a hash in 32-bit floats. Doing
// the same arithmetic with Math.fround lights (very nearly) the same windows.

const F = Math.fround
const fract = (x) => F(x - Math.floor(x))

function hash(px, py) {
  px = fract(F(px * F(123.34)))
  py = fract(F(py * F(456.21)))
  const d = F(F(px * F(px + F(45.32))) + F(py * F(py + F(45.32))))
  px = F(px + d)
  py = F(py + d)
  return fract(F(px * py))
}

const WARM = [1.0, 0.72, 0.38]
const COOL = [0.62, 0.74, 1.0]

/** The window in cell (cx, cy) of a building, or null if its light is off. */
function windowLight(cx, cy, seed, spec) {
  const s17 = F(seed * 17)
  const r = hash(F(cx + s17), F(cy + s17))
  if (r < F(1 - F(spec.windows))) return null
  // Some buildings are mostly dark.
  if (fract(F(seed * F(7.31))) < F(0.12)) return null
  // A few lights are switched off at any moment.
  const k = Math.floor(F(r * 30))
  if (hash(F(F(cx * F(1.7)) + k), F(F(cy * F(1.7)) + k)) < F(0.05)) return null
  const cool = hash(F(cx + F(3.1)), F(cy + F(3.1))) >= F(0.78)
  const bright = (0.35 + 0.65 * hash(F(cx + F(9.7)), F(cy + F(9.7)))) * spec.windowBright
  return { cool, bright }
}

/* -------------------------------------------------------------------------- */
/* Geometry                                                                   */
/* -------------------------------------------------------------------------- */

function insidePolygon(x, y, points) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]
    const [xj, yj] = points[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

function bounds(points) {
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}

/** Finds the frontmost piece of a layer at a point, quickly. */
function pieceFinder(pieces, bucketWidth) {
  const buckets = new Map()
  pieces.forEach((piece, index) => {
    const b = bounds(piece.points)
    piece.bounds = b
    for (let k = Math.floor(b.x0 / bucketWidth); k <= Math.floor(b.x1 / bucketWidth); k++) {
      if (!buckets.has(k)) buckets.set(k, [])
      buckets.get(k).push(index)
    }
  })
  return (x, y) => {
    const list = buckets.get(Math.floor(x / bucketWidth)) ?? []
    for (let i = list.length - 1; i >= 0; i--) {
      if (insidePolygon(x, y, pieces[list[i]].points)) return list[i]
    }
    return -1
  }
}

/* -------------------------------------------------------------------------- */
/* SVG                                                                        */
/* -------------------------------------------------------------------------- */

const n = (v, digits = 1) => String(+v.toFixed(digits))

function gradientStops(samples) {
  return samples
    .map(({ offset, color, opacity = 1 }) => {
      const o = opacity < 1 ? ` stop-opacity="${n(opacity, 3)}"` : ""
      return `<stop offset="${n(offset, 4)}" stop-color="${color}"${o}/>`
    })
    .join("")
}

function render({ width, height, storm }) {
  const aspect = width / height
  if (aspect > MAX_ASPECT) throw new Error(`${width}x${height} is wider than the skyline (at most ${MAX_ASPECT}:1)`)

  // Scene positions are in half-heights of the view: x from -aspect to
  // aspect, y from -1 (bottom) to 1 (top). S converts them to pixels.
  const S = height / 2
  const sx = (x) => (x + aspect) * S
  const sy = (y) => (1 - y) * S
  // Sizes the site draws in CSS pixels, for a hero about 1080 tall.
  const px = height / 1080
  const onScreen = (x0, x1, y0, y1) => x1 >= -aspect && x0 <= aspect && y1 >= -1 && y0 <= 1

  // Lay the scene out exactly as the site does: same seed, same order.
  const rand = mulberry32(SCENE_SEED)
  const stars = starField(rand)
  const layers = skylineLayers(rand)
  const { puffs, clouds } = cloudLayout(rand)

  const defs = []
  // Everything but the sky, as [depth, svg], to be drawn back to front.
  const items = []

  /* Lightning ------------------------------------------------------------- */

  // Lightning comes out of clouds that sit behind the middle row of
  // buildings, so most bolts end up half hidden. Try a few bolts from each
  // cloud on screen and keep the one that shows the most, near the middle.
  let bolt = null
  if (storm) {
    const finders = layers.map(({ builder, hh }) => pieceFinder(builder.pieces, hh * 0.1))
    const hidden = (x, y, z) =>
      layers.some((layer, i) => layer.spec.z > z && finders[i]((x / halfH(z)) * layer.hh, (y / halfH(z)) * layer.hh) >= 0)
    let best = -Infinity
    clouds.forEach((cloud) => {
      const hh = halfH(cloud.z)
      if (Math.abs(cloud.x / hh / aspect) > 0.85 || cloud.y / hh > 0.95) return
      for (let seed = 1; seed <= 40; seed++) {
        const fx = mulberry32(seed)
        const z = cloud.z + 0.2
        const bh = halfH(z)
        const start = [cloud.x + range(fx, -0.15, 0.15) * bh, cloud.y - bh * 0.05]
        const end = [start[0] + range(fx, -0.35, 0.35) * bh, -bh * range(fx, 0.4, 0.7)]
        const strokes = boltStrokes(fx, start, end)
        const main = strokes[0].path
        const shown = main.filter(([x, y]) => Math.abs(x / bh) < aspect * 0.92 && y / bh < 0.95 && !hidden(x, y, z)).length
        const score = shown / main.length - 0.15 * Math.abs(start[0] / bh / aspect)
        if (score > best) {
          best = score
          bolt = { cloud, z, hh: bh, strokes, x: start[0] / bh, dist: CAMERA_Z - z }
        }
      }
    })
  }

  /* Sky ------------------------------------------------------------------- */

  const top = lin(SKY_COLORS.top)
  const mid = lin(SKY_COLORS.mid)
  const horizon = lin(SKY_COLORS.horizon)
  const haze = lin(SKY_COLORS.haze)
  const skyAt = (y) => {
    // The sky plane runs from y = -1.05 to 1.35 (v from 0 to 1).
    const v = (y + 1.05) / 2.4
    let col = mix(horizon, mid, smoothstep(0.3, 0.55, v))
    col = mix(col, top, smoothstep(0.55, 0.85, v))
    // Light pollution: a warm red haze just above the city.
    return add(col, scale(haze, smoothstep(0.48, 0.3, v) * 0.55))
  }
  const skySamples = Array.from({ length: 33 }, (_, i) => {
    const t = i / 32
    return { offset: t, color: hex(skyAt(1 - t * 2)) }
  })
  defs.push(`<linearGradient id="sky-gradient" x1="0" y1="0" x2="0" y2="1">${gradientStops(skySamples)}</linearGradient>`)
  let sky = `<g id="sky"><rect width="${width}" height="${height}" fill="url(#sky-gradient)"/>`
  if (bolt) {
    // The flash lights up the sky around the bolt: a red glow across, fading
    // out toward the horizon.
    const across = Array.from({ length: 25 }, (_, i) => {
      const d = -3 + (i / 24) * 6
      return { offset: i / 24, color: RED, opacity: glowAlpha(0.22 * FLASH * Math.exp(-d * d * 2.5)) }
    })
    defs.push(
      `<linearGradient id="sky-flash" gradientUnits="userSpaceOnUse" x1="${n(sx(bolt.x - 3))}" y1="0" x2="${n(sx(bolt.x + 3))}" y2="0">${gradientStops(across)}</linearGradient>`,
    )
    const fade = Array.from({ length: 9 }, (_, i) => {
      const y = 1 - (i / 8) * 2
      const g = Math.round(smoothstep(0.25, 0.75, (y + 1.05) / 2.4) * 255)
      return { offset: i / 8, color: `rgb(${g},${g},${g})` }
    })
    defs.push(`<linearGradient id="sky-flash-fade" x1="0" y1="0" x2="0" y2="1">${gradientStops(fade)}</linearGradient>`)
    defs.push(`<mask id="sky-flash-mask"><rect width="${width}" height="${height}" fill="url(#sky-flash-fade)"/></mask>`)
    sky += `<rect width="${width}" height="${height}" fill="url(#sky-flash)" mask="url(#sky-flash-mask)"/>`
  }
  sky += `</g>`

  /* Stars ----------------------------------------------------------------- */

  {
    // A soft disc: smoothstep(0.5, 0, distance) across the point.
    const disc = [0, 0.25, 0.5, 0.75, 1].map((t) => ({ offset: t, color: hex([0.8, 0.86, 1.0]), opacity: 1 - smoothstep(0, 1, t) }))
    defs.push(`<radialGradient id="star">${gradientStops(disc)}</radialGradient>`)
    const hh = halfH(STAR_Z)
    const dots = []
    for (let i = 0; i < stars.seeds.length; i++) {
      const x = stars.positions[i * 3] / hh
      const y = stars.positions[i * 3 + 1] / hh
      const seed = stars.seeds[i]
      const r = ((1 + seed * 1.6) / 2) * px
      if (!onScreen(x - 0.01, x + 0.01, y - 0.01, y + 0.01)) continue
      const alpha = (0.25 + 0.55 * seed) * (0.7 + 0.3 * Math.sin(seed * 40))
      dots.push(`<circle cx="${n(sx(x))}" cy="${n(sy(y))}" r="${n(r, 2)}" opacity="${n(glowAlpha(alpha), 3)}"/>`)
    }
    items.push([STAR_Z, `<g id="stars" fill="url(#star)">${dots.join("")}</g>`])
  }

  /* Moon ------------------------------------------------------------------ */

  {
    const R = MOON.radius
    const cx = -aspect + R * 1.5
    const cy = MOON.y
    const pulse = 0.92
    const behind = skyAt(cy)
    // The disc, darker toward its rim, added to the sky behind it.
    const light = [0.26, 0.27, 0.3]
    const dark = [0.14, 0.15, 0.18]
    const limb = (d) => 0.6 + 0.4 * Math.sqrt(Math.max(0, 1 - d * d))
    const discStops = Array.from({ length: 11 }, (_, i) => {
      const d = i / 10
      return { offset: d, color: hex(add(behind, scale(light, limb(d) * pulse))) }
    })
    defs.push(`<radialGradient id="moon-disc">${gradientStops(discStops)}</radialGradient>`)
    // Halo: a tight glow plus a wide, faint one, fading out by 4.5 radii.
    const haloStops = Array.from({ length: 31 }, (_, i) => {
      const d = 1 + (i / 30) * 3.5
      const h = (Math.exp(-(d - 1) * 4) * 0.12 + Math.exp(-(d - 1) * 1.2) * 0.025) * smoothstep(4.5, 2.8, d) * pulse
      return { offset: d / 4.5, color: hex([0.7, 0.78, 1.0]), opacity: glowAlpha(h) }
    })
    defs.push(`<radialGradient id="moon-halo">${gradientStops([{ offset: 0, color: haloStops[0].color, opacity: haloStops[0].opacity }, ...haloStops])}</radialGradient>`)
    // Dark "seas" from fractal noise, like the shader's fbm.
    const rPx = R * S
    defs.push(
      `<filter id="moon-maria" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">` +
        `<feTurbulence type="fractalNoise" baseFrequency="${n(0.8 / rPx, 4)}" numOctaves="5" seed="${SCENE_SEED}" result="noise"/>` +
        `<feColorMatrix in="noise" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 0 0 0 -1.75" result="seas"/>` +
        `<feFlood flood-color="${hex(add(behind, scale(dark, 0.85 * pulse)))}"/>` +
        `<feComposite in2="seas" operator="in"/>` +
        `<feComposite in2="SourceAlpha" operator="in"/>` +
        `</filter>`,
    )
    const X = n(sx(cx))
    const Y = n(sy(cy))
    items.push([
      -30,
      `<g id="moon"><circle cx="${X}" cy="${Y}" r="${n(rPx * 4.5)}" fill="url(#moon-halo)"/>` +
        `<circle cx="${X}" cy="${Y}" r="${n(rPx)}" fill="url(#moon-disc)"/>` +
        `<circle cx="${X}" cy="${Y}" r="${n(rPx)}" fill="#000" filter="url(#moon-maria)" opacity="0.9"/></g>`,
    ])
  }

  /* Clouds ---------------------------------------------------------------- */

  {
    // Each puff is drawn once in defs, per color, then placed with <use>.
    const puffIds = new Map()
    const puffFor = (index, color) => {
      const key = `${index}-${color}`
      if (!puffIds.has(key)) {
        const id = `puff-${puffIds.size}`
        defs.push(
          `<radialGradient id="${id}-blob"><stop offset="0" stop-color="${color}" stop-opacity="0.22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
        )
        const circles = puffs[index].map((b) => `<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r)}"/>`).join("")
        defs.push(`<g id="${id}" fill="url(#${id}-blob)">${circles}</g>`)
        puffIds.set(key, id)
      }
      return puffIds.get(key)
    }

    const darkBase = lin(CLOUD_DARK)
    const lightBase = lin(CLOUD_LIGHT)
    const flashColor = lin(CLOUD_FLASH)

    clouds.forEach((cloud, i) => {
      const hh = halfH(cloud.z)
      // How much the lightning lights this cloud up from inside: the one that
      // threw the bolt glows hard, its neighbors a little.
      let lit = 0
      if (bolt) {
        const dx = cloud.x / (CAMERA_Z - cloud.z) - (bolt.x * bolt.hh) / bolt.dist
        lit = Math.min(1, (cloud === bolt.cloud ? 0.6 * 0.9 : 0) + Math.exp(-dx * dx * 12) * 0.35) * FLASH
      }
      const darkColor = hex(scale(mix(darkBase, flashColor, lit * 0.7), 1 + lit * 0.5))
      const lightColor = hex(scale(mix(lightBase, flashColor, lit * 0.55), 1 + lit * 0.7))

      // Dark puffs first, then the light tops in front of them.
      const sprites = [...cloud.sprites.filter((s) => !s.isTop), ...cloud.sprites.filter((s) => s.isTop)]
      const uses = []
      for (const s of sprites) {
        const w = ((s.size * 1.4) / hh) * S
        const h = (s.size / hh) * S
        const cx = sx((cloud.x + s.x) / hh)
        const cy = sy((cloud.y + s.y) / hh)
        if (cx + w / 2 < 0 || cx - w / 2 > width || cy + h / 2 < 0 || cy - h / 2 > height) continue
        const id = s.isTop ? puffFor(cloud.lightPuff, lightColor) : puffFor(cloud.darkPuff, darkColor)
        const t = `translate(${n(cx - w / 2)} ${n(cy - h / 2)}) scale(${n(w / PUFF_SIZE, 4)} ${n(h / PUFF_SIZE, 4)})`
        uses.push(`<use href="#${id}" transform="${t}" opacity="${s.isTop ? 0.8 : 0.95}"/>`)
      }
      if (uses.length) items.push([cloud.z, `<g id="cloud-${i + 1}">${uses.join("")}</g>`])
    })
  }

  /* Lightning bolt -------------------------------------------------------- */

  if (bolt) {
    const { z, hh, strokes } = bolt
    const k = hh / 10
    // A flat ribbon along the path, tapering toward the end, as a polygon.
    const ribbon = (path, w) => {
      const left = []
      const right = []
      path.forEach((p, i) => {
        const prev = path[Math.max(0, i - 1)]
        const next = path[Math.min(path.length - 1, i + 1)]
        const dx = next[0] - prev[0]
        const dy = next[1] - prev[1]
        const len = Math.hypot(dx, dy) || 1
        const half = (w / 2) * (1 - (i / (path.length - 1)) * 0.65)
        const nx = (-dy / len) * half
        const ny = (dx / len) * half
        left.push([p[0] + nx, p[1] + ny])
        right.push([p[0] - nx, p[1] - ny])
      })
      const pts = [...left, ...right.reverse()]
      return "M" + pts.map(([x, y]) => `${n(sx(x / hh))} ${n(sy(y / hh))}`).join("L") + "Z"
    }
    const glowBlur = 0.12 * 7 * k * (S / hh) * 0.25
    defs.push(`<filter id="bolt-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n(glowBlur, 2)}"/></filter>`)
    defs.push(`<filter id="bolt-bloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n(glowBlur * 4, 2)}"/></filter>`)
    const glows = strokes.map((s) => `<path d="${ribbon(s.path, s.width * 7 * k)}" opacity="${n(s.strength * 0.75, 2)}"/>`).join("")
    const cores = strokes.map((s) => `<path d="${ribbon(s.path, s.width * k)}" opacity="${n(s.strength, 2)}"/>`).join("")
    items.push([
      z,
      `<g id="lightning">` +
        `<g fill="${RED}" filter="url(#bolt-bloom)" opacity="0.6">${glows}</g>` +
        `<g fill="${RED}" filter="url(#bolt-glow)">${glows}</g>` +
        `<g fill="#fff0f3">${cores}</g></g>`,
    ])
  }

  /* Skyline --------------------------------------------------------------- */

  const base = lin(BUILDING_NAVY)
  const topColor = lin(BUILDING_NAVY_TOP)
  // The facades lighten from the ground (y = -1.15) to y = 0.45.
  const facade = Array.from({ length: 5 }, (_, i) => ({ offset: i / 4, color: hex(mix(base, topColor, i / 4)) }))
  defs.push(
    `<linearGradient id="building" gradientUnits="userSpaceOnUse" x1="0" y1="${n(sy(GROUND))}" x2="0" y2="${n(sy(0.45))}">${gradientStops(facade)}</linearGradient>`,
  )

  const layerNames = ["skyline-far", "skyline-middle", "skyline-near"]
  layers.forEach(({ spec, hh, builder, lightSeeds }, li) => {
    const pieces = builder.pieces
    const toPath = (points) => "M" + points.map(([x, y]) => `${n(sx(x / hh))} ${n(sy(y / hh))}`).join("L") + "Z"
    const visible = (b) => onScreen(b.x0 / hh, b.x1 / hh, b.y0 / hh, b.y1 / hh)

    const cellW = F(hh * WINDOW_CELL[0])
    const cellH = F(hh * WINDOW_CELL[1])
    const topAt = pieceFinder(pieces, cellW * 8)

    const body = []
    const metal = []
    for (const piece of pieces) {
      if (!visible(piece.bounds)) continue
      ;(piece.kind === KIND_METAL ? metal : body).push(toPath(piece.points))
    }

    // Windows: each cell of the grid shows the window of the building in
    // front there. One that straddles two buildings is left out.
    const windows = new Map()
    pieces.forEach((piece, index) => {
      if (piece.kind !== KIND_WINDOWS) return
      const b = piece.bounds
      const x0 = Math.max(b.x0, -aspect * hh)
      const x1 = Math.min(b.x1, aspect * hh)
      const y0 = Math.max(b.y0, -hh)
      const y1 = Math.min(b.y1, hh)
      if (x0 > x1 || y0 > y1) return
      for (let cx = Math.floor(x0 / cellW); cx <= Math.floor(x1 / cellW); cx++) {
        for (let cy = Math.floor(y0 / cellH); cy <= Math.floor(y1 / cellH); cy++) {
          const wx0 = (cx + 0.22) * cellW
          const wx1 = (cx + 0.78) * cellW
          const wy0 = (cy + 0.3) * cellH
          const wy1 = (cy + 0.78) * cellH
          if (topAt((wx0 + wx1) / 2, (wy0 + wy1) / 2) !== index) continue
          if (topAt(wx0, wy0) !== index || topAt(wx1, wy0) !== index || topAt(wx0, wy1) !== index || topAt(wx1, wy1) !== index) continue
          const light = windowLight(cx, cy, piece.seed, spec)
          if (!light) continue
          // Brightness in 16 steps, so windows share a handful of paths.
          const level = Math.round((light.bright / spec.windowBright) * 16)
          const color = hex(scale(light.cool ? COOL : WARM, (level / 16) * spec.windowBright))
          const X = sx(wx0 / hh)
          const Y = sy(wy1 / hh)
          const w = ((wx1 - wx0) / hh) * S
          const h = ((wy1 - wy0) / hh) * S
          if (!windows.has(color)) windows.set(color, [])
          windows.get(color).push(`M${n(X)} ${n(Y)}h${n(w)}v${n(h)}h${n(-w)}z`)
        }
      }
    })

    const id = layerNames[li]
    let svg = `<g id="${id}">`
    defs.push(`<path id="${id}-shape" d="${body.join("")}${metal.join("")}"/>`)
    svg += `<use href="#${id}-shape" fill="url(#building)"/>`
    if (metal.length) svg += `<path fill="${BUILDING_NAVY_TOP}" d="${metal.join("")}"/>`
    svg += `<g id="${id}-windows">`
    for (const [color, rects] of windows) svg += `<path fill="${color}" d="${rects.join("")}"/>`
    svg += `</g>`

    if (bolt) {
      // Red light from the lightning on this layer, strongest near the bolt
      // and on the rooftops.
      const across = Array.from({ length: 25 }, (_, i) => {
        const d = -3 + (i / 24) * 6
        return { offset: i / 24, color: RED, opacity: glowAlpha(0.22 * FLASH * Math.exp(-d * d * 1.2)) }
      })
      defs.push(
        `<linearGradient id="${id}-flash" gradientUnits="userSpaceOnUse" x1="${n(sx(bolt.x - 3))}" y1="0" x2="${n(sx(bolt.x + 3))}" y2="0">${gradientStops(across)}</linearGradient>`,
      )
      const fade = Array.from({ length: 9 }, (_, i) => {
        const y = 1 - (i / 8) * 2
        const g = Math.round(smoothstep(-1.1, 0.4, y) * 255)
        return { offset: i / 8, color: `rgb(${g},${g},${g})` }
      })
      defs.push(`<linearGradient id="${id}-flash-fade" x1="0" y1="0" x2="0" y2="1">${gradientStops(fade)}</linearGradient>`)
      defs.push(`<mask id="${id}-flash-mask"><rect width="${width}" height="${height}" fill="url(#${id}-flash-fade)"/></mask>`)
      defs.push(`<clipPath id="${id}-clip"><use href="#${id}-shape"/></clipPath>`)
      svg += `<g clip-path="url(#${id}-clip)"><rect width="${width}" height="${height}" fill="url(#${id}-flash)" mask="url(#${id}-flash-mask)"/></g>`
    }

    // Aircraft warning lights on the tallest roofs, as the site shows them
    // the moment it starts: some on, the rest dim.
    const lights = []
    for (let i = 0; i < lightSeeds.length; i++) {
      const x = builder.lights[i * 4] / hh
      const y = builder.lights[i * 4 + 1] / hh
      if (!onScreen(x - 0.05, x + 0.05, y - 0.05, y + 0.05)) continue
      const on = fract(lightSeeds[i]) >= 0.55
      const r = (spec.lightSize * 2.5 * px) / 2
      lights.push(
        `<g opacity="${on ? 1 : 0.15}"><circle cx="${n(sx(x))}" cy="${n(sy(y))}" r="${n(r * 3, 2)}" fill="url(#beacon-glow)"/>` +
          `<circle cx="${n(sx(x))}" cy="${n(sy(y))}" r="${n(r, 2)}" fill="url(#beacon)"/></g>`,
      )
    }
    if (lights.length) svg += `<g id="${id}-beacons">${lights.join("")}</g>`
    svg += `</g>`
    items.push([spec.z, svg])
  })
  defs.push(
    `<radialGradient id="beacon"><stop offset="0" stop-color="#ffd0d4"/><stop offset="0.2" stop-color="#ff3346"/><stop offset="1" stop-color="#ff1f3d" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="beacon-glow"><stop offset="0" stop-color="#ff1f3d" stop-opacity="0.45"/><stop offset="1" stop-color="#ff1f3d" stop-opacity="0"/></radialGradient>`,
  )

  // Back to front, as the depth buffer sorts them on the site.
  items.sort((a, b) => a[0] - b[0])

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n` +
    `<title>STJ Hacks storm skyline</title>\n` +
    `<defs>${defs.join("\n")}</defs>\n` +
    sky +
    "\n" +
    items.map((item) => item[1]).join("\n") +
    "\n</svg>\n"
  )
}

/* -------------------------------------------------------------------------- */
/* Command line                                                               */
/* -------------------------------------------------------------------------- */

const args = process.argv.slice(2)
let outDir = "exports/skyline"
const sizes = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--out") outDir = args[++i]
  else if (/^\d+x\d+$/.test(args[i])) {
    const [width, height] = args[i].split("x").map(Number)
    sizes.push({ name: `skyline-${width}x${height}`, width, height })
  } else {
    console.error(`Unknown argument: ${args[i]}\nUsage: node scripts/export-skyline-svg.mjs [WIDTHxHEIGHT ...] [--out DIR]`)
    process.exit(1)
  }
}

mkdirSync(outDir, { recursive: true })
for (const { name, width, height } of sizes.length ? sizes : PRESETS) {
  for (const storm of [false, true]) {
    const file = join(outDir, `${name}${storm ? "-storm" : ""}.svg`)
    const svg = render({ width, height, storm })
    writeFileSync(file, svg)
    console.log(`${resolve(file)}  ${(svg.length / 1024).toFixed(0)} KB`)
  }
}
