import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { createTerminalPaletteFromVSCodeColors } from '@santi020k/theme'

import { compositeHex } from '../../scripts/lib/color-contrast.mjs'

const root = resolve(import.meta.dirname, '..')

const parseVSCodeColors = raw => {
  const stripped = raw.replaceAll(/\/\/.*$/gm, '').replaceAll(/\/\*[\s\S]*?\*\//g, '')

  return JSON.parse(stripped).colors
}

const [darkRaw, lightRaw] = await Promise.all([
  readFile(resolve(root, 'santi020k-theme', 'themes', 'santi020k-dark-color-theme.json'), 'utf8'),
  readFile(resolve(root, 'santi020k-theme', 'themes', 'santi020k-light-color-theme.json'), 'utf8')
])

const dark = parseVSCodeColors(darkRaw)
const light = parseVSCodeColors(lightRaw)

const terminalColors = colors => {
  const base = createTerminalPaletteFromVSCodeColors(colors)

  // Search replaces both cell colors. Keep other hits quieter than the active
  // hit and reserve violet for selections, even on colored command output.
  return {
    ...base,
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
    bold: '#ffffff',
    link: '#b48df7',
    badge: '#5a0fdb',
    ...terminalColors(dark)
  },
  light: {
    name: 'Santi020k Light',
    slug: 'light',
    bold: '#070707',
    link: '#6319be',
    badge: '#6319be',
    ...terminalColors(light)
  }
}
