import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { paletteRoles, readableInk } from '../../apps/website/src/data/palette-roles.ts'

const root = resolve(import.meta.dirname, '../..')
const theme = JSON.parse(readFileSync(resolve(root, 'packages/theme/shiki/santi020k-dark.json'), 'utf8'))

const scopeColor = scope => {
  const rule = theme.tokenColors.find(({ scope: scopes }) =>
    [scopes].flat().some(name => name === scope || name?.startsWith(`${scope}.`))
  )

  if (!rule?.settings.foreground) throw new Error(`The dark theme has no color for ${scope}`)

  return rule.settings.foreground
}

/** Card colors come from the published dark theme, so a card always shows the shipped palette. */
export const palette = {
  background: theme.colors['editor.background'],
  border: theme.colors['panel.border'],
  foreground: theme.colors['editor.foreground'],
  panel: theme.colors['editorWidget.background'],
  accent: theme.colors.focusBorder,
  muted: theme.colors.descriptionForeground,
  tokens: {
    comment: theme.colors.descriptionForeground,
    function: scopeColor('entity.name.function'),
    keyword: scopeColor('keyword'),
    number: scopeColor('constant.numeric'),
    plain: theme.colors['editor.foreground'],
    property: scopeColor('support.type.property-name'),
    string: scopeColor('string'),
    success: theme.colors['terminal.ansiGreen'],
    type: scopeColor('entity.name.type')
  }
}

const logo = readFileSync(resolve(root, 'packages/theme/assets/logos/logo-square.svg'), 'utf8').replace(
  /<svg\b[^>]*>|<\/svg>/gu,
  ''
)

const margin = 64
const strip = { height: 28, y: 602 }
const frame = { height: 450, width: 576, x: 624, y: 152 }
const bar = 48
const codeSize = 23
const lineHeight = 41
// JetBrains Mono advances 0.6em per character, so each token starts on its own column.
const advance = 0.6
const tracking = 0.04
const columnWidth = codeSize * advance

const role = id => {
  const found = paletteRoles.find(item => item.id === id)

  if (!found) throw new Error(`Unknown palette role: ${id}`)

  return found
}

const rect = (x, y, width, height, fill) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`

const drawLogo = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size / 80})">${logo}</g>`

/** The whole palette, dark values over light ones, as it runs above the website footer. */
const drawStrip = width => {
  const column = width / paletteRoles.length
  const half = strip.height / 2

  return paletteRoles
    .map(
      ({ dark, light }, index) =>
        rect(index * column, strip.y, column, half, dark) + rect(index * column, strip.y + half, column, half, light)
    )
    .join('')
}

const drawToken = (text, colors, value, token, column, line) => {
  const color = colors[token]

  if (!color) throw new Error(`Unknown token role: ${token}`)

  return text(value, {
    code: true,
    color,
    size: codeSize,
    weight: 400,
    x: frame.x + 66 + column * columnWidth,
    y: frame.y + bar + 50 + line * lineHeight
  })
}

/** Each sample line lists [text, role] pairs. Leading spaces position a token on its column. */
const drawSample = ({ colors, file, lines }, text) => {
  const code = lines.map((line, index) => {
    let column = 0
    let drawn = text(String(index + 1), {
      align: 'right',
      code: true,
      color: theme.colors['editorLineNumber.foreground'],
      size: 17,
      weight: 400,
      x: frame.x + 42,
      y: frame.y + bar + 49 + index * lineHeight
    })

    for (const [value, token] of line) {
      const indent = value.length - value.trimStart().length

      if (value.trim()) drawn += drawToken(text, colors, value.trim(), token, column + indent, index)

      column += value.length
    }

    return drawn
  })

  return `
    <rect x="${frame.x}" y="${frame.y}" width="${frame.width}" height="${frame.height}" fill="${palette.background}"/>
    <rect x="${frame.x}" y="${frame.y}" width="${frame.width}" height="${bar}" fill="${palette.panel}"/>
    <path d="M${frame.x} ${frame.y + bar}H1200" stroke="${palette.border}" stroke-width="2"/>
    ${text(file, { code: true, color: palette.muted, size: 17, weight: 400, x: frame.x + 28, y: frame.y + bar / 2 + 6 })}
    ${code.join('')}`
}

/** `width` sets the zoom in card units; `x` and `y` move the crop from the top left of the image. */
const drawImage = (href, { width, x = 0, y = 0 }) =>
  `<image href="${href}" x="${frame.x - x}" y="${frame.y - y}" width="${width}" height="${width * 4}" preserveAspectRatio="xMinYMin meet"/>`

