/**
 * One-time v4 Monochrome migration of the hand-authored palette sources.
 *
 * Usage: node scripts/migrate-monochrome-palette.mjs [--check]
 *
 * Rewrites violet-tinted neutrals to true neutrals (see `scripts/lib/monochrome-palette.mjs`) in
 * every palette source that is not generated from the VS Code base themes. Running it again is a
 * no-op, because migrated colors are already neutral. `--check` exits non-zero when a source
 * still holds a tinted neutral, so the v4 palette cannot silently drift back. It guards the
 * hand-authored sources listed below; Zed, Obsidian, Neovim, Chrome, and terminal outputs are
 * generated from the VS Code base themes and are checked by their own validators.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { classify, toMonochrome } from './lib/monochrome-palette.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const check = process.argv.includes('--check')
const hexPattern = /#[\da-f]{6}(?:[\da-f]{2})?\b/gi
const shortHexPattern = /#([\da-f])([\da-f])([\da-f])\b(?![\da-f])/gi
const bareHexPattern = /(value=")([\da-f]{6})(")/gi
const hslPattern = /\b(\d{1,3}(?:\.\d+)?) (\d{1,3}(?:\.\d+)?)% (\d{1,3}(?:\.\d+)?)%/g

const hslToHex = (h, s, l) => {
  const saturation = s / 100
  const lightness = l / 100
  const k = n => (n + h / 30) % 12
  const a = saturation * Math.min(lightness, 1 - lightness)
  const channel = n => lightness - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))

  return `#${[0, 8, 4].map(n => Math.round(channel(n) * 255).toString(16).padStart(2, '0')).join('')}`
}

const hexToHsl = hex => {
  const [r, g, b] = [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)

  // Migrated colors are neutral grays, so only lightness carries information.
  return `0 0% ${Math.round((max + min) / 2 * 100)}%`
}

let tintedLeft = 0
let changed = 0

/** Map every color in one chunk of text that belongs to a single appearance. */
const mapChunk = (text, appearance, { hsl = false } = {}) => {
  let output = text.replace(hexPattern, match => {
    const next = toMonochrome(match, appearance)

    if (classify(match.slice(0, 7)) === 'tinted') tintedLeft += 1

    return next
  })

  output = output.replace(shortHexPattern, (match, r, g, b) => {
    const hex = `#${r}${r}${g}${g}${b}${b}`

    if (classify(hex) !== 'tinted') return match

    tintedLeft += 1

    return toMonochrome(hex, appearance)
  })

  output = output.replace(bareHexPattern, (_, open, value, close) => {
    const hex = `#${value}`

    if (classify(hex) === 'tinted') tintedLeft += 1

    return `${open}${toMonochrome(hex, appearance).slice(1).toUpperCase()}${close}`
  })

  if (hsl) {
    output = output.replace(hslPattern, (match, h, s, l) => {
      const hex = hslToHex(Number(h), Number(s), Number(l))
      const kind = classify(hex)

      if (kind !== 'tinted' && kind !== 'neutral') return match

      if (kind === 'tinted') tintedLeft += 1

      return hexToHsl(toMonochrome(hex, appearance))
    })
  }

  return output
}

