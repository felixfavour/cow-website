<template>
  <canvas
    ref="canvas"
    class="hero-slide-wall"
    :class="{ ready, grabbable, dragging }"
    aria-hidden="true"
    @pointerdown="startDrag"
    @pointermove="movePointer"
    @pointerup="endDrag"
    @pointercancel="endDrag"
    @lostpointercapture="endDrag"
    @pointerleave="grabbable = false"
  />
</template>

<script setup>
// Individual Cloud of Worship slides travel along an upright helix in WebGL.
// Each panel turns with the helix, facing the camera as it passes in front.
// The slides sweep in from below, then move with idle drift, eased page
// scroll and horizontal pointer dragging.

const IMAGES = [
  "oceans-song-slide",
  "countdown-slide",
  "bible-slide",
  "interlude-slide",
  "santo-translation-slide",
  "amazing-grace-song-slide",
  "announcements-interlude-slide",
  "song-slide-with-highlight",
  "let-us-pray-interlude-slide",
  "rahama-song-with-translation-slide",
].map((name) => `/hero/${name}.webp`)

// The band. A slide is one unit wide and keeps its 16:9 shape.
const SLIDE_W = 1
const SLIDE_H = (SLIDE_W * 9) / 16
const SLIDE_GAP = 0.22
const PITCH = SLIDE_W + SLIDE_GAP
const PANEL_COLS = 10
const PANEL_ROWS = 6
const PANEL_BEND_X = 0.14 // how far the left and right edges recede
const PANEL_BEND_Y = 0.07 // how far the top and bottom edges recede

// The helix: its radius, and how far it climbs along its axis per radian (one
// turn climbs a little under two slides' height, leaving room between turns
// for the back of the band to show). The band runs from FROM to TO radians
// round it, where 0 faces the camera: almost two turns, passing in front of
// the camera at 0 and at a full turn. Beyond those two passes it climbs (or
// drops) faster and faster, EXIT more per radian squared, so both ends leave
// the screen. The axis leans a touch (TILT_Z) and its top tips slightly away
// from the camera (TILT_X).
const RADIUS = 0.85
const CLIMB = 0.151
const FROM = -Math.PI + 0.3
const TO = 3 * Math.PI - 0.3
const EXIT = 0.16
const TILT_Z = 4
const TILT_X = -6
const SAMPLES = 2048

// The camera. The spiral stands far enough back that its two passes in front
// of the camera sit PASSES (NDC) above and below its middle, which sets the
// slides' size. Wide layouts stand it just right of the headline, MARGIN
// (NDC) clear of the text, centred upright; it may run off the right edge on
// narrower screens. Narrow layouts stack the text under the wall: the spiral
// is centred across, its middle at NDC y, and stands further back if need be
// so its slides are at most `widest` of the screen's width.
const FOV = 38
const PASSES = 0.55
const MARGIN = 0.04
const NARROW = { y: 0.3, widest: 0.78 }

// Motion, in band units (a slide is one).
const DRIFT = 0.12 // per second, the film's own run
const INTRO_SECONDS = 2.2 // the band twirls in from the bottom over this long...
// ...on this CSS-style cubic-bezier: it picks up speed softly below the
// screen, reaches the top of it in about three quarters of a second, and
// spends the rest in a long, gentle slowdown into the drift.
const INTRO_CURVE = [0.25, 0, 0.05, 1]
const SCROLL_RUN = 8 // run over the hero's whole scroll
const SMOOTHING = 0.22 // seconds for the eased scroll to catch up
const RESTING_BEND = 0.18 // share of the full curvature at rest
const FULL_BEND_SPEED = 2.4 // band units per second from scroll or drag
const BEND_IN = 0.09 // seconds to build the bend
const BEND_OUT = 0.46 // ease back more gradually when the input slows

