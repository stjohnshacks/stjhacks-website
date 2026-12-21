import * as THREE from "three"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"

import {
  BUILDING_NAVY,
  BUILDING_NAVY_TOP,
  CAMERA_Z,
  CLOUD_DARK as CLOUD_DARK_HEX,
  CLOUD_FLASH as CLOUD_FLASH_HEX,
  CLOUD_LIGHT as CLOUD_LIGHT_HEX,
  FOV,
  GROUND,
  LAYERS,
  MAX_ASPECT,
  MOON,
  PUFF_SIZE,
  MOON_Z,
  RED as RED_HEX,
  SCENE_SEED,
  SKY_COLORS,
  SKY_Z,
  boltStrokes,
  cloudLayout,
  halfH,
  mulberry32,
  range,
  skylineLayers,
  starField,
  type V2,
} from "./skyline-data"

// The hero background: a night-time New York skyline under storm clouds that
// throw red lightning. Everything is generated in code, so there are no
// models or textures to download.
//
// Layout: the camera sits at z = CAMERA_Z looking down -z. Each layer is a flat
// plane at its own depth, sized in "half-heights" of the view at that depth,
// so the composition holds at any aspect ratio and the layers parallax as the
// camera moves. Where everything goes comes from skyline-data.ts; this file
// turns it into meshes, shaders and animation.

const RED = new THREE.Color(RED_HEX)

export type StormScene = {
  /** Fires a bolt toward a point on the screen (client coordinates). */
  strikeAt: (clientX: number, clientY: number) => void
  setPointer: (x: number, y: number) => void
  dispose: () => void
}

export type StormOptions = {
  /** Draw one still frame and skip all animation. */
  reducedMotion: boolean
  /** Called once the first frame has been drawn. */
  onReady?: () => void
}

/* -------------------------------------------------------------------------- */
/* Sky and stars                                                              */
/* -------------------------------------------------------------------------- */

function createSky() {
  const h = halfH(SKY_Z) * 2.4
  const w = h * MAX_ASPECT * 1.3
  const material = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(SKY_COLORS.top) },
      uMid: { value: new THREE.Color(SKY_COLORS.mid) },
      uHorizon: { value: new THREE.Color(SKY_COLORS.horizon) },
      uHaze: { value: new THREE.Color(SKY_COLORS.haze) },
      uFlash: { value: 0 },
      uFlashX: { value: 0.5 },
      uFlashColor: { value: RED.clone() },
      // Converts uv.x distances into half-heights of the view.
      uWidthScale: { value: w / halfH(SKY_Z) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uMid, uHorizon, uHaze, uFlashColor;
      uniform float uFlash, uFlashX, uWidthScale;
      varying vec2 vUv;
      void main() {
        float y = vUv.y;
        vec3 col = mix(uHorizon, uMid, smoothstep(0.3, 0.55, y));
        col = mix(col, uTop, smoothstep(0.55, 0.85, y));
        // Light pollution: a warm red haze just above the city.
        col += uHaze * smoothstep(0.48, 0.3, y) * 0.55;
        // Lightning lights up the sky around the bolt.
        float dx = (vUv.x - uFlashX) * uWidthScale;
        col += uFlashColor * uFlash * exp(-dx * dx * 2.5) * smoothstep(0.25, 0.75, y) * 0.22;
        col += uFlashColor * uFlash * 0.012;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material)
  mesh.position.set(0, halfH(SKY_Z) * 0.15, SKY_Z)
  return { mesh, material, width: w }
}

