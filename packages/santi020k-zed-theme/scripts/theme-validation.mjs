import { compositeHex, contrastRatio } from '../../../scripts/lib/color-contrast.mjs'

const hexColorPattern = /^#(?:[\da-f]{6}|[\da-f]{8})$/i

const validateStyleColors = entry => {
  for (const [key, value] of Object.entries(entry.style)) {
    if (['background.appearance', 'accents', 'players', 'syntax'].includes(key)) continue

    if (value !== null && (typeof value !== 'string' || !hexColorPattern.test(value))) {
      throw new Error(`Invalid Zed color for ${entry.name}: ${key}`)
    }
  }
}

const validateSyntax = entry => {
  for (const key of [
    'comment',
    'comment.doc',
    'function',
    'keyword',
    'punctuation.bracket',
    'string',
    'type',
    'variable'
  ]) {
    if (!(key in entry.style.syntax)) throw new Error(`Missing required syntax key for ${entry.name}: ${key}`)
  }

  for (const [key, style] of Object.entries(entry.style.syntax)) {
    for (const color of [style.color, style.background_color]) {
      if (color !== null && color !== undefined && !hexColorPattern.test(color)) {
        throw new Error(`Invalid Zed syntax color for ${entry.name}: ${key}`)
      }
    }
  }
}

const validateTerminalContrast = (style, check) => {
  const terminal = style['terminal.background']

  for (const [role, color] of Object.entries(style)) {
    if (role.startsWith('terminal.ansi.') && role !== 'terminal.ansi.background') check(role, color, terminal)
  }

  for (const role of ['terminal.foreground', 'terminal.dim_foreground', 'terminal.bright_foreground']) {
    check(role, style[role], terminal)
  }
}

const validateContrast = ({ name, style }) => {
  const player = style.players?.[0]

  for (const key of ['cursor', 'background', 'selection']) {
    if (!hexColorPattern.test(player?.[key])) throw new Error(`Missing or invalid local player ${key} for ${name}.`)
  }

  const canvas = style['editor.background']
  const line = compositeHex(style['editor.active_line.background'], canvas)

  const check = (label, foreground, background, minimum = 4.5) => {
    const ratio = contrastRatio(foreground, background, canvas)

    if (ratio < minimum) throw new Error(`${name} ${label} is ${ratio.toFixed(2)}:1, expected ${minimum}:1.`)
  }

  // Zed keeps token colors when selected, so the fill and the ink need separate checks.
  check('selection on canvas', player.selection, canvas, 2)

  check('selection on active line', player.selection, line, 1.8)

  check('cursor', player.cursor, line, 3)

  check('cursor on selection', player.cursor, player.selection, 3)

  check('keyboard focus', style['border.focused'], style['surface.background'], 3)

  validateTerminalContrast(style, check)

  for (const key of ['element.selected', 'ghost_element.selected']) {
    check(key, style[key], style['surface.background'], 1.8)

    for (const role of [
      'text',
      'text.accent',
      'text.muted',
      'error',
      'warning',
      'success',
      'info',
      'modified',
      'renamed'
    ]) {
      check(`${role} on ${key}`, style[role], style[key])
    }
  }

  const backgrounds = {
    canvas,
    line,
    selection: player.selection,
    search: style['search.match_background'],
    read: style['editor.document_highlight.read_background'],
    write: style['editor.document_highlight.write_background']
  }

  for (const [state, background] of Object.entries(backgrounds)) {
    check(`editor text on ${state}`, style['editor.foreground'], background)

    for (const [key, token] of Object.entries(style.syntax)) {
      if (token.color) check(`${key} on ${state}`, token.color, background)
    }
  }
}

export const validateZedTheme = entry => {
  if (!entry.name || !['dark', 'light'].includes(entry.appearance) || !entry.style) {
    throw new Error('Each Zed theme must include a name, dark/light appearance, and style.')
  }

  const requiredStyleKeys = [
    'background',
    'border',
    'editor.background',
    'editor.foreground',
    'surface.background',
    'tab.active_background',
    'tab.inactive_background',
    'terminal.background',
    'terminal.foreground',
    'text',
    'title_bar.background',
    'syntax'
  ]

  for (const key of requiredStyleKeys) {
    if (!(key in entry.style)) throw new Error(`Missing required style key for ${entry.name}: ${key}`)
  }

  // Supported selected-element color is element.selected in the official schema:
  // https://zed.dev/schema/themes/v0.2.0.json
  if ('element_selection_background' in entry.style) {
    throw new Error('Unsupported Zed token element_selection_background; use element.selected.')
  }

  validateStyleColors(entry)

  validateSyntax(entry)

  validateContrast(entry)
}