// Shading: a soft light from the upper left, the back of the band in shadow,
// and fog towards the background with distance.
const LIGHT = [-0.35, 0.45, 1].map((v, _, a) => v / Math.hypot(...a))
const BACK = 0.16 // brightness of the band's back, which shows its slides mirrored
const FOG_FROM = 2.5 // fog starts this far behind the front, past the spiral's back...
const FOG_TO = 9 // ...and would hide the band completely this far behind it
// Band units over which each end of the band fades out. The ends are well off
// screen, so this only softens them if a screen ever shows one.
const END_FADE = 0.2
const BG = [16 / 255, 16 / 255, 16 / 255]
const NEAR = 0.3
const FAR = 30

const VERTEX = `
attribute vec3 aPos;
attribute vec2 aUv;
attribute float aShade;
attribute float aKeep;
uniform vec2 uLens; // focal length over aspect, focal length
varying vec2 vUv;
varying float vShade;
varying float vKeep;
varying float vX;
void main() {
  float w = -aPos.z;
  gl_Position = vec4(
    aPos.x * uLens.x,
    aPos.y * uLens.y,
    ${((FAR + NEAR) / (FAR - NEAR)).toFixed(5)} * w - ${((2 * FAR * NEAR) / (FAR - NEAR)).toFixed(5)},
    w
  );
  vUv = aUv;
  vShade = aShade;
  vKeep = aKeep;
  vX = gl_Position.x / w;
}`

const FRAGMENT = `
precision mediump float;
uniform sampler2D uTex;
uniform float uLoaded;
uniform vec3 uBg;
uniform vec2 uFade; // NDC x where the wall is fully hidden, then fully shown
varying vec2 vUv;
varying float vShade;
varying float vKeep;
varying float vX;
void main() {
  vec3 col = mix(vec3(0.12), texture2D(uTex, vUv).rgb, uLoaded) * vShade;
  float keep = vKeep * smoothstep(uFade.x, uFade.y, vX);
  gl_FragColor = vec4(mix(uBg, col, keep), 1.0);
}`

const props = defineProps({
  // The hero text block; everything left of it (plus a margin) stays plain background.
  clearTo: { type: Object, default: null },
  // The hero's scroll, from 0 at the top to 1 once the horizon covers it.
  progress: { type: Number, default: 0 },
  // True once the next section has scrolled over the hero; drawing stops.
  covered: { type: Boolean, default: false },
  // While true the wall stays hidden and still, so the hero text can make its
  // entrance first. The slides keep loading meanwhile.
  held: { type: Boolean, default: false },
})

const canvas = ref(null)
const ready = ref(false)
const grabbable = ref(false)
const dragging = ref(false)

let gl = null
let generation = 0
let uniforms = {}
let attributes = {}
let buffers = {}
let textures = []
let frame = 0
let running = false
let lastTime = 0
let time = 0
let visible = true
let reducedMotion = false
let motionQuery = null
let resizeObserver = null
let intersectionObserver = null
let readyTimer = 0
let loaded = false

let introStart = -1
let scroll = 0 // the eased scroll progress
let drift = 0
let dragOffset = 0
let previousDragOffset = 0
let bendAmount = RESTING_BEND
let drag = null
let aspect = 1
let pixelScale = 1
let slowFrames = 0
// Still mode: the band is drawn as a single frame and never animated. Used
// where WebGL runs on the CPU (no GPU, e.g. remote desktops, many budget
// laptops with drivers missing, and the machines PageSpeed Insights tests on),
// where every frame of the animation blocks the page for 50-200 ms, and where
// frames stay slow even at the lowest resolution.
let still = false
let slowAtFloor = 0
let idleHandle = 0
const focal = 1 / Math.tan(((FOV / 2) * Math.PI) / 180)
const front = [0, 0, -3] // the band at angle 0, in camera space

// ---- The helix ----

