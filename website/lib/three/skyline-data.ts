// The layout of the hero scene: the skyline, stars, clouds and lightning
// paths, as plain numbers. It's kept apart from three.js so other code can
// draw the same scene: storm-scene.ts renders it live, and
// scripts/export-skyline-svg.mjs writes it out as an SVG. Everything comes
// from a seeded random generator, so both draw exactly the same city.
//
// Positions are in world units. The camera sits at z = CAMERA_Z looking down
// -z, so dividing a position by halfH(z) gives its place on screen in
// "half-heights": -1 is the bottom of the view and 1 the top.

export const CAMERA_Z = 10
export const FOV = 45
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180)
/** Half the visible height of the view at depth z. */
export const halfH = (z: number) => TAN * (CAMERA_Z - z)
/** Widest aspect ratio the skyline has to cover, plus parallax margin. */
export const MAX_ASPECT = 3.4

export const SKY_Z = -40
export const STAR_Z = -38
export const MOON_Z = -30

export const RED = "#ff1f3d"
export const SKY_COLORS = { top: "#060c22", mid: "#0c1a40", horizon: "#1d2c5e", haze: "#3b1838" }
export const CLOUD_DARK = "#141c3d"
export const CLOUD_LIGHT = "#2b3766"
export const CLOUD_FLASH = "#c4203d"

/** The moon's radius and height, in half-heights of the view. */
export const MOON = { radius: 0.13, y: 0.3 }

// Seeded so the skyline is the same on every visit.
export function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** The seed for the scene. St. John's was founded in 1870. */
export const SCENE_SEED = 1870

export const range = (rand: () => number, min: number, max: number) => min + rand() * (max - min)

export type V2 = [number, number]

/* -------------------------------------------------------------------------- */
/* Stars                                                                      */
/* -------------------------------------------------------------------------- */

export function starField(rand: () => number) {
  const count = 320
  const hh = halfH(STAR_Z)
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = range(rand, -hh * MAX_ASPECT, hh * MAX_ASPECT)
    // Fewer stars near the horizon, where the city glow washes them out.
    positions[i * 3 + 1] = hh * (1.2 - Math.pow(rand(), 0.7) * 1.15)
    positions[i * 3 + 2] = STAR_Z
    seeds[i] = rand()
  }
  return { positions, seeds }
}

/* -------------------------------------------------------------------------- */
/* Skyline                                                                    */
/* -------------------------------------------------------------------------- */

// Piece kinds, read by the building shader.
export const KIND_WINDOWS = 0 // facade with lit windows
export const KIND_PLAIN = 1 // spires, masts, rooftop boxes
export const KIND_METAL = 2 // Chrysler's steel crown, catches the lightning

export type LayerSpec = {
  z: number
  base: string
  top: string
  windows: number // share of windows that are lit
  windowBright: number
  widths: [number, number] // building widths, in half-heights
  heights: [number, number] // building heights above ground, in half-heights
  lightSize: number
}

export const BUILDING_NAVY = "#0d1838"
// A touch lighter toward the rooftops.
export const BUILDING_NAVY_TOP = "#15224d"

export const LAYERS: LayerSpec[] = [
  // Every layer is the same navy; the windows alone set the layers apart.
  { z: -15, base: BUILDING_NAVY, top: BUILDING_NAVY_TOP, windows: 0.3, windowBright: 0.3, widths: [0.05, 0.14], heights: [0.5, 0.9], lightSize: 2 },
  { z: -7, base: BUILDING_NAVY, top: BUILDING_NAVY_TOP, windows: 0.36, windowBright: 0.6, widths: [0.07, 0.19], heights: [0.42, 0.82], lightSize: 3 },
  { z: -1.5, base: BUILDING_NAVY, top: BUILDING_NAVY_TOP, windows: 0.38, windowBright: 0.75, widths: [0.11, 0.28], heights: [0.22, 0.48], lightSize: 4 },
]

/** Ground line, a little below the bottom of the screen, in half-heights. */
export const GROUND = -1.15

/** Stretches every building (landmarks included) to make the whole skyline taller. */
export const CITY_SCALE = 1.4

/** Size of a window cell, in half-heights (the shader's uCell divided by hh). */
export const WINDOW_CELL: V2 = [0.011, 0.016]

/** One building piece as an outline, for drawing it as a vector shape. */
export type SkylinePiece = { points: V2[]; seed: number; kind: number }

export class SkylineBuilder {
  // Triangles, for the GPU.
  positions: number[] = []
  seeds: number[] = []
  kinds: number[] = []
  // The same pieces as outlines, in drawing order: later ones are in front.
  pieces: SkylinePiece[] = []
  lights: number[] = []
  z = 0

