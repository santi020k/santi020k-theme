import { resolve } from 'node:path'

import sharp from 'sharp'

// Layouts are composed independently. Positions are fractions of the frame, distances
// are in units of the shorter side. Identical geometry keeps the paired HEIC still.
const layouts = {
  desktop: { width: 3840, height: 2160, sun: [0.6, 0.615, 0.132], fan: [0.71, 1.16, 1.11, -0.04] },
  mobile: { width: 1179, height: 2556, sun: [0.5, 0.649, 0.183], fan: [0.81, 1.05, 1.28, 0.32] },
  wide: { width: 2160, height: 720, sun: [0.65, 0.645, 0.167], fan: [0.665, 1.22, 1.13, -0.21] },
  square: { width: 1200, height: 1200, sun: [0.5, 0.616, 0.155], fan: [0.72, 1.14, 1.06, 0.12] }
}

const clamp = value => Math.max(0, Math.min(1, value))
const blend = (a, b, amount) => a + (b - a) * clamp(amount)
const bell = value => Math.exp(-value * value)

// Reproducible value noise. Sample the same terrain on both sides of the shoreline.
const hash = n => {
  const bits = Math.imul(n ^ (n >>> 16), 0x45d9f3b)

  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296 - 0.5
}

const noise = x => {
  const i = Math.floor(x)
  const t = x - i

  return blend(hash(Math.imul(i, 237631)), hash(Math.imul(i + 1, 237631)), t * t * (3 - 2 * t))
}

const ridge = (x, layer) => {
  let height = 0
  let frequency = 4

  for (let i = 0; i < 10; i++) {
    height += noise(x * frequency + layer * 541 + 23 * i) / frequency ** 0.92

    frequency *= 2.13
  }

  return height
}

const echo = ({ sun: [center, horizon, radius] }, dark, width, height) => {
  const scale = Math.min(width, height)
  const haze = dark ? 0.64 : 0.045
  const tint = dark ? 0.46 : 0.07
  const fogDensity = dark ? 45 : 105
  const lake = dark ? 12 : 243
  const sparkle = dark ? 96 : -111

  const mountains = Array.from({ length: width }, (_, column) => {
    const x = (column - width * center) / scale

    return Array.from({ length: 6 }, (_, layer) => {
      const slope = (layer % 2 === 0 ? 1 : -1) * x

      return radius * (1.03 - layer * 0.23) + Math.tanh(slope * 1.8) * (0.174 + 0.014 * layer) + ridge(x, layer) * 0.43
    })
  })

  return (column, row) => {
    const x = (column - width * center) / scale
    const water = (row - horizon * height) / scale
    const ripple = water > 0 ? noise(680 * water + 0.82 * noise(33 * x + row)) + 0.52 * noise(1900 * water + 7 * x) : 0
    const y = Math.abs(water) * (1 + ripple * 0.59)
    const distance = Math.hypot(x, y - 1.24 * radius) / radius
    const halo = bell(distance / 1.96)
    const mist = bell(y / 0.275)
    let gray = dark ? 9 + 117 * mist : 239 + 15 * mist
    let violet = haze * halo
    const disc = ((1 - distance) * radius) / (1 / scale + Math.max(0, water) * 0.36) + 0.5

    gray = blend(gray, dark ? 222 - (88 * y) / radius : 161 - (69 * y) / radius, disc)

    violet = blend(violet, 1, disc)

    for (const [layer, altitude] of mountains[column].entries()) {
      const fog = fogDensity * Math.exp(-y * 12) * (1 - layer / 8)
      const coverage = (altitude - y) / (1 / scale + Math.max(0, water) * 0.53) + 0.5

      gray = blend(gray, (dark ? (84 - 15 * layer) * (0.19 + mist * 0.81) : 208 - 30 * layer) + fog, coverage)

      violet = blend(violet, tint * halo * (1 - layer / 5), coverage)
    }

    if (water > 0) {
      const reflection = bell(x / (0.044 + water * 0.26)) * Math.exp(-water * 5)
      const shimmer = reflection * (0.75 + 1.74 * ripple)

      gray = blend(gray, lake, 0.28 + water * 1.9) + sparkle * shimmer + ripple * 7

      violet = violet * Math.max(0, 0.66 - water) + shimmer
    }

    return [gray + violet * 57, gray + violet * 7, gray + violet * 166]
  }
}

// Twist a fan of folded sheets. The angular coordinate controls each fold's
// light and shadow, while its radius controls the silhouette and the violet seam.
const pleat = ({ fan: [cx, cy, size, tilt] }, dark, width, height) => {
  const scale = Math.min(width, height) * size

  return (column, row) => {
    const x = (column - width * cx) / scale
    const y = (height * cy - row) / scale
    const r = Math.hypot(x, y)
    const angle = Math.atan2(x, y) - 1.35 * r - tilt
    const fold = (angle + 1.57) * 10
    const blade = Math.floor(fold)
    const t = fold - blade
    const length = 0.92 + blade * 0.024 - 0.00052 * blade ** 2
    const edge = (length - r - 0.02 * (1 - t) ** 2) * scale
    const light = bell((r - 0.67 + 0.007 * blade) / 0.44)
    const bevel = bell((1 - t) * 72)
    const shade = t ** 1.5 + 0.24 * bevel
    const glow = bell((fold + 1.5) * 0.39) * light
    const paper = dark ? 6 + light * (8 + shade * 69) : 227 + shade * 27 - 65 * light * (1 - shade)
    const seam = blade === -2 ? 0.28 + shade * 1.03 : 0
    const violet = (dark ? 0.65 : 0.35) * glow + seam * light
    const stage = dark ? 10 + 5 * light : 247 - 24 * Math.exp(Math.min(0, (edge / scale) * 24))
    const gray = paper + 38 * bell(edge / 1.7) - (dark ? 0 : 155) * violet

    return [61, 8, 165].map(channel => blend(stage, gray + channel * violet, edge + 0.5))
  }
}

const render = async (name, shader, format, layout, mode) => {
  const { width, height } = layout
  // Sample twice in each direction to smooth the sharp paper edges.
  const samples = name === 'pleat' ? 2 : 1
  const color = shader(layout, mode === 'dark', width * samples, height * samples)
  const raw = { width: width * samples, height: height * samples, channels: 3 }
  const pixels = new Uint8ClampedArray(raw.width * raw.height * raw.channels)

  for (let row = 0; row < raw.height; row++) {
    for (let column = 0; column < raw.width; column++) {
      pixels.set(color(column, row), (row * raw.width + column) * 3)
    }
  }

  const base = `${name}-${mode}-${format}.png`

  await sharp(pixels, { raw })
    .resize(width, height)
    .png({ compressionLevel: 9 })
    .toFile(resolve(import.meta.dirname, base))
}

for (const [name, shader] of Object.entries({ pleat, echo })) {
  for (const [format, layout] of Object.entries(layouts)) {
    for (const mode of ['dark', 'light']) {
      await render(name, shader, format, layout, mode)
    }
  }
}