const rotate = ([x, y, z], axis, degrees) => {
  const a = (degrees * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  if (axis === "x") return [x, y * c - z * s, y * s + z * c]
  return [x * c - y * s, x * s + y * c, z]
}
const tilt = (v) => rotate(rotate(v, "z", TILT_Z), "x", TILT_X)
const AXIS = tilt([0, 1, 0])
const OUT = tilt([0, 0, 1]) // from the axis to the front of the band
const ACROSS = tilt([1, 0, 0])

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

// The band sampled evenly by angle, then indexed by distance along it. Each
// sample holds the centre line relative to the front (angle 0) and the
// outward normal, flattened as [x, y, z, nx, ny, nz].
const band = new Float32Array((SAMPLES + 1) * 6)
const lengths = new Float32Array(SAMPLES + 1)
let bandLength = 0
const buildBand = () => {
  let previous = null
  for (let i = 0; i <= SAMPLES; i++) {
    const phi = FROM + ((TO - FROM) * i) / SAMPLES
    const c = Math.cos(phi)
    const s = Math.sin(phi)
    // The height climbs faster at both ends to carry the slides offscreen.
    const below = Math.min(phi, 0)
    const above = Math.max(phi - 2 * Math.PI, 0)
    const height = CLIMB * phi + EXIT * (above * above - below * below)
    const point = [0, 1, 2].map((k) => AXIS[k] * height + RADIUS * (c * OUT[k] + s * ACROSS[k] - OUT[k]))
    const normal = [0, 1, 2].map((k) => c * OUT[k] + s * ACROSS[k])
    band.set([...point, ...normal], i * 6)
    lengths[i] = previous ? lengths[i - 1] + Math.hypot(...point.map((v, k) => v - previous[k])) : 0
    previous = point
  }
  bandLength = lengths[SAMPLES]
}
buildBand()

// The band's frame at distance `s` along it, interpolated between samples.
const sample = { i: 0, t: 0 }
const locate = (s) => {
  let lo = 0
  let hi = SAMPLES
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (lengths[mid] <= s) lo = mid
    else hi = mid
  }
  sample.i = lo
  sample.t = (s - lengths[lo]) / (lengths[hi] - lengths[lo] || 1)
}
const at = (k) => band[sample.i * 6 + k] + (band[(sample.i + 1) * 6 + k] - band[sample.i * 6 + k]) * sample.t

// ---- Layout ----

// Wide needs landscape as well as width. A tablet held upright is 768px or
// more across, but the headline takes most of that, so with the text on the
// left the wall shrank to a sliver at the right edge. Upright, it stacks like
// a phone. Matches the `orientation: landscape` query in pages/index.vue.
const isWide = () => canvas.value.clientWidth >= 768 && canvas.value.clientWidth > canvas.value.clientHeight

// Wide layouts put the text on the left. The spiral stands clear of it, but
// on screens too narrow for that the wall is hidden from 40px past the text
// leftwards, fading in over the short stretch before it. Narrow layouts stack the text under the
// wall and the page covers it instead.
const NO_FADE = [-3, -2.5]
let fade = NO_FADE
const layout = () => {
  const wide = isWide()
  // How far back the passes in front of the camera stand: CLIMB * PI above
  // and below the middle, which is focal / distance NDC per unit up.
  let near = (Math.PI * CLIMB * focal) / PASSES
  // The middle of the spiral, in camera space, on its axis.
  const middle = [0, 0, 0]
  if (wide) {
    let clear = -1
    if (props.clearTo) {
      const area = canvas.value.getBoundingClientRect()
      const text = props.clearTo.getBoundingClientRect()
      clear = ((text.right + 40 - area.left) / area.width) * 2 - 1
      fade = [clear - 0.08, clear]
    } else {
      fade = NO_FADE
    }
    middle[2] = -(near + RADIUS)
    // The spiral's left side is RADIUS left of its axis, at the axis's depth.
    middle[0] = ((clear + MARGIN) * -middle[2] * aspect) / focal + RADIUS
  } else {
    fade = NO_FADE
    // A slide is SLIDE_W * focal / (distance * aspect) NDC wide, of 2 across.
    near = Math.max(near, (SLIDE_W * focal) / (2 * NARROW.widest * aspect))
    middle[2] = -(near + RADIUS)
    middle[1] = (NARROW.y * -middle[2]) / focal
  }
  // The middle sits half a turn up the axis from the band at angle 0, and
  // RADIUS behind it.
  for (let k = 0; k < 3; k++) front[k] = middle[k] - AXIS[k] * CLIMB * Math.PI + RADIUS * OUT[k]
}