  private push(triangles: V2[], outline: V2[], seed: number, kind: number) {
    for (const [x, y] of triangles) {
      this.positions.push(x, y, this.z)
      this.seeds.push(seed)
      this.kinds.push(kind)
    }
    this.pieces.push({ points: outline, seed, kind })
  }

  /** Axis-aligned block from y0 to y1. */
  rect(x0: number, x1: number, y0: number, y1: number, seed: number, kind = KIND_WINDOWS) {
    this.quad([x0, y0], [x1, y0], [x1, y1], [x0, y1], seed, kind)
  }

  /** Four corners, counter-clockwise from bottom-left. */
  quad(a: V2, b: V2, c: V2, d: V2, seed: number, kind: number) {
    this.push([a, b, c, a, c, d], [a, b, c, d], seed, kind)
  }

  tri(a: V2, b: V2, c: V2, seed: number, kind: number) {
    this.push([a, b, c], [a, b, c], seed, kind)
  }

  light(x: number, y: number, size: number) {
    this.lights.push(x, y, this.z + 0.01, size)
  }
}

/** Empire State Building, centered at cx. u is one hundredth of a half-height. */
function empireState(b: SkylineBuilder, cx: number, g: number, u: number, seed: number) {
  const r = (x0: number, x1: number, y0: number, y1: number, kind = KIND_WINDOWS) =>
    b.rect(cx + x0 * u, cx + x1 * u, g + y0 * u, g + y1 * u, seed, kind)
  r(-10, 10, 0, 62)
  r(-7.5, 7.5, 0, 92)
  r(-5, 5, 92, 101)
  r(-3.6, 3.6, 101, 106, KIND_PLAIN)
  r(-2.6, 2.6, 106, 112, KIND_PLAIN)
  r(-1.7, 1.7, 112, 117, KIND_PLAIN)
  r(-0.7, 0.7, 117, 128, KIND_PLAIN)
  b.tri([cx - 0.35 * u, g + 128 * u], [cx + 0.35 * u, g + 128 * u], [cx, g + 137 * u], seed, KIND_PLAIN)
  b.light(cx, g + 137 * u, 1)
}

/** Chrysler Building: tiers, a stepped steel crown and a needle. */
function chrysler(b: SkylineBuilder, cx: number, g: number, u: number, seed: number) {
  const r = (x0: number, x1: number, y0: number, y1: number, kind = KIND_WINDOWS) =>
    b.rect(cx + x0 * u, cx + x1 * u, g + y0 * u, g + y1 * u, seed, kind)
  r(-9, 9, 0, 55)
  r(-6.5, 6.5, 0, 88)
  r(-4.8, 4.8, 88, 95)
  // Crown: narrowing steel tiers.
  const tiers = [
    [4.4, 3.4, 95, 99.5],
    [3.4, 2.5, 99.5, 104],
    [2.5, 1.7, 104, 108],
    [1.7, 1.0, 108, 112],
  ]
  for (const [w0, w1, y0, y1] of tiers) {
    b.quad(
      [cx - w0 * u, g + y0 * u],
      [cx + w0 * u, g + y0 * u],
      [cx + w1 * u, g + y1 * u],
      [cx - w1 * u, g + y1 * u],
      seed,
      KIND_METAL,
    )
  }
  b.tri([cx - 1 * u, g + 112 * u], [cx + 1 * u, g + 112 * u], [cx, g + 126 * u], seed, KIND_METAL)
  b.light(cx, g + 126 * u, 1)
}

/** One World Trade Center: a tapering tower and a long spire. */
function oneWtc(b: SkylineBuilder, cx: number, g: number, u: number, seed: number) {
  b.rect(cx - 7 * u, cx + 7 * u, g, g + 22 * u, seed)
  b.quad(
    [cx - 7 * u, g + 22 * u],
    [cx + 7 * u, g + 22 * u],
    [cx + 4.4 * u, g + 104 * u],
    [cx - 4.4 * u, g + 104 * u],
    seed,
    KIND_WINDOWS,
  )
  b.rect(cx - 3.2 * u, cx + 3.2 * u, g + 104 * u, g + 107 * u, seed, KIND_PLAIN)
  b.tri([cx - 0.45 * u, g + 107 * u], [cx + 0.45 * u, g + 107 * u], [cx, g + 130 * u], seed, KIND_PLAIN)
  b.light(cx, g + 130 * u, 1)
}