function createStars(rand: () => number) {
  const { positions, seeds } = starField(rand)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1))
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime, uPixelRatio;
      varying float vAlpha;
      void main() {
        vAlpha = (0.25 + 0.55 * aSeed) * (0.7 + 0.3 * sin(uTime * (0.6 + aSeed * 2.0) + aSeed * 40.0));
        gl_PointSize = (1.0 + aSeed * 1.6) * uPixelRatio;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vAlpha;
        gl_FragColor = vec4(vec3(0.8, 0.86, 1.0), a);
      }
    `,
  })
  return { points: new THREE.Points(geometry, material), material }
}

/* -------------------------------------------------------------------------- */
/* Moon                                                                       */
/* -------------------------------------------------------------------------- */

/** A glowing white moon, behind the clouds so they drift across it. */
function createMoon() {
  const hh = halfH(MOON_Z)
  const radius = hh * MOON.radius
  // The plane is much bigger than the disc to leave room for the halo.
  const size = radius * 9
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uFlash: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uFlash;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; }
        return v;
      }

      void main() {
        // Distance from the center, in moon radii (the plane spans 4.5 radii each way).
        vec2 p = (vUv - 0.5) * 9.0;
        float d = length(p);
        float pulse = 0.92 + 0.08 * sin(uTime * 0.6);

        // Disc: dark maria from noise, darker toward the rim.
        float disc = smoothstep(1.0, 0.97, d);
        float maria = smoothstep(0.42, 0.68, fbm(p * 1.6 + 3.0));
        float limb = sqrt(max(0.0, 1.0 - d * d));
        // Kept dim so it sits in the night sky instead of lighting it up.
        vec3 surface = mix(vec3(0.26, 0.27, 0.3), vec3(0.14, 0.15, 0.18), maria) * (0.6 + 0.4 * limb);

        // Halo: a tight glow plus a wide, faint one.
        float halo = exp(-max(d - 1.0, 0.0) * 4.0) * 0.12 + exp(-max(d - 1.0, 0.0) * 1.2) * 0.025;
        // Fade to nothing before the plane's edge so no rectangle shows.
        halo *= smoothstep(4.5, 2.8, d);
        vec3 glow = vec3(0.7, 0.78, 1.0) * halo * (1.0 - disc) * (pulse + uFlash * 0.4);

        vec3 col = surface * disc * pulse + glow;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material)
  mesh.position.set(0, MOON.y * hh, MOON_Z)
  // Keeps the moon tucked against the left edge at any aspect ratio.
  const placeLeft = (aspect: number) => {
    mesh.position.x = -hh * aspect + radius * 1.5
  }
  return { mesh, material, placeLeft }
}

/* -------------------------------------------------------------------------- */
/* Thunderbird signal                                                         */
/* -------------------------------------------------------------------------- */

// A searchlight on a rooftop throws Johnny Thunderbird's head onto the clouds,
// Bat-Signal style. It stands well back in the scene, between the far and
// middle skyline layers and among the clouds, so nearer buildings hide its
// base and clouds drift across the signal.
const SIGNAL_Z = -12

// A plain silhouette of the mascot's head in profile, facing left, on a 512px
// canvas: hooked upper beak over an open lower beak, three crest spikes and a
// short neck.
const THUNDERBIRD_HEAD =
  "M232 168 C192 140 124 150 100 198 C92 220 98 244 112 254 C124 240 160 238 206 252 " +
  "L138 272 C144 292 196 304 232 312 C236 340 236 362 244 384 Q300 400 360 384 " +
  "C352 356 350 330 356 304 L430 292 L376 260 L452 228 L380 208 L438 150 " +
  "C380 150 300 130 232 168 Z"

/** Radius of the lit disc on its 512px canvas. */
const SIGNAL_DISC_R = 236

/** The solid red disc of light with the head cut out of it, lightly grainy. */
function createSignalTexture(rand: () => number) {
  const size = 512
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")!
  const c = size / 2

  ctx.fillStyle = "#ff1f3d"
  ctx.beginPath()
  ctx.arc(c, c, SIGNAL_DISC_R, 0, Math.PI * 2)
  ctx.fill()

  ctx.globalCompositeOperation = "destination-out"
  ctx.fill(new Path2D(THUNDERBIRD_HEAD))

  // Grain, like light scattering through haze.
  const image = ctx.getImageData(0, 0, size, size)
  for (let i = 3; i < image.data.length; i += 4) {
    image.data[i] *= 0.82 + rand() * 0.18
  }
  ctx.putImageData(image, 0, 0)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** The tower's facade: navy with a scatter of lit windows, plus a stepped top. */
function createTowerTexture(rand: () => number) {
  const w = 64
  const h = 512
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = BUILDING_NAVY
  ctx.fillRect(0, 0, w, h)
  const top = ctx.createLinearGradient(0, 0, 0, h * 0.4)
  top.addColorStop(0, BUILDING_NAVY_TOP)
  top.addColorStop(1, BUILDING_NAVY)
  ctx.fillStyle = top
  ctx.fillRect(0, 0, w, h * 0.4)
  for (let y = 14; y < h - 8; y += 12) {
    for (let x = 6; x < w - 6; x += 10) {
      if (rand() < 0.3) {
        ctx.fillStyle = `rgba(255, 214, 140, ${range(rand, 0.25, 0.7)})`
        ctx.fillRect(x, y, 5, 6)
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** A soft round glow for the searchlight's lens. */
function createGlowTexture() {
  const size = 128
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, "rgba(255, 200, 205, 1)")
  g.addColorStop(0.2, "rgba(255, 50, 75, 0.8)")
  g.addColorStop(1, "rgba(255, 31, 61, 0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// Not used while the signal is switched off (see where the scene is built).
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function createSignal(rand: () => number) {
  const hh = halfH(SIGNAL_Z)
  const diameter = hh * 0.4
  const group = new THREE.Group()
  const texture = createSignalTexture(rand)
  // Kept soft so it reads as part of the distant sky.
  const brightness = 0.58

  // The disc is squashed into an oval along the beam, like the base of a
  // cone seen at an angle, and turned square to the beam. (1 makes it a
  // circle.)
  const squash = 0.8
  // The disc's half-width and half-height in world units.
  const rx = (diameter / 2) * (SIGNAL_DISC_R / 256)
  const ry = rx * squash

  // The beam and the disc are one shape, Bat-Signal style: a cone that widens
  // as it climbs from the lamp and ends in the oval with the head cut out.
  // Drawing them together means there's no seam where they meet. It's built
  // along its own axis (x across, y up the beam) and turned into place, so the
  // shader can work in those coordinates.
  const beamGeometry = new THREE.BufferGeometry()
  beamGeometry.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(18), 3))
  beamGeometry.setIndex([0, 1, 2, 0, 2, 5, 5, 2, 3, 5, 3, 4])
  const beamMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uIntensity: { value: 1 },
      uColor: { value: new THREE.Color("#ff1f3d") },
      uLen: { value: 1 },
      uBottom: { value: 1 },
      // Where the right side line touches the oval (the left one mirrors it).
      uTangent: { value: new THREE.Vector2(1, 1) },
      uRadii: { value: new THREE.Vector2(rx, ry) },
      uMap: { value: texture },
      uDiameter: { value: diameter },
      uSquash: { value: squash },
      uLevel: { value: brightness },
    },
    vertexShader: /* glsl */ `
      varying vec2 vLocal;
      void main() {
        vLocal = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity, uLen, uBottom, uDiameter, uSquash, uLevel;
      uniform vec2 uRadii, uTangent;
      uniform sampler2D uMap;
      varying vec2 vLocal;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }
      void main() {
        float y = vLocal.y;

        // The cone's straight sides, from the lamp to where each one just
        // touches the oval, so they flow into its curve like a drawn cone.
        float w = mix(uBottom, uTangent.x, clamp(y / uTangent.y, 0.0, 1.0));
        float cone = smoothstep(1.0, 0.98, abs(vLocal.x) / w) * step(y, uTangent.y);

        // The oval the light lands on.
        vec2 e = vec2(vLocal.x, y - uLen) / uRadii;
        float d = dot(e, e);
        float oval = smoothstep(1.0, 0.98, d);

        // One outline: the cone and the oval together.
        float shape = max(cone, oval);

        // One brightness for the whole shape: dimmer at the lamp, rising to
        // full at the middle of the oval. No part is lit on its own, so
        // there's no visible circle inside the beam.
        float level = mix(0.34, uLevel, smoothstep(0.0, uLen, y));

        // The head, cut out of the middle of the oval. Only the cutout is
        // read from the texture, so its rim and grain don't show as a ring.
        vec2 uv = vec2(vLocal.x / uDiameter + 0.5, (y - uLen) / (uDiameter * uSquash) + 0.5);
        float lit = smoothstep(0.25, 0.75, texture2D(uMap, uv).a);
        float core = smoothstep(0.9, 0.86, d);
        float cut = mix(1.0, lit, core);

        float grain = 0.86 + 0.14 * hash(floor(gl_FragCoord.xy));
        gl_FragColor = vec4(uColor, shape * level * cut * grain * uIntensity);
      }
    `,
  })
  const beam = new THREE.Mesh(beamGeometry, beamMaterial)
  beam.frustumCulled = false

  // The building the light stands on: a broad shaft stepping in twice toward
  // the roof, art deco style, with the lamp on top.
  const towerTexture = createTowerTexture(rand)
  const roofY = -hh * 0.18
  const towerW = hh * 0.16
  const step1H = hh * 0.05
  const step2H = hh * 0.035
  const ground = GROUND * hh
  const navy = new THREE.MeshBasicMaterial({ color: BUILDING_NAVY })
  const stepMaterial = new THREE.MeshBasicMaterial({ color: BUILDING_NAVY_TOP })
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(towerW, roofY - ground), new THREE.MeshBasicMaterial({ map: towerTexture }))
  const step1 = new THREE.Mesh(new THREE.PlaneGeometry(towerW * 0.7, step1H), stepMaterial)
  const step2 = new THREE.Mesh(new THREE.PlaneGeometry(towerW * 0.42, step2H), stepMaterial)
  // The lamp housing: a short drum on a stand, tipped toward the clouds. Its
  // mouth is as wide as the base of the beam.
  const beamBottom = hh * 0.03
  const stand = new THREE.Mesh(new THREE.PlaneGeometry(hh * 0.01, hh * 0.024), navy)
  const drum = new THREE.Mesh(new THREE.PlaneGeometry(beamBottom * 2.3, hh * 0.032), navy)
  const glowTexture = createGlowTexture()
  const glowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: new THREE.Color(2.4, 1.2, 1.3),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const lens = new THREE.Sprite(glowMaterial)
  lens.scale.set(hh * 0.08, hh * 0.08, 1)

  // Beam behind the tower, so it rises from the lamp rather than across the roof.
  beam.position.z = -0.02
  group.add(beam, shaft, step1, step2, stand, drum, lens)
  group.position.z = SIGNAL_Z

  /** Keeps the disc on the right, and on screen on narrow phones. */
  const place = (aspect: number) => {
    const x = Math.min(aspect * hh * 0.42, hh * 0.75)
    const y = hh * 0.5

    // The building sits down and a little to the right, so the beam points
    // mostly upward with a lean from right to left. It's held inside the
    // right edge of the screen, which straightens the beam a little on phones.
    const tx = Math.min(x + hh * 0.18, aspect * hh * 0.9)
    shaft.position.set(tx, (ground + roofY) / 2, 0)
    step1.position.set(tx, roofY + step1H / 2, 0)
    step2.position.set(tx, roofY + step1H + step2H / 2, 0)
    const deck = roofY + step1H + step2H
    stand.position.set(tx, deck + hh * 0.012, 0.001)
    const lamp: V2 = [tx, deck + hh * 0.03]
    const angle = Math.atan2(y - lamp[1], x - lamp[0])
    const turn = angle - Math.PI / 2
    drum.position.set(lamp[0], lamp[1], 0.002)
    drum.rotation.z = turn
    lens.position.set(lamp[0] + Math.cos(angle) * hh * 0.016, lamp[1] + Math.sin(angle) * hh * 0.016, 0.003)

    // The beam runs from the lamp to the oval's center. Each side line goes
    // from the edge of the lamp to the point where it just touches the oval:
    // for the point (rx cos θ, len + ry sin θ), that's where
    // px·ry·cos θ − rx·len·sin θ = rx·ry, with px the lamp's half-width.
    const len = Math.hypot(x - lamp[0], y - lamp[1])
    beam.position.set(lamp[0], lamp[1], -0.02)
    beam.rotation.z = turn
    const A = beamBottom * ry
    const B = -rx * len
    const R = Math.hypot(A, B)
    const phi = Math.atan2(B, A)
    const spread = Math.acos(Math.min(1, (rx * ry) / R))
    // A line from the lamp touches the oval twice, once on each side; take
    // the one on the right.
    const theta = [phi + spread, phi - spread].reduce((a, b) => (Math.cos(a) > Math.cos(b) ? a : b))
    const tangent: V2 = [rx * Math.cos(theta), len + ry * Math.sin(theta)]

    // The mesh just has to cover the cone and the oval; the shader draws
    // the actual outline.
    const wide = rx * 1.04
    const top = len + ry * 1.04
    const p = beamGeometry.attributes.position as THREE.BufferAttribute
    p.setXYZ(0, -beamBottom, 0, 0)
    p.setXYZ(1, beamBottom, 0, 0)
    p.setXYZ(2, wide, tangent[1], 0)
    p.setXYZ(3, wide, top, 0)
    p.setXYZ(4, -wide, top, 0)
    p.setXYZ(5, -wide, tangent[1], 0)
    p.needsUpdate = true
    beamMaterial.uniforms.uTangent.value.set(tangent[0], tangent[1])
    beamMaterial.uniforms.uLen.value = len
    beamMaterial.uniforms.uBottom.value = beamBottom
  }

  /** A faint shimmer, like an old arc lamp. */
  const update = (time: number) => {
    const shimmer = 0.94 + 0.04 * Math.sin(time * 1.7) + 0.02 * Math.sin(time * 7.3)
    beamMaterial.uniforms.uIntensity.value = shimmer
    glowMaterial.opacity = shimmer
  }

  const dispose = () => {
    texture.dispose()
    towerTexture.dispose()
    glowTexture.dispose()
    glowMaterial.dispose()
  }

  return { group, place, update, dispose }
}

/* -------------------------------------------------------------------------- */
/* Skyline                                                                    */
/* -------------------------------------------------------------------------- */

const buildingVertex = /* glsl */ `
  attribute float aSeed;
  attribute float aKind;
  varying vec2 vPos;
  varying float vSeed;
  varying float vKind;
  void main() {
    vPos = position.xy;
    vSeed = aSeed;
    vKind = aKind;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const buildingFragment = /* glsl */ `
  uniform vec3 uBase, uTop, uMetal, uFlashColor;
  uniform vec2 uCell;
  uniform float uWindows, uWindowBright, uTime, uFlash, uFlashX, uHalfH;
  varying vec2 vPos;
  varying float vSeed;
  varying float vKind;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    float h01 = clamp((vPos.y + uHalfH * 1.15) / (uHalfH * 1.6), 0.0, 1.0);
    vec3 col = mix(uBase, uTop, h01);

    // Red light from the lightning, strongest near the bolt and on rooftops.
    float d = (vPos.x - uFlashX) / uHalfH;
    float reach = exp(-d * d * 1.2);
    float flash = uFlash * reach * smoothstep(-1.1, 0.4, vPos.y / uHalfH);

    if (vKind < 0.5) {
      vec2 cell = floor(vPos / uCell);
      vec2 f = fract(vPos / uCell);
      float inWindow = step(0.22, f.x) * step(f.x, 0.78) * step(0.3, f.y) * step(f.y, 0.78);
      float r = hash(cell + vSeed * 17.0);
      float lit = step(1.0 - uWindows, r);
      // Some buildings are mostly dark.
      lit *= step(0.12, fract(vSeed * 7.31));
      // Lights switch on and off now and then.
      lit *= step(0.05, hash(cell * 1.7 + floor(uTime * 0.07 + r * 30.0)));
      vec3 warm = vec3(1.0, 0.72, 0.38);
      vec3 cool = vec3(0.62, 0.74, 1.0);
      vec3 windowColor = mix(warm, cool, step(0.78, hash(cell + 3.1)));
      float bright = (0.35 + 0.65 * hash(cell + 9.7)) * uWindowBright;
      col = mix(col, windowColor * bright, inWindow * lit);
      col += uFlashColor * flash * 0.22;
    } else if (vKind < 1.5) {
      col += uFlashColor * flash * 0.3;
    } else {
      // Same navy as the rest, but the steel still catches the lightning.
      col = uMetal + uFlashColor * flash * 0.9;
    }
    gl_FragColor = vec4(col, 1.0);
  }
`

function createSkyline(rand: () => number) {
  const group = new THREE.Group()
  const materials: THREE.ShaderMaterial[] = []
  const lightMaterials: THREE.ShaderMaterial[] = []

  skylineLayers(rand).forEach(({ spec, hh, builder: b, lightSeeds }) => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(b.positions, 3))
    geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(b.seeds, 1))
    geometry.setAttribute("aKind", new THREE.Float32BufferAttribute(b.kinds, 1))
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uBase: { value: new THREE.Color(spec.base) },
        uTop: { value: new THREE.Color(spec.top) },
        uMetal: { value: new THREE.Color(spec.top) },
        uFlashColor: { value: RED.clone() },
        // Windows come out about the same size on screen in every layer.
        uCell: { value: new THREE.Vector2(hh * 0.011, hh * 0.016) },
        uWindows: { value: spec.windows },
        uWindowBright: { value: spec.windowBright },
        uTime: { value: 0 },
        uFlash: { value: 0 },
        uFlashX: { value: 0 },
        uHalfH: { value: hh },
      },
      vertexShader: buildingVertex,
      fragmentShader: buildingFragment,
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.z = spec.z
    mesh.frustumCulled = false
    group.add(mesh)
    materials.push(material)

    // Blinking red aircraft warning lights on the tallest roofs.
    const count = lightSeeds.length
    const lightPositions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      lightPositions[i * 3] = b.lights[i * 4]
      lightPositions[i * 3 + 1] = b.lights[i * 4 + 1]
      lightPositions[i * 3 + 2] = b.lights[i * 4 + 2]
    }
    const lightGeometry = new THREE.BufferGeometry()
    lightGeometry.setAttribute("position", new THREE.BufferAttribute(lightPositions, 3))
    lightGeometry.setAttribute("aSeed", new THREE.BufferAttribute(lightSeeds, 1))
    const lightMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uSize: { value: spec.lightSize } },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime, uPixelRatio, uSize;
        varying float vOn;
        void main() {
          vOn = step(0.55, fract(uTime * 0.7 + aSeed));
          gl_PointSize = uSize * 2.5 * uPixelRatio;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vOn;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float core = smoothstep(0.5, 0.1, d);
          gl_FragColor = vec4(vec3(2.4, 0.15, 0.2) * core, core * (0.15 + 0.85 * vOn));
        }
      `,
    })
    const lightPoints = new THREE.Points(lightGeometry, lightMaterial)
    lightPoints.position.z = spec.z
    lightPoints.frustumCulled = false
    group.add(lightPoints)
    lightMaterials.push(lightMaterial)
  })

  return { group, materials, lightMaterials }
}

/* -------------------------------------------------------------------------- */
/* Clouds                                                                     */
/* -------------------------------------------------------------------------- */

/** A soft, lumpy puff drawn on a canvas, used for every cloud sprite. */
function createPuffTexture(blobs: { x: number; y: number; r: number }[]) {
  const size = PUFF_SIZE
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")!
  for (const { x, y, r } of blobs) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
    gradient.addColorStop(0, "rgba(255,255,255,0.22)")
    gradient.addColorStop(1, "rgba(255,255,255,0)")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

type Cloud = {
  group: THREE.Group
  dark: THREE.SpriteMaterial
  light: THREE.SpriteMaterial
  speed: number
  limit: number
  glow: number // the cloud's own flash, from bolts it throws
}

const CLOUD_DARK = new THREE.Color(CLOUD_DARK_HEX)
const CLOUD_LIGHT = new THREE.Color(CLOUD_LIGHT_HEX)
const CLOUD_FLASH = new THREE.Color(CLOUD_FLASH_HEX)

function createClouds(rand: () => number) {
  const group = new THREE.Group()
  const layout = cloudLayout(rand)
  const textures = layout.puffs.map(createPuffTexture)
  const clouds: Cloud[] = []

  for (const spec of layout.clouds) {
    const cloud = new THREE.Group()
    cloud.position.set(spec.x, spec.y, spec.z)

    const dark = new THREE.SpriteMaterial({ map: textures[spec.darkPuff], color: CLOUD_DARK.clone(), transparent: true, depthWrite: false, opacity: 0.95 })
    const light = new THREE.SpriteMaterial({ map: textures[spec.lightPuff], color: CLOUD_LIGHT.clone(), transparent: true, depthWrite: false, opacity: 0.8 })

    for (const { x, y, size, isTop } of spec.sprites) {
      const sprite = new THREE.Sprite(isTop ? light : dark)
      sprite.scale.set(size * 1.4, size, 1)
      // Lighter puffs sit in front so the tops catch the light.
      sprite.position.set(x, y, isTop ? 0.05 : 0)
      cloud.add(sprite)
    }
    group.add(cloud)
    clouds.push({ group: cloud, dark, light, speed: spec.speed, limit: spec.limit, glow: 0 })
  }
  return { group, clouds, textures }
}

/* -------------------------------------------------------------------------- */
/* Lightning                                                                  */
/* -------------------------------------------------------------------------- */

/** A flat ribbon along the path, tapering toward the end. */
function ribbon(points: V2[], width: number, z: number) {
  const positions: number[] = []
  const sides: number[] = []
  const fades: number[] = []
  const indices: number[] = []
  const n = points.length
  for (let i = 0; i < n; i++) {
    const prev = points[Math.max(0, i - 1)]
    const next = points[Math.min(n - 1, i + 1)]
    const dx = next[0] - prev[0]
    const dy = next[1] - prev[1]
    const len = Math.hypot(dx, dy) || 1
    const t = i / (n - 1)
    const w = (width / 2) * (1 - t * 0.65)
    const nx = (-dy / len) * w
    const ny = (dx / len) * w
    positions.push(points[i][0] + nx, points[i][1] + ny, z, points[i][0] - nx, points[i][1] - ny, z)
    sides.push(1, -1)
    fades.push(1 - t * 0.5, 1 - t * 0.5)
    if (i < n - 1) {
      const k = i * 2
      indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute("aSide", new THREE.Float32BufferAttribute(sides, 1))
  geometry.setAttribute("aFade", new THREE.Float32BufferAttribute(fades, 1))
  geometry.setIndex(indices)
  return geometry
}

function boltMaterial(color: THREE.Color, softness: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: color }, uIntensity: { value: 0 }, uSoft: { value: softness } },
    vertexShader: /* glsl */ `
      attribute float aSide;
      attribute float aFade;
      varying float vSide;
      varying float vFade;
      void main() {
        vSide = aSide;
        vFade = aFade;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity, uSoft;
      varying float vSide;
      varying float vFade;
      void main() {
        float a = pow(1.0 - abs(vSide), uSoft) * vFade * uIntensity;
        gl_FragColor = vec4(uColor, a);
      }
    `,
  })
}

// Brightness over a strike's life: a main stroke, a dim gap, return strokes.
const FLICKER = [1, 0.25, 0.95, 0.15, 0.8, 0.5, 0.25, 0]

type Bolt = {
  group: THREE.Group
  geometries: THREE.BufferGeometry[]
  materials: THREE.ShaderMaterial[]
  strengths: number[]
  age: number
  life: number
  x: number
  dist: number
  cloud: Cloud | null
}

function createBolt(rand: () => number, start: V2, end: V2, z: number, cloud: Cloud | null): Bolt {
  const group = new THREE.Group()
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.ShaderMaterial[] = []
  const strengths: number[] = []
  const scale = halfH(z) / 10

  const addStroke = (path: V2[], width: number, strength: number) => {
    const glowGeometry = ribbon(path, width * 7 * scale, z)
    const coreGeometry = ribbon(path, width * scale, z + 0.01)
    const glow = boltMaterial(new THREE.Color(1.6, 0.04, 0.12), 2.2)
    const core = boltMaterial(new THREE.Color(3.2, 1.6, 1.8), 0.8)
    group.add(new THREE.Mesh(glowGeometry, glow), new THREE.Mesh(coreGeometry, core))
    geometries.push(glowGeometry, coreGeometry)
    materials.push(glow, core)
    strengths.push(strength * 0.75, strength)
  }

  // The main stroke, then forks off its upper part.
  for (const { path, width, strength } of boltStrokes(rand, start, end)) addStroke(path, width, strength)

  return { group, geometries, materials, strengths, age: 0, life: range(rand, 0.45, 0.75), x: start[0], dist: CAMERA_Z - z, cloud }
}

function boltIntensity(bolt: Bolt) {
  const t = Math.min(bolt.age / bolt.life, 1) * (FLICKER.length - 1)
  const i = Math.floor(t)
  const a = FLICKER[i]
  const b = FLICKER[Math.min(i + 1, FLICKER.length - 1)]
  // Snap between levels like a real flicker, with a short blend.
  const f = Math.min((t - i) * 4, 1)
  return a + (b - a) * f
}

function disposeBolt(bolt: Bolt) {
  bolt.geometries.forEach((g) => g.dispose())
  bolt.materials.forEach((m) => m.dispose())
  bolt.group.removeFromParent()
}

/* -------------------------------------------------------------------------- */
/* Scene                                                                      */
/* -------------------------------------------------------------------------- */

export function createStormScene(container: HTMLElement, options: StormOptions): StormScene | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
  } catch {
    // No WebGL: the CSS gradient behind the canvas stays as the background.
    return null
  }

  const rand = mulberry32(SCENE_SEED)
  const fx = mulberry32(Date.now() % 100000) // Lightning differs on each visit.

  const pixelRatio = Math.min(window.devicePixelRatio, 1.75)
  renderer.setPixelRatio(pixelRatio)
  renderer.domElement.setAttribute("aria-hidden", "true")
  renderer.domElement.style.display = "block"
  renderer.domElement.style.width = "100%"
  renderer.domElement.style.height = "100%"
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.set(0, 0, CAMERA_Z)

  const sky = createSky()
  const stars = createStars(rand)
  const skyline = createSkyline(rand)
  const clouds = createClouds(rand)
  const moon = createMoon()
  // The Johnny Thunderbird signal is switched off for now. To bring it back,
  // uncomment these lines and the three signal.* calls below.
  // const signal = createSignal(rand)
  // scene.add(signal.group)
  scene.add(sky.mesh, stars.points, moon.mesh, clouds.group, skyline.group)

  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.4, 0.7)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  stars.material.uniforms.uPixelRatio.value = pixelRatio
  skyline.lightMaterials.forEach((m) => (m.uniforms.uPixelRatio.value = pixelRatio))

  const bolts: Bolt[] = []
  let time = 0
  let nextStrike = 1.2
  let lastFlashX = 0
  let lastFlashDist = 20
  const pointer = { x: 0, y: 0 }

  function visibleClouds() {
    return clouds.clouds.filter((c) => {
      const p = c.group.position.clone().project(camera)
      return Math.abs(p.x) < 0.85 && p.y < 0.95
    })
  }

  function strike(cloud: Cloud, target?: THREE.Vector3) {
    const z = cloud.group.position.z + 0.2
    const hh = halfH(z)
    const start: V2 = [cloud.group.position.x + range(fx, -0.15, 0.15) * hh, cloud.group.position.y - hh * 0.05]
    const end: V2 = target
      ? [target.x, target.y]
      : [start[0] + range(fx, -0.35, 0.35) * hh, -hh * range(fx, 0.4, 0.7)]
    const bolt = createBolt(fx, start, end, z, cloud)
    scene.add(bolt.group)
    bolts.push(bolt)
    cloud.glow = 1
  }

  function randomStrike() {
    const candidates = visibleClouds()
    if (candidates.length === 0) return
    const cloud = candidates[Math.floor(fx() * candidates.length)]
    if (fx() < 0.25) {
      // Sheet lightning: the cloud glows but no bolt comes out.
      cloud.glow = 0.8
      return
    }
    strike(cloud)
  }

  function resize() {
    const width = container.clientWidth
    const height = container.clientHeight
    if (width === 0 || height === 0) return
    renderer.setSize(width, height, false)
    composer.setSize(width, height)
    bloom.resolution.set(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    moon.placeLeft(camera.aspect)
    // signal.place(camera.aspect)
  }

  function update(dt: number) {
    time += dt

    // Ease the camera toward the pointer for a little parallax.
    camera.position.x += (pointer.x * 0.5 - camera.position.x) * Math.min(dt * 2, 1)
    camera.position.y += (pointer.y * 0.25 - camera.position.y) * Math.min(dt * 2, 1)

    for (const cloud of clouds.clouds) {
      cloud.group.position.x += cloud.speed * dt
      if (cloud.group.position.x > cloud.limit) cloud.group.position.x = -cloud.limit
      cloud.glow = Math.max(0, cloud.glow - dt * 2.2)
    }

    if (!options.reducedMotion && time > nextStrike) {
      randomStrike()
      nextStrike = time + range(fx, 1.4, 4.2)
    }

    for (let i = bolts.length - 1; i >= 0; i--) {
      const bolt = bolts[i]
      bolt.age += dt
      if (bolt.age >= bolt.life) {
        disposeBolt(bolt)
        bolts.splice(i, 1)
      }
    }
  }

  function applyLighting() {
    // Overall flash: the brightest active bolt, plus any sheet lightning.
    let flash = 0
    for (const bolt of bolts) {
      const intensity = boltIntensity(bolt)
      bolt.materials.forEach((m, i) => (m.uniforms.uIntensity.value = intensity * bolt.strengths[i]))
      if (intensity > flash) {
        flash = intensity
        lastFlashX = bolt.x
        lastFlashDist = bolt.dist
      }
    }
    for (const cloud of clouds.clouds) {
      if (cloud.glow > flash && bolts.length === 0) {
        flash = cloud.glow * 0.6
        lastFlashX = cloud.group.position.x
        lastFlashDist = CAMERA_Z - cloud.group.position.z
      }
    }

    // Where the flash lands at a given distance from the camera.
    const project = (dist: number) => camera.position.x + (lastFlashX - camera.position.x) * (dist / lastFlashDist)

    sky.material.uniforms.uFlash.value = flash
    sky.material.uniforms.uFlashX.value = project(CAMERA_Z - SKY_Z) / sky.width + 0.5

    skyline.materials.forEach((m, i) => {
      m.uniforms.uTime.value = time
      m.uniforms.uFlash.value = flash
      m.uniforms.uFlashX.value = project(CAMERA_Z - LAYERS[i].z)
    })
    skyline.lightMaterials.forEach((m) => (m.uniforms.uTime.value = time))
    stars.material.uniforms.uTime.value = time
    moon.material.uniforms.uTime.value = time
    moon.material.uniforms.uFlash.value = flash
    // signal.update(time)

    // Clouds near the bolt light up red from inside.
    const flashScreenX = (lastFlashX - camera.position.x) / lastFlashDist
    for (const cloud of clouds.clouds) {
      const dist = CAMERA_Z - cloud.group.position.z
      const dx = (cloud.group.position.x - camera.position.x) / dist - flashScreenX
      // Only the cloud that threw the bolt glows hard; neighbors get a little.
      const lit = Math.min(1, cloud.glow * 0.9 + flash * Math.exp(-dx * dx * 12) * 0.35)
      cloud.dark.color.copy(CLOUD_DARK).lerp(CLOUD_FLASH, lit * 0.7).multiplyScalar(1 + lit * 0.5)
      cloud.light.color.copy(CLOUD_LIGHT).lerp(CLOUD_FLASH, lit * 0.55).multiplyScalar(1 + lit * 0.7)
    }
  }

  let frame = 0
  let running = true
  let visible = true
  let last = performance.now()
  let readySent = false

  function render() {
    applyLighting()
    composer.render()
    if (!readySent) {
      readySent = true
      options.onReady?.()
    }
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    update(dt)
    render()
  }

  function setRunning() {
    const shouldRun = visible && !document.hidden && !options.reducedMotion
    if (shouldRun && !running) {
      running = true
      last = performance.now()
      frame = requestAnimationFrame(loop)
    } else if (!shouldRun && running) {
      running = false
      cancelAnimationFrame(frame)
    }
  }

  resize()
  const resizeObserver = new ResizeObserver(() => {
    resize()
    if (!running) render()
  })
  resizeObserver.observe(container)

  // Stop drawing when the hero is scrolled away or the tab is hidden.
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    setRunning()
  })
  intersection.observe(container)
  const onVisibility = () => setRunning()
  document.addEventListener("visibilitychange", onVisibility)

  if (options.reducedMotion) {
    // One still frame with a single bolt mid-strike.
    running = false
    const candidates = visibleClouds()
    const cloud = candidates[Math.floor(candidates.length / 2)]
    if (cloud) {
      strike(cloud)
      cloud.glow = 0.6
    }
    render()
  } else {
    // Draw right away, even if the tab starts hidden, then animate.
    render()
    running = false
    setRunning()
  }

  function toNdc(clientX: number, clientY: number) {
    const rect = container.getBoundingClientRect()
    return new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
  }

  return {
    strikeAt(clientX, clientY) {
      if (options.reducedMotion) return
      const ndc = toNdc(clientX, clientY)
      // The cloud closest to the pointer, horizontally, that sits above it.
      let best: Cloud | null = null
      let bestDistance = Infinity
      for (const cloud of clouds.clouds) {
        const p = cloud.group.position.clone().project(camera)
        if (p.y < ndc.y || Math.abs(p.x) > 1.1) continue
        const d = Math.abs(p.x - ndc.x)
        if (d < bestDistance) {
          bestDistance = d
          best = cloud
        }
      }
      if (!best) return
      // Where the pointer ray meets the bolt's plane.
      const z = best.group.position.z + 0.2
      const ray = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(camera).sub(camera.position).normalize()
      const t = (z - camera.position.z) / ray.z
      const target = camera.position.clone().add(ray.multiplyScalar(t))
      strike(best, target)
      nextStrike = time + range(fx, 2, 4)
    },
    setPointer(x, y) {
      if (options.reducedMotion) return
      pointer.x = x
      pointer.y = y
    },
    dispose() {
      cancelAnimationFrame(frame)
      running = false
      resizeObserver.disconnect()
      intersection.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      bolts.forEach(disposeBolt)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
          const material = object.material as THREE.Material | THREE.Material[]
          ;(Array.isArray(material) ? material : [material]).forEach((m) => m.dispose())
        }
      })
      clouds.clouds.forEach((c) => {
        c.dark.dispose()
        c.light.dispose()
      })
      clouds.textures.forEach((t) => t.dispose())
      // signal.dispose()
      composer.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