// ---- WebGL ----

const compile = (type, source) => {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

// Every slide on the band at once, at most, with room for one cut in two by
// each end.
const MAX_SLIDES = Math.ceil(bandLength / PITCH) + 3
const FLOATS = 7 // x, y, z, u, v, shade, keep
const ROW_POINTS = PANEL_COLS + 1
const PANEL_POINTS = ROW_POINTS * (PANEL_ROWS + 1)
const PANEL_INDICES = PANEL_COLS * PANEL_ROWS * 6
const vertices = new Float32Array(MAX_SLIDES * PANEL_POINTS * FLOATS)
const indices = new Uint16Array(MAX_SLIDES * PANEL_INDICES)
const slideImages = [] // texture index for each slide drawn this frame
for (let i = 0, index = 0; i < MAX_SLIDES; i++) {
  for (let row = 0; row < PANEL_ROWS; row++) {
    for (let col = 0; col < PANEL_COLS; col++) {
      const top = i * PANEL_POINTS + row * ROW_POINTS + col
      const bottom = top + ROW_POINTS
      indices.set([top, bottom, top + 1, top + 1, bottom, bottom + 1], index)
      index += 6
    }
  }
}

// Walk the same outline used for rendering when checking where a drag starts.
const panelOutline = []
for (let col = 0; col <= PANEL_COLS; col++) panelOutline.push(col)
for (let row = 1; row <= PANEL_ROWS; row++) panelOutline.push(row * ROW_POINTS + PANEL_COLS)
for (let col = PANEL_COLS - 1; col >= 0; col--) panelOutline.push(PANEL_ROWS * ROW_POINTS + col)
for (let row = PANEL_ROWS - 1; row > 0; row--) panelOutline.push(row * ROW_POINTS)

const loadTexture = (src) => {
  const entry = { texture: gl.createTexture(), loadedAt: 0, generation }
  gl.bindTexture(gl.TEXTURE_2D, entry.texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([30, 30, 30, 255]))

  const img = new Image()
  img.decoding = "async"
  img.onload = () => {
    // The context may have been lost, restored or torn down while this loaded.
    if (!gl || entry.generation !== generation) return
    // WebGL 2 mipmaps the slide at full size. WebGL 1 can only mipmap powers
    // of two, so it gets a 1024x512 copy; slide text shimmers without mipmaps.
    let source = img
    if (typeof WebGL2RenderingContext === "undefined" || !(gl instanceof WebGL2RenderingContext)) {
      source = document.createElement("canvas")
      source.width = 1024
      source.height = 512
      source.getContext("2d").drawImage(img, 0, 0, source.width, source.height)
    }
    gl.bindTexture(gl.TEXTURE_2D, entry.texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic")
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8)
    // Still mode has no animation to fade the slide in, so show it as is.
    entry.loadedAt = still ? performance.now() - 1000 : performance.now()
    if (textures.every((t) => t.loadedAt)) reveal()
    else if (still && ready.value) drawStill()
  }
  img.src = src
  return entry
}

// Show the wall once every slide is in (or after a moment regardless) and it
// is no longer held, and sweep the film in.
const reveal = () => {
  clearTimeout(readyTimer)
  loaded = true
  if (ready.value || props.held) return
  ready.value = true
  introStart = reducedMotion || still ? -1 : time
  if (still) drawStill()
}

// One frame of the band where it rests after the intro, with nothing queued.
const drawStill = () => {
  if (!gl) return
  scroll = props.progress
  draw()
}

// SwiftShader (Chrome without a GPU), llvmpipe/softpipe (Mesa), Microsoft's
// Basic Render Driver and similar all render WebGL on the CPU.
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i
const isSoftwareRenderer = () => {
  try {
    const info = gl.getExtension("WEBGL_debug_renderer_info")
    const name = `${gl.getParameter(gl.RENDERER) || ""} ${info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || "" : ""}`
    return SOFTWARE_RENDERER.test(name)
  } catch {
    return false
  }
}

const init = () => {
  const options = { antialias: true, alpha: false, depth: true }
  gl = canvas.value.getContext("webgl2", options) || canvas.value.getContext("webgl", options)
  if (!gl) return false
  generation++
  if (isSoftwareRenderer()) {
    still = true
    pixelScale = 1
  }

  const program = gl.createProgram()
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false
  gl.useProgram(program)

  buffers.vertices = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers.vertices)
  gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW)
  const stride = FLOATS * 4
  let offset = 0
  for (const [name, size] of [["aPos", 3], ["aUv", 2], ["aShade", 1], ["aKeep", 1]]) {
    attributes[name] = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(attributes[name])
    gl.vertexAttribPointer(attributes[name], size, gl.FLOAT, false, stride, offset)
    offset += size * 4
  }
  buffers.indices = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.indices)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)

  for (const name of ["uLens", "uTex", "uLoaded", "uBg", "uFade"]) {
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  gl.uniform1i(uniforms.uTex, 0)
  gl.uniform3fv(uniforms.uBg, BG)
  gl.clearColor(...BG, 1)
  gl.enable(gl.DEPTH_TEST)

  textures = IMAGES.map(loadTexture)
  return true
}

