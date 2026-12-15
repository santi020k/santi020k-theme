import { createTerminalPaletteFromVSCodeColors } from '@santi020k/theme'

import { compositeHex } from '../../scripts/lib/color-contrast.mjs'
import { readBaseTheme } from '../../scripts/lib/port-palette.mjs'

const dark = readBaseTheme('dark').colors
const light = readBaseTheme('light').colors

const terminalColors = colors => {
  const base = createTerminalPaletteFromVSCodeColors(colors)

  // Search replaces both cell colors. Keep other hits quieter than the active
  // hit and reserve violet for selections, even on colored command output.
  return {
    ...base,
    bold: colors['terminal.ansiBrightWhite'],
    link: colors['textLink.foreground'],
    badge: colors['badge.background'],
    cursorText: colors['terminalCursor.background'],
    selection: colors['terminal.selectionBackground'],
    selectedText: colors['terminal.selectionForeground'],
    search: compositeHex(`${colors['terminal.ansiYellow']}66`, base.background),
    searchText: base.foreground,
    activeSearch: colors['terminal.ansiBrightYellow'],
    activeSearchText: base.background
  }
}

export const palettes = {
  dark: {
    name: 'Santi020k Dark',
    slug: 'dark',
    prompt: {
      os: '#4b317c',
      directory: '#69479f',
      git: dark['terminal.ansiMagenta'],
      runtime: dark['terminal.ansiCyan'],
      time: dark['button.secondaryBackground'],
      lightText: '#e7e7e7',
      darkText: '#242424'
    },
    ...terminalColors(dark)
  },
  light: {
    name: 'Santi020k Light',
    slug: 'light',
    prompt: {
      os: '#573886',
      directory: '#7555ab',
      git: light['editor.selectionBackground'],
      runtime: '#b4d4cd',
      time: light['button.secondaryBackground'],
      lightText: '#f1f1f1',
      darkText: '#303030'
    },
    ...terminalColors(light)
  }
}