/** An ordinary tower with a random roof. Heights and widths in world units. */
function genericBuilding(
  b: SkylineBuilder,
  rand: () => number,
  x0: number,
  w: number,
  g: number,
  top: number,
  seed: number,
  isTall: boolean,
) {
  const x1 = x0 + w
  const roll = rand()
  if (roll < 0.35) {
    // Plain block, sometimes with a water tower.
    b.rect(x0, x1, g, top, seed)
    if (rand() < 0.5 && w > 0) {
      const tx = x0 + w * range(rand, 0.2, 0.6)
      const tw = w * 0.18
      b.rect(tx, tx + tw, top, top + tw * 0.9, seed, KIND_PLAIN)
      b.tri([tx - tw * 0.1, top + tw * 0.9], [tx + tw * 1.1, top + tw * 0.9], [tx + tw / 2, top + tw * 1.5], seed, KIND_PLAIN)
    }
  } else if (roll < 0.7) {
    // Wedding-cake setbacks.
    const tiers = 2 + Math.floor(rand() * 2)
    let y = g
    let inset = 0
    const step = (top - g) / (tiers + 1.5)
    for (let t = 0; t < tiers; t++) {
      const yTop = t === tiers - 1 ? top : y + step * (t === 0 ? 2 : 1)
      b.rect(x0 + inset, x1 - inset, g, yTop, seed)
      y = yTop
      inset += w * range(rand, 0.1, 0.16)
    }
  } else if (roll < 0.85) {
    // Pyramid roof.
    b.rect(x0, x1, g, top, seed)
    b.tri([x0 + w * 0.08, top], [x1 - w * 0.08, top], [x0 + w / 2, top + w * 0.45], seed, KIND_PLAIN)
  } else {
    // Slanted roof, like Citigroup Center.
    const rise = w * 0.5
    b.rect(x0, x1, g, top, seed)
    b.tri([x0, top], [x1, top], [x0, top + rise], seed, KIND_PLAIN)
  }
  if (isTall) {
    // Antenna with an aircraft warning light.
    const ax = x0 + w / 2
    const ah = w * range(rand, 0.6, 1.2)
    b.rect(ax - w * 0.02, ax + w * 0.02, top, top + ah, seed, KIND_PLAIN)
    b.light(ax, top + ah, 1)
  }
}

export type SkylineLayer = {
  spec: LayerSpec
  hh: number
  builder: SkylineBuilder
  /** One per aircraft warning light: when it blinks. */
  lightSeeds: Float32Array
}

/** Lays out the three layers of buildings, back to front. */
export function skylineLayers(rand: () => number): SkylineLayer[] {
  return LAYERS.map((spec, layerIndex) => {
    const hh = halfH(spec.z)
    const g = GROUND * hh
    const u = (hh / 100) * CITY_SCALE
    const b = new SkylineBuilder()
    const limit = hh * MAX_ASPECT
    let seed = layerIndex * 1000

    // Landmarks, kept near the center so they show on phones too.
    type Landmark = { x0: number; x1: number }
    const landmarks: Landmark[] = []
    if (layerIndex === 0) {
      oneWtc(b, -0.95 * hh, g, u, ++seed)
      landmarks.push({ x0: -0.95 * hh - 8 * u, x1: -0.95 * hh + 8 * u })
    }
    if (layerIndex === 1) {
      empireState(b, -0.22 * hh, g, u, ++seed)
      chrysler(b, 0.34 * hh, g, u, ++seed)
      landmarks.push({ x0: -0.22 * hh - 11 * u, x1: -0.22 * hh + 11 * u })
      landmarks.push({ x0: 0.34 * hh - 10 * u, x1: 0.34 * hh + 10 * u })
    }

    let x = -limit
    let index = 0
    while (x < limit) {
      const w = range(rand, spec.widths[0], spec.widths[1]) * hh
      const center = x + w / 2
      // Taller in Midtown, lower toward the edges.
      const envelope = 0.75 + 0.35 * Math.exp(-Math.pow(center / (hh * 1.4), 2))
      let height = range(rand, spec.heights[0], spec.heights[1]) * envelope * CITY_SCALE
      // Keep the landmarks clear of anything taller.
      for (const lm of landmarks) {
        if (x + w > lm.x0 && x < lm.x1) height = Math.min(height, 0.68 * CITY_SCALE)
      }
      const isTall = height > spec.heights[1] * 0.92 * CITY_SCALE
      b.z = index * 0.002
      genericBuilding(b, rand, x, w, g, g + height * hh, ++seed, isTall)
      x += w + (rand() < 0.25 ? range(rand, 0, 0.03) * hh : 0)
      index++
    }

    const lightSeeds = new Float32Array(b.lights.length / 4)
    for (let i = 0; i < lightSeeds.length; i++) lightSeeds[i] = rand()

    return { spec, hh, builder: b, lightSeeds }
  })
}

/* -------------------------------------------------------------------------- */
/* Clouds                                                                     */
/* -------------------------------------------------------------------------- */

/** Side of the square a puff is drawn on. */
export const PUFF_SIZE = 256