const resize = () => {
  const el = canvas.value
  aspect = el.clientWidth / el.clientHeight || 1
  el.width = Math.round(el.clientWidth * pixelScale)
  el.height = Math.round(el.clientHeight * pixelScale)
  gl.viewport(0, 0, el.width, el.height)
  layout()
}

// Drop the resolution in steps on devices that can't keep up. It never goes
// back up, so it can't flip back and forth.
const watchFrameRate = (seconds) => {
  if (time < 2) return
  if (pixelScale <= 1) {
    // Already at the lowest resolution and still under 20 fps for about two
    // seconds: stop animating and leave the band as a still.
    slowAtFloor = seconds > 1 / 20 ? slowAtFloor + 1 : Math.max(slowAtFloor - 1, 0)
    if (slowAtFloor >= 40) {
      still = true
      stop()
      drawStill()
    }
    return
  }
  slowFrames = seconds > 1 / 40 ? slowFrames + 1 : Math.max(slowFrames - 1, 0)
  if (slowFrames < 45) return
  pixelScale = Math.max(1, pixelScale - 0.5)
  slowFrames = 0
  resize()
}

// A CSS cubic-bezier(x1, y1, x2, y2) timing function: for a share of the time
// x, the share of the way along. Finds the curve's parameter for x by
// Newton's method, falling back to halving where the slope is too flat.
const cubicBezier = ([x1, y1, x2, y2]) => {
  const at = (a, b, u) => ((1 - 3 * b + 3 * a) * u + (3 * b - 6 * a)) * u * u + 3 * a * u
  const slope = (a, b, u) => 3 * (1 - 3 * b + 3 * a) * u * u + 2 * (3 * b - 6 * a) * u + 3 * a
  return (x) => {
    if (x <= 0 || x >= 1) return Math.min(Math.max(x, 0), 1)
    let u = x
    for (let i = 0; i < 8; i++) {
      const d = slope(x1, x2, u)
      if (Math.abs(d) < 1e-6) break
      u -= (at(x1, x2, u) - x) / d
    }
    if (Math.abs(at(x1, x2, u) - x) > 1e-5 || u < 0 || u > 1) {
      let lo = 0
      let hi = 1
      u = x
      for (let i = 0; i < 30; i++) {
        if (at(x1, x2, u) < x) lo = u
        else hi = u
        u = (lo + hi) / 2
      }
    }
    return at(y1, y2, u)
  }
}
const introEase = cubicBezier(INTRO_CURVE)

