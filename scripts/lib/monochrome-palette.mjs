/**
 * v4 Monochrome palette migration.
 *
 * The santi020k v6 site keeps color out of the shell: ink on white and whitesmoke, white on
 * near-black, and violet only as the single accent. This module maps a v3 "Sculpted" color to its
 * v4 counterpart:
 *
 * - low-chroma colors in the violet/indigo family (surfaces, lines, ink, comments) become true
 *   neutrals, with lightness re-anchored to the v6 scale (night `#0a0a0a`, paper `#ffffff`);
 * - saturated violet (brand, focus, selection) and every other hue (syntax and status colors)
 *   are kept, so code keeps its distinctions.
 *
 * It is used by `scripts/migrate-monochrome-palette.mjs` to rewrite palette sources once; the
 * sources stay hand-editable afterwards.
 */

const srgbToLinear = channel => {
  const value = channel / 255

  return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

const linearToSrgb = value => {
  const clamped = Math.min(1, Math.max(0, value))
  const encoded = clamped <= 0.003_130_8 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055

  return Math.round(encoded * 255)
}

/** @param {string} hex six-digit hex */
export const hexToOklch = hex => {
  const [r, g, b] = [1, 3, 5].map(offset => srgbToLinear(Number.parseInt(hex.slice(offset, offset + 2), 16)))
  const l = Math.cbrt(0.412_221_470_8 * r + 0.536_332_536_3 * g + 0.051_445_992_9 * b)
  const m = Math.cbrt(0.211_903_498_2 * r + 0.680_699_545_1 * g + 0.107_396_956_6 * b)
  const s = Math.cbrt(0.088_302_461_9 * r + 0.281_718_837_6 * g + 0.629_978_700_5 * b)
  const lightness = 0.210_454_255_3 * l + 0.793_617_785 * m - 0.004_072_046_8 * s
  const a = 1.977_998_495_1 * l - 2.428_592_205 * m + 0.450_593_709_9 * s
  const bb = 0.025_904_037_1 * l + 0.782_771_766_2 * m - 0.808_675_766 * s
  const hue = (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360

  return { l: lightness, c: Math.hypot(a, bb), h: hue }
}

/** Neutral gray with the given OKLab lightness. */
const grayFromLightness = lightness => {
  const channel = linearToSrgb(lightness ** 3)
  const part = channel.toString(16).padStart(2, '0')

  return `#${part}${part}${part}`
}

/**
 * Lightness anchors per appearance: [v3 lightness, v4 lightness]. Values between anchors are
 * interpolated linearly, so the order of surfaces is preserved while the ends land on v6 night and
 * paper.
 */
const anchors = {
  dark: [
    [0, 0],
    [hexToOklch('#110c1d').l, hexToOklch('#0a0a0a').l],
    [hexToOklch('#1c1528').l, hexToOklch('#141414').l],
    [hexToOklch('#494158').l, hexToOklch('#333333').l],
    [1, 1]
  ],
  light: [
    [0, 0],
    [hexToOklch('#302e36').l, hexToOklch('#161616').l],
    [hexToOklch('#d3cde6').l, hexToOklch('#e3e3e3').l],
    [hexToOklch('#f0edf9').l, hexToOklch('#f5f5f5').l],
    [hexToOklch('#f8f6fd').l, 1],
    [1, 1]
  ]
}

const remapLightness = (lightness, appearance) => {
  const points = anchors[appearance]

  for (let index = 1; index < points.length; index += 1) {
    const [x0, y0] = points[index - 1]
    const [x1, y1] = points[index]

    if (lightness <= x1) return x1 === x0 ? y1 : y0 + (lightness - x0) * (y1 - y0) / (x1 - x0)
  }

  return 1
}

/** Violet/indigo family, in OKLCH hue degrees. */
const isVioletFamily = hue => hue >= 280 && hue <= 330
/** Chroma under this reads as a tinted neutral rather than a brand color. */
const NEUTRAL_CHROMA = 0.1

/** @param {string} hex three-, six-, or eight-digit hex */
export const classify = hex => {
  const base = hex.slice(0, 7).toLowerCase()

  // Exact grays are already on the v4 scale; leaving them alone keeps the migration idempotent.
  if (base.slice(1, 3) === base.slice(3, 5) && base.slice(3, 5) === base.slice(5, 7)) return 'neutral'

  const { c, h } = hexToOklch(base)

  if (c < 0.012) return 'tinted'

  if (isVioletFamily(h) && c < NEUTRAL_CHROMA) return 'tinted'

  if (isVioletFamily(h)) return 'brand'

  return 'hue'
}

/**
 * Map one color. Alpha is preserved. `#rgb` is expanded first.
 *
 * @param {string} input
 * @param {'dark' | 'light'} appearance
 */
export const toMonochrome = (input, appearance) => {
  const expanded = input.length === 4 ? `#${[...input.slice(1)].map(part => part + part).join('')}` : input
  const base = expanded.slice(0, 7).toLowerCase()
  const alpha = expanded.slice(7)
  const kind = classify(base)

  if (kind !== 'tinted') return input

  const { l } = hexToOklch(base)
  const mapped = grayFromLightness(remapLightness(l, appearance))
  const result = `${mapped}${alpha}`

  return input === input.toUpperCase() && /[A-F]/.test(input) ? result.toUpperCase() : result
}
