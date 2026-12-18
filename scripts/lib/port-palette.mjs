import { readFileSync } from 'node:fs'

import { compositeHex, contrastRatio } from './color-contrast.mjs'

const mix = (from, to, amount) =>
  '#' +
  [1, 3, 5]
    .map(offset => {
      const start = Number.parseInt(from.slice(offset, offset + 2), 16)
      const end = Number.parseInt(to.slice(offset, offset + 2), 16)

      return Math.round(start + (end - start) * amount)
        .toString(16)
        .padStart(2, '0')
    })
    .join('')

export const readBaseTheme = appearance => {
  if (!['dark', 'light'].includes(appearance)) throw new Error('Unsupported appearance')

  return JSON.parse(
    readFileSync(
      new URL(`../../packages/santi020k-theme/src/tokens/vscode/base-themes/${appearance}.json`, import.meta.url),
      'utf8'
    )
  )
}

/** Keep native ports on the canonical palette, with opaque, readable selections. */
export const readPortPalette = (appearance, theme = readBaseTheme(appearance)) => {
  const color = (name, canvas) => {
    const value = theme.colors[name]

    if (canvas) return compositeHex(value, canvas)

    if (!/^#[\da-f]{6}$/i.test(value)) throw new Error(`Expected opaque color: ${name}`)

    return value
  }

  const background = color('editor.background')
  const foreground = color('editor.foreground')
  const surface = color('editorWidget.background')
  const currentLine = color('editor.lineHighlightBackground', background)
  const selection = color('editor.selectionBackground')
  const hover = color('button.secondaryHoverBackground')
  const highlight = color('editor.findMatchBackground', background)
  const backgrounds = [background, surface, currentLine, selection, hover, highlight]

  // Retain the hue while bringing faint source colors up to normal-text contrast
  // on native selections, which do not replace syntax foreground colors.
  const ensureContrast = (value, minimum) => {
    if (!/^#[\da-f]{6}$/i.test(value)) throw new Error('Expected opaque syntax color')

    for (let step = 0; step <= 100; step += 1) {
      const candidate = mix(value, foreground, step / 100)

      if (backgrounds.every(bg => contrastRatio(candidate, bg) >= minimum)) return candidate
    }

    throw new Error('Canonical foreground does not meet native port contrast')
  }

  const readable = value => ensureContrast(value, 4.5)

  const syntax = name => {
    const value = theme.semanticTokenColors[name]

    return readable(typeof value === 'string' ? value : value.foreground)
  }

  return {
    background,
    foreground,
    surface,
    currentLine,
    selection,
    hover,
    highlight,
    inactiveSelection: color('editor.inactiveSelectionBackground', background),
    border: color('editorWidget.border'),
    whitespace: ensureContrast(color('editorWhitespace.foreground'), 3),
    muted: readable(color('descriptionForeground')),
    accent: readable(color('textLink.activeForeground')),
    button: color('button.background'),
    buttonHover: color('button.hoverBackground'),
    buttonText: color('button.foreground'),
    comment: syntax('comment'),
    keyword: syntax('keyword'),
    string: syntax('string'),
    number: syntax('number'),
    class: syntax('class'),
    type: syntax('type'),
    function: syntax('function'),
    parameter: syntax('parameter'),
    property: syntax('property'),
    operator: syntax('operator'),
    error: readable(color('terminal.ansiRed')),
    warning: readable(color('terminal.ansiYellow')),
    success: readable(color('terminal.ansiGreen')),
    info: readable(color('terminal.ansiCyan')),
    terminal: [
      'Black',
      'Red',
      'Green',
      'Yellow',
      'Blue',
      'Magenta',
      'Cyan',
      'White',
      'BrightBlack',
      'BrightRed',
      'BrightGreen',
      'BrightYellow',
      'BrightBlue',
      'BrightMagenta',
      'BrightCyan',
      'BrightWhite'
    ].map(name => color(`terminal.ansi${name}`))
  }
}