/** Split CSS into blocks and pick each block's appearance from its selector. */
const mapCss = (text, defaultAppearance) => {
  let appearance = defaultAppearance

  return text.split(/(?<=\n)/).map(line => {
    if (/\{\s*$/.test(line) || /^[^\s].*,\s*$/.test(line)) {
      if (/dark/i.test(line)) appearance = 'dark'
      else if (/light/i.test(line)) appearance = 'light'
      else if (/^:root\s*[,{]/.test(line)) appearance = defaultAppearance
    }

    return mapChunk(line, appearance, { hsl: true })
  }).join('')
}

/** Palettes listed as dark first, then light, marked by `appearance: 'light'`. */
const mapAppearanceList = text => {
  const marker = text.search(/appearance: ['"]light['"]/)

  if (marker === -1) throw new Error('Expected a light appearance marker')

  const start = text.lastIndexOf('{', marker)

  return mapChunk(text.slice(0, start), 'dark') + mapChunk(text.slice(start), 'light')
}

/** JSON token data keyed by `light`, `dark`, `lightContrast`, and `darkContrast`. */
const mapKeyedJson = text => text.replace(/("(light|dark)(?:Contrast)?":\s*")([^"]+)(")/g,
  (_, open, appearance, value, close) => `${open}${mapChunk(value, appearance, { hsl: true })}${close}`)

/** A `marker` line followed by one dark palette line and then one light palette line. */
const mapDarkLightAfter = marker => text => {
  const lines = text.split(/(?<=\n)/)
  const index = lines.findIndex(line => line.includes(marker))

  if (index === -1 || index + 2 >= lines.length) throw new Error(`Expected ${marker}`)

  lines[index + 1] = mapChunk(lines[index + 1], 'dark')

  lines[index + 2] = mapChunk(lines[index + 2], 'light')

  return lines.join('')
}

/** Map a dark/light pair written as `variant === 'light' ? '<light>' : '<dark>'`. */
const mapTernary = text => text.replace(/(=== 'light' \? ')(#[\da-f]{6})(' : ')(#[\da-f]{6})/gi,
  (_, open, light, middle, dark) => `${open}${toMonochrome(light, 'light')}${middle}${toMonochrome(dark, 'dark')}`)

/** An object literal with a `dark` entry followed by a `light` entry. */
const mapDarkThenLight = marker => text => {
  const split = text.indexOf(marker)

  if (split === -1) throw new Error(`Expected ${marker}`)

  return mapChunk(text.slice(0, split), 'dark') + mapChunk(text.slice(split), 'light')
}

const dark = text => mapChunk(text, 'dark')
const light = text => mapChunk(text, 'light')

const sources = [
  ['packages/santi020k-theme/src/tokens/vscode/base-themes/dark.json', text => mapChunk(text, 'dark')],
  ['packages/santi020k-theme/src/tokens/vscode/base-themes/hc-dark.json', text => mapChunk(text, 'dark')],
  ['packages/santi020k-theme/src/tokens/vscode/base-themes/light.json', text => mapChunk(text, 'light')],
  ['packages/santi020k-raycast-theme/palettes.mjs', mapAppearanceList],
  ['packages/santi020k-slack-theme/palettes.mjs', mapAppearanceList],
  ['packages/santi020k-xcode-theme/palettes.mjs', mapAppearanceList],
  ['packages/santi020k-codex-theme/themes/santi020k-dark.codex-theme.json', text => mapChunk(text, 'dark')],
  ['packages/santi020k-codex-theme/themes/santi020k-light.codex-theme.json', text => mapChunk(text, 'light')],
  ['packages/santi020k-jetbrains-theme/src/main/resources/themes/santi020k-dark.theme.json', text => mapChunk(text, 'dark')],
  ['packages/santi020k-jetbrains-theme/src/main/resources/themes/santi020k-light.theme.json', text => mapChunk(text, 'light')],
  ['packages/santi020k-jetbrains-theme/src/main/resources/themes/Santi020kDark.xml', text => mapChunk(text, 'dark')],
  ['packages/santi020k-jetbrains-theme/src/main/resources/themes/Santi020kLight.xml', text => mapChunk(text, 'light')],
  ['packages/theme/site.css', text => mapCss(text, 'dark')],
  ['packages/theme/tokens/tokens.css', text => mapCss(text, 'light')],
  ['packages/theme/tokens/tokens.json', mapKeyedJson],
  ['packages/theme-core/site.js', text => text
    .replace(/(DARK_BACKGROUND = ')(#[\da-f]{6})/i, (_, open, hex) => open + toMonochrome(hex, 'dark'))
    .replace(/(LIGHT_BACKGROUND = ')(#[\da-f]{6})/i, (_, open, hex) => open + toMonochrome(hex, 'light'))],
  ['packages/theme-core/site.d.ts', text => text
    .replace(/(DARK_BACKGROUND: ')(#[\da-f]{6})/i, (_, open, hex) => open + toMonochrome(hex, 'dark'))
    .replace(/(LIGHT_BACKGROUND: ')(#[\da-f]{6})/i, (_, open, hex) => open + toMonochrome(hex, 'light'))],
  ['packages/theme/index.js', mapTernary],
  ['packages/theme/assets/logos/logo-santi020k-dark.svg', dark],
  ['packages/theme/assets/logos/logo-santi020k.svg', light],
  ['packages/theme/assets/chrome/images/theme_ntp_background.svg', dark],
  ['packages/theme/assets/chrome/images/theme_ntp_background_light.svg', light],
  ['packages/santi020k-theme/package.json', dark],
  ['packages/santi020k-theme/scripts/generate-hc-light.mjs', light],
  ['packages/santi020k-chrome-theme/scripts/generate-store-assets.mjs', dark],
  ['packages/santi020k-chrome-theme/scripts/generate-store-assets-light.mjs', light],
  ['packages/santi020k-chrome-theme/scripts/generate-ntp-image.mjs', dark],
  ['packages/santi020k-chrome-theme/scripts/generate-ntp-image-light.mjs', light],
  ['packages/santi020k-chrome-theme/incognito-screenshot.svg', dark],
  ['packages/santi020k-terminal-theme/palettes.mjs', mapDarkThenLight('\n  light: {')],
  ['packages/santi020k-terminal-theme/scripts/build.mjs', mapDarkLightAfter('const colors = dark ?')],
  ['packages/santi020k-terminal-theme/scripts/preview-assets.mjs', mapDarkLightAfter('Object.entries(dark ?')],
  ['scripts/generate-og-images.mjs', dark],
  ['docs/assets/readme/hero-dark.svg', dark],
  ['docs/assets/readme/hero-light.svg', light],
  ['docs/assets/readme/workspace-dark.svg', dark],
  ['docs/assets/readme/workspace-light.svg', light]
]

for (const [relative, migrate] of sources) {
  const path = `${root}${relative}`
  const before = readFileSync(path, 'utf8')

  if (check) {
    const leftBefore = tintedLeft

    migrate(before)

    if (tintedLeft > leftBefore) console.error(`Tinted neutrals remain in ${relative}`)

    continue
  }

  const after = migrate(before)

  if (after !== before) {
    writeFileSync(path, after)

    changed += 1

    console.log(`Migrated ${relative}`)
  }
}

if (check && tintedLeft > 0) {
  console.error(`${tintedLeft} tinted neutral colors remain; run node scripts/migrate-monochrome-palette.mjs`)

  process.exit(1)
}

if (!check) console.log(`Migrated ${changed} palette sources to the v4 Monochrome neutrals`)