// How much of the band the entrance has still to fill: the film is held back
// by this much and the band is cut off that far short of its top end, so it
// feeds in from its bottom end with the film. The extra PITCH lets the cut
// clear the top end before the entrance lets go.
const introLag = () => {
  if (introStart < 0) return 0
  const t = Math.min((time - introStart) / INTRO_SECONDS, 1)
  return (bandLength + PITCH) * (1 - introEase(t))
}

// The centre stays upright while the surface bows gently away toward all
// four edges. The curve reads more strongly as a panel turns sideways.
const buildPanels = () => {
  const lag = introLag()
  const run = drift + scroll * SCROLL_RUN + dragOffset - lag
  const lead = bandLength + PITCH - lag // where the band is cut off
  const fogFrom = -front[2] + FOG_FROM
  const fogTo = -front[2] + FOG_TO
  slideImages.length = 0
  let v = 0
  // Slide k starts at k * PITCH + run along the band.
  const first = Math.floor(-run / PITCH) - 1
  const last = Math.ceil((bandLength - run) / PITCH)
  for (let k = first; k <= last; k++) {
    const start = k * PITCH + run
    const from = Math.max(start, 0)
    const to = Math.min(start + SLIDE_W, bandLength, lead)
    if (to <= from) continue
    const centre = Math.min(Math.max(start + SLIDE_W / 2, 0), bandLength)
    locate(centre)
    const cx = at(0) + front[0]
    const cy = at(1) + front[1]
    const cz = at(2) + front[2]
    const nx = at(3)
    const ny = at(4)
    const nz = at(5)
    const [ux, uy, uz] = AXIS
    const [rx, ry, rz] = cross(AXIS, [nx, ny, nz])
    // Facing the camera, the slide takes the light; its back stays in shadow.
    const distance = Math.hypot(cx, cy, cz)
    const facing = -(nx * cx + ny * cy + nz * cz) / distance
    const lit = 0.88 + 0.14 * Math.max(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0)
    const shade = facing > 0 ? (0.45 + 0.55 * Math.min(facing / 0.5, 1)) * lit : BACK
    const fog = Math.min(Math.max((distance - fogFrom) / (fogTo - fogFrom), 0), 1)
    const visibility = 1 - fog * fog * (3 - 2 * fog)
    for (let row = 0; row <= PANEL_ROWS; row++) {
      const t = 1 - row / PANEL_ROWS
      const h = (t - 0.5) * SLIDE_H
      const bendY = PANEL_BEND_Y * (2 * t - 1) ** 2
      for (let col = 0; col <= PANEL_COLS; col++) {
        const s = from + ((to - from) * col) / PANEL_COLS
        const x = s - centre
        const u = (s - start) / SLIDE_W
        const bend = bendAmount * (PANEL_BEND_X * (2 * u - 1) ** 2 + bendY)
        const ends = Math.min(s / END_FADE, (bandLength - s) / END_FADE, 1)
        vertices[v++] = cx + rx * x + ux * h - nx * bend
        vertices[v++] = cy + ry * x + uy * h - ny * bend
        vertices[v++] = cz + rz * x + uz * h - nz * bend
        vertices[v++] = u
        vertices[v++] = t
        vertices[v++] = shade
        vertices[v++] = visibility * Math.max(ends, 0)
      }
    }
    slideImages.push(((k % IMAGES.length) + IMAGES.length) % IMAGES.length)
  }
  return v
}

const draw = () => {
  const used = buildPanels()
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.uniform2f(uniforms.uLens, focal / aspect, focal)
  gl.uniform2f(uniforms.uFade, fade[0], fade[1])
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers.vertices)
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices.subarray(0, used))
  gl.activeTexture(gl.TEXTURE0)
  const now = performance.now()
  slideImages.forEach((image, i) => {
    const tex = textures[image]
    gl.bindTexture(gl.TEXTURE_2D, tex.texture)
    // Each slide fades in from grey as its image arrives.
    gl.uniform1f(uniforms.uLoaded, tex.loadedAt ? Math.min((now - tex.loadedAt) / 500, 1) : 0)
    gl.drawElements(gl.TRIANGLES, PANEL_INDICES, gl.UNSIGNED_SHORT, i * PANEL_INDICES * indices.BYTES_PER_ELEMENT)
  })
}

