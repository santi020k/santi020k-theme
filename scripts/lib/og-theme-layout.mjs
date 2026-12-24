import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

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

const frame = { height: 470, radius: 18, width: 640, x: 624, y: 168 }
const bar = 48
const codeSize = 23
const lineHeight = 41
// JetBrains Mono advances 0.6em per character, so each token starts on its own column.
const columnWidth = codeSize * 0.6

const clip = `
  <clipPath id="preview">
    <path d="M${frame.x + frame.radius} ${frame.y}H1200V630H${frame.x}V${frame.y + frame.radius}a${frame.radius} ${frame.radius} 0 0 1 ${frame.radius} -${frame.radius}Z"/>
  </clipPath>`

const outline = `
  <path d="M1201 ${frame.y}H${frame.x + frame.radius}a${frame.radius} ${frame.radius} 0 0 0 -${frame.radius} ${frame.radius}V631" fill="none" stroke="${palette.border}" stroke-width="2"/>`

const drawToken = (text, colors, value, role, column, line) => {
  const color = colors[role]

  if (!color) throw new Error(`Unknown token role: ${role}`)

  return text(value, {
    code: true,
    color,
    size: codeSize,
    weight: 400,
    x: frame.x + 82 + column * columnWidth,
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
      x: frame.x + 52,
      y: frame.y + bar + 49 + index * lineHeight
    })

    for (const [value, role] of line) {
      const indent = value.length - value.trimStart().length

      if (value.trim()) drawn += drawToken(text, colors, value.trim(), role, column + indent, index)

      column += value.length
    }

    return drawn
  })

  return `
    <rect x="${frame.x}" y="${frame.y}" width="${frame.width}" height="${frame.height}" fill="${palette.background}"/>
    <rect x="${frame.x}" y="${frame.y}" width="${frame.width}" height="${bar}" fill="${palette.panel}"/>
    <path d="M${frame.x} ${frame.y + bar}H1200" stroke="${palette.border}" stroke-width="2"/>
    <circle cx="${frame.x + 28}" cy="${frame.y + bar / 2}" r="5" fill="${palette.accent}"/>
    ${text(file, { code: true, color: palette.muted, size: 17, weight: 400, x: frame.x + 46, y: frame.y + bar / 2 + 6 })}
    ${code.join('')}`
}

/** `width` sets the zoom in card units; `x` and `y` move the crop from the top left of the image. */
const drawImage = (href, { width, x = 0, y = 0 }) =>
  `<image href="${href}" x="${frame.x - x}" y="${frame.y - y}" width="${width}" height="${width * 4}" preserveAspectRatio="xMinYMin meet"/>`

/** Copy on the left; a real screenshot, wallpaper or code sample running off the right edge. */
export const themeLayout = {
  footer: false,
  pattern: 'none',
  render: ({ copy, data, escape: escapeXml, height, image, text, theme: colors, width }) => `
    <defs>${clip}</defs>
    <rect width="${width}" height="${height}" fill="${colors.background}"/>
    <g clip-path="url(#preview)">${image ? drawImage(escapeXml(image), data.crop) : drawSample(data.sample, text)}</g>
    ${outline}
    ${copy({ bottom: 566, sizes: [76, 68, 60, 54], top: 168, width: 500, x: 72 })}`
}