/** Every role with its name and both values, for the visual guide. */
const drawChart = text => {
  const columns = 4
  const width = frame.width / columns
  const height = frame.height / (paletteRoles.length / columns)

  return paletteRoles
    .map(({ dark, name }, index) => {
      const x = frame.x + (index % columns) * width
      const y = frame.y + Math.floor(index / columns) * height
      const color = readableInk(dark)

      return `${rect(x, y, width, height, dark)}
        ${text(name, { color, size: 21, weight: 600, x: x + 16, y: y + height - 44 })}
        ${text(dark, { code: true, color, size: 18, weight: 400, x: x + 16, y: y + height - 18 })}`
    })
    .join('')
}

const drawArtwork = ({ data, escape: escapeXml, image, text }) => {
  if (image) return drawImage(escapeXml(image), data.crop)

  return data.sample ? drawSample(data.sample, text) : drawChart(text)
}

/** A monospaced space is a full column wide, so words are set apart and drawn closer, as on the site. */
const drawTitleLine = (text, line, { color, size, x, y }) => {
  const step = size * (advance - tracking)
  let start = x

  return line
    .split(' ')
    .map(word => {
      const drawn = text(word, { code: true, color, letterSpacing: -size * tracking, size, weight: 700, x: start, y })

      start += word.length * step + size * 0.32

      return drawn
    })
    .join('')
}

/** A page on its palette color: the name, one sentence, and the real thing running off the edge. */
export const themeLayout = {
  footer: false,
  header: false,
  pattern: 'none',
  render: context => {
    const { data, height, text, width, wrap } = context
    const field = role(data.role).dark
    const color = readableInk(field)
    // Short names stay on one line; anything longer gives each word its own.
    const lines = data.title.length > 7 ? data.title.split(' ') : [data.title]
    const longest = Math.max(...lines.map(line => line.length))
    const measure = frame.x - margin - 40
    const size = Math.min(lines.length > 1 ? 104 : 128, Math.floor(measure / (longest * (advance - tracking))))
    const copy = { maximumLines: 3, maximumWidth: measure, size: 30, weight: 500 }
    const description = wrap(data.description, { ...copy, balance: true })

    return `
      ${rect(0, 0, width, height, field)}
      <defs><clipPath id="artwork"><path d="M${frame.x} ${frame.y}H${width}V${strip.y}H${frame.x}Z"/></clipPath></defs>
      <g clip-path="url(#artwork)">${drawArtwork(context)}</g>
      <path d="M${width} ${frame.y}H${frame.x}V${strip.y}" fill="none" stroke="${palette.border}" stroke-width="2"/>
      ${drawLogo(margin, 48, 48)}
      ${text('santi020k themes', { color, letterSpacing: -0.6, size: 29, weight: 700, x: margin + 64, y: 82 })}
      ${text('theme.santi020k.com', { align: 'right', color, size: 25, weight: 500, x: width - margin, y: 81 })}
      ${lines
        .map((line, index) =>
          drawTitleLine(text, line, {
            color,
            size,
            x: margin - size * 0.05,
            y: frame.y + size * 0.73 + index * size * 1.02
          })
        )
        .join('')}
      ${description
        .map((line, index) =>
          text(line, {
            color,
            size: copy.size,
            weight: copy.weight,
            x: margin,
            y: 562 - (description.length - 1 - index) * 40
          })
        )
        .join('')}
      ${drawStrip(width)}`
  }
}

/** The home page card repeats the headline: one letter per chip, one column per palette role. */
export const chartLayout = {
  footer: false,
  header: false,
  pattern: 'none',
  render: ({ data, height, text, width, wrap }) => {
    const column = width / paletteRoles.length
    const row = 218
    const size = 146
    const rows = data.lines.map((line, rowIndex) =>
      paletteRoles
        .map((item, index) => {
          const fill = rowIndex === 0 ? item.dark : item.light
          const letter = line[index]?.trim()
          const x = index * column
          const y = rowIndex * row

          return (
            rect(x, y, column, row, fill) +
            (letter
              ? text(letter, {
                  align: 'center',
                  code: true,
                  color: readableInk(fill),
                  size,
                  weight: 600,
                  x: x + column / 2,
                  y: y + row / 2 + size * 0.34
                })
              : '')
          )
        })
        .join('')
    )
    const color = role('canvas').light
    const description = wrap(data.description, {
      balance: true,
      maximumLines: 2,
      maximumWidth: 520,
      size: 28,
      weight: 500
    })

    return `
      ${rect(0, 0, width, height, role('canvas').dark)}
      ${rows.join('')}
      ${drawLogo(48, 500, 68)}
      ${text('santi020k themes', { color, letterSpacing: -1, size: 42, weight: 700, x: 138, y: 549 })}
      ${description
        .map((line, index) => text(line, { color, size: 28, weight: 500, x: 632, y: 526 + index * 40 }))
        .join('')}`
  }
}