// The canvas fills the hero. Only the projected panels should catch a drag,
// including when they stack above the copy on a narrow layout.
const isOverSlide = ({ clientX, clientY }) => {
  if (!ready.value || props.covered || !gl || gl.isContextLost()) return false
  const area = canvas.value.getBoundingClientRect()
  const x = ((clientX - area.left) / area.width) * 2 - 1
  const y = 1 - ((clientY - area.top) / area.height) * 2
  if (x <= fade[0] || Math.abs(x) > 1 || Math.abs(y) > 1) return false

  return slideImages.some((_, i) => {
    const offset = i * PANEL_POINTS
    const last = (offset + panelOutline.at(-1)) * FLOATS
    let prevX = (vertices[last] * focal) / (-vertices[last + 2] * aspect)
    let prevY = (vertices[last + 1] * focal) / -vertices[last + 2]
    let inside = false
    for (const point of panelOutline) {
      const a = (offset + point) * FLOATS
      const scale = focal / -vertices[a + 2]
      const px = (vertices[a] * scale) / aspect
      const py = vertices[a + 1] * scale
      // Count crossings of a horizontal ray from the pointer.
      if ((py > y) !== (prevY > y) && x < px + ((y - py) * (prevX - px)) / (prevY - py)) inside = !inside
      prevX = px
      prevY = py
    }
    return inside
  })
}

const startDrag = (event) => {
  if (drag || event.button !== 0 || event.pointerType === "touch" || !isOverSlide(event)) return
  const el = canvas.value
  event.preventDefault()
  el.setPointerCapture(event.pointerId)
  drag = {
    id: event.pointerId,
    x: event.clientX,
    offset: dragOffset,
    // Match the on-screen speed of a panel passing in front of the camera.
    unitsPerPixel: (-2 * front[2]) / (focal * el.clientHeight),
  }
  dragging.value = true
}

const movePointer = (event) => {
  if (event.pointerType === "touch") return
  if (!drag) {
    grabbable.value = isOverSlide(event)
    return
  }
  if (event.pointerId !== drag.id) return
  dragOffset = drag.offset + (event.clientX - drag.x) * drag.unitsPerPixel
  // Slow renderers keep their still frame, but can redraw on explicit input.
  if (still && !frame) {
    frame = requestAnimationFrame(() => {
      frame = 0
      draw()
    })
  }
}

const endDrag = (event) => {
  if (!drag || (event && event.pointerId !== drag.id)) return
  const { id } = drag
  drag = null
  dragging.value = false
  grabbable.value = event?.type === "pointerup" && isOverSlide(event)
  const el = canvas.value
  if (el.hasPointerCapture(id)) el.releasePointerCapture(id)
}

const tick = (now) => {
  frame = requestAnimationFrame(tick)
  const seconds = (now - (lastTime || now)) / 1000
  lastTime = now
  const dt = Math.min(seconds, 0.05)
  if (dt <= 0) return
  time += dt
  if (!drag && !reducedMotion) drift += DRIFT * dt
  watchFrameRate(seconds)
  if (!running) return
  const scrollStep = (props.progress - scroll) * (reducedMotion ? 1 : 1 - Math.exp(-dt / SMOOTHING))
  scroll += scrollStep

  // Use only drag and eased scroll travel. The entrance and idle drift
  // keep the resting bend, even while the panels are moving.
  const travel = Math.abs(scrollStep * SCROLL_RUN) + Math.abs(dragOffset - previousDragOffset)
  previousDragOffset = dragOffset
  if (reducedMotion) {
    bendAmount = RESTING_BEND
  } else {
    const activity = Math.min(1, travel / (dt * FULL_BEND_SPEED))
    const target = RESTING_BEND + (1 - RESTING_BEND) * activity
    const easing = target > bendAmount ? BEND_IN : BEND_OUT
    bendAmount += (target - bendAmount) * (1 - Math.exp(-dt / easing))
  }
  draw()
}