/** The soft circles that make up one puff, on a PUFF_SIZE square. */
export function puffBlobs(rand: () => number) {
  const size = PUFF_SIZE
  const blobs: { x: number; y: number; r: number }[] = []
  for (let i = 0; i < 46; i++) {
    const angle = rand() * Math.PI * 2
    const dist = Math.pow(rand(), 0.8) * size * 0.26
    const x = size / 2 + Math.cos(angle) * dist
    const y = size / 2 + Math.sin(angle) * dist * 0.75
    const r = range(rand, size * 0.1, size * 0.24)
    blobs.push({ x, y, r })
  }
  return blobs
}

export type CloudSprite = {
  /** Offset from the cloud's center, in world units. */
  x: number
  y: number
  /** Height of the puff; it's 1.4 times as wide. */
  size: number
  /** Lighter puffs on top catch the light and sit in front. */
  isTop: boolean
}

export type CloudSpec = {
  x: number
  y: number
  z: number
  speed: number
  limit: number
  /** Which puff (index into puffs) the dark and light sprites use. */
  darkPuff: number
  lightPuff: number
  sprites: CloudSprite[]
}

export function cloudLayout(rand: () => number) {
  const puffs = [puffBlobs(rand), puffBlobs(rand), puffBlobs(rand)]
  const clouds: CloudSpec[] = []
  const count = 13

  for (let i = 0; i < count; i++) {
    const z = range(rand, -18, -9)
    const hh = halfH(z)
    const limit = hh * MAX_ASPECT * 0.75
    // Spread evenly across the width, then jitter.
    const x = -limit + ((i + rand() * 0.8) / count) * limit * 2
    const y = hh * range(rand, 0.3, 0.82)

    const width = hh * range(rand, 0.45, 0.95)
    const height = width * range(rand, 0.18, 0.28)
    const spriteCount = 10 + Math.floor(rand() * 8)
    const sprites: CloudSprite[] = []
    for (let p = 0; p < spriteCount; p++) {
      const px = range(rand, -0.5, 0.5) * width
      const edge = 1 - Math.abs(px) / (width / 2)
      const py = range(rand, -0.5, 0.5) * height * (0.4 + edge)
      const size = width * range(rand, 0.28, 0.5) * (0.6 + edge * 0.6)
      sprites.push({ x: px, y: py, size, isTop: py > 0 })
    }
    clouds.push({ x, y, z, speed: range(rand, 0.04, 0.12), limit, darkPuff: i % 3, lightPuff: (i + 1) % 3, sprites })
  }
  return { puffs, clouds }
}

/* -------------------------------------------------------------------------- */
/* Lightning                                                                  */
/* -------------------------------------------------------------------------- */

/** A jagged path from a to b, made by repeatedly displacing midpoints. */
export function jaggedPath(a: V2, b: V2, rand: () => number, levels: number, roughness: number): V2[] {
  let points: V2[] = [a, b]
  let offset = Math.hypot(b[0] - a[0], b[1] - a[1]) * roughness
  for (let level = 0; level < levels; level++) {
    const next: V2[] = []
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i]
      const q = points[i + 1]
      const dx = q[0] - p[0]
      const dy = q[1] - p[1]
      const len = Math.hypot(dx, dy) || 1
      const shift = (rand() * 2 - 1) * offset
      next.push(p, [(p[0] + q[0]) / 2 + (-dy / len) * shift, (p[1] + q[1]) / 2 + (dx / len) * shift])
    }
    next.push(points[points.length - 1])
    points = next
    offset *= 0.52
  }
  return points
}

export type BoltStroke = { path: V2[]; width: number; strength: number }

/** A main stroke from start to end, plus a few forks off its upper part. */
export function boltStrokes(rand: () => number, start: V2, end: V2): BoltStroke[] {
  const main = jaggedPath(start, end, rand, 7, 0.16)
  const strokes: BoltStroke[] = [{ path: main, width: 0.12, strength: 1 }]
  const forks = 2 + Math.floor(rand() * 3)
  for (let f = 0; f < forks; f++) {
    const i = Math.floor(range(rand, 0.1, 0.65) * main.length)
    const from = main[i]
    const remaining = Math.hypot(end[0] - from[0], end[1] - from[1])
    const angle = Math.atan2(end[1] - from[1], end[0] - from[0]) + (rand() < 0.5 ? -1 : 1) * range(rand, 0.35, 0.9)
    const length = remaining * range(rand, 0.25, 0.5)
    const to: V2 = [from[0] + Math.cos(angle) * length, from[1] + Math.sin(angle) * length]
    strokes.push({ path: jaggedPath(from, to, rand, 5, 0.2), width: 0.045, strength: 0.6 })
  }
  return strokes
}