// Only animate while the hero is on screen and the tab is in front.
const start = () => {
  if (running || !gl) return
  running = true
  lastTime = 0
  frame = requestAnimationFrame(tick)
}

const stop = () => {
  running = false
  cancelAnimationFrame(frame)
  frame = 0
  previousDragOffset = dragOffset
  bendAmount = RESTING_BEND
}

const sync = () => {
  const active = visible && !props.covered && !props.held && !document.hidden
  if (!active) {
    endDrag()
    grabbable.value = false
  }
  if (still) {
    stop()
    if (ready.value) drawStill()
    return
  }
  active ? start() : stop()
}

const onContextLost = (e) => {
  e.preventDefault()
  endDrag()
  grabbable.value = false
  stop()
}

const onContextRestored = () => {
  if (!init()) return
  resize()
  sync()
}

const onMotionChange = (e) => (reducedMotion = e.matches)

// Setting up WebGL (compiling shaders, uploading ten slide textures) is heavy,
// and the band only sweeps in once the headline has settled anyway, so it
// waits until the page has loaded and the main thread is idle rather than
// competing with the first render and hydration.
const boot = () => {
  idleHandle = 0
  const el = canvas.value
  if (!el || gl) return
  pixelScale = Math.min(window.devicePixelRatio || 1, 2)
  if (!init()) return
  readyTimer = setTimeout(reveal, 1500)
  // Arriving part-way down the page shows the band as far as it should be.
  scroll = props.progress
  resize()

  el.addEventListener("webglcontextlost", onContextLost)
  el.addEventListener("webglcontextrestored", onContextRestored)
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(el)
  if (props.clearTo) resizeObserver.observe(props.clearTo)
  // The headline gets wider once its web font arrives.
  document.fonts?.ready.then(() => gl && layout())
  sync()
}

onMounted(() => {
  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
  reducedMotion = motionQuery.matches
  motionQuery.addEventListener("change", onMotionChange)
  document.addEventListener("visibilitychange", sync)

  // The text block's ref is filled in after the first render, so watch for it.
  watch(
    () => props.clearTo,
    (text, old) => {
      if (!gl) return
      if (old) resizeObserver.unobserve(old)
      if (text) resizeObserver.observe(text)
      layout()
    }
  )
  watch(() => props.covered, sync)
  watch(
    () => props.held,
    () => {
      if (loaded) reveal()
      sync()
    }
  )
  intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  intersectionObserver.observe(canvas.value)

  const schedule = () => {
    idleHandle =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(boot, { timeout: 1200 })
        : setTimeout(boot, 300)
  }
  if (document.readyState === "complete") schedule()
  else window.addEventListener("load", schedule, { once: true })
})

onBeforeUnmount(() => {
  const el = canvas.value
  if (idleHandle && "cancelIdleCallback" in window) window.cancelIdleCallback(idleHandle)
  else clearTimeout(idleHandle)
  endDrag()
  stop()
  clearTimeout(readyTimer)
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  motionQuery?.removeEventListener("change", onMotionChange)
  document.removeEventListener("visibilitychange", sync)
  el.removeEventListener("webglcontextlost", onContextLost)
  el.removeEventListener("webglcontextrestored", onContextRestored)
  gl?.getExtension("WEBGL_lose_context")?.loseContext()
  gl = null
})
</script>

<style scoped>
.hero-slide-wall {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease; /* short, so the fast twirl-in shows at full strength */
}
.hero-slide-wall.ready {
  opacity: 1;
  pointer-events: auto;
}
.hero-slide-wall.grabbable {
  cursor: grab;
}
.hero-slide-wall.dragging {
  cursor: grabbing;
}
</style>
