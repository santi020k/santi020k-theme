import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { createTerminalPaletteFromVSCodeColors } from '@santi020k/theme'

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

export const palettes = {
  dark: {
    name: 'Santi020k Dark',
    slug: 'dark',
    bold: '#ffffff',
    cursorText: '#070707',
    selection: '#232323',
    selectedText: '#ffffff',
    link: '#b48df7',
    badge: '#5a0fdb',
    ...createTerminalPaletteFromVSCodeColors(dark)
  },
  light: {
    name: 'Santi020k Light',
    slug: 'light',
    bold: '#070707',
    cursorText: '#ffffff',
    selection: '#e9e9e9',
    selectedText: '#070707',
    link: '#6319be',
    badge: '#6319be',
    ...createTerminalPaletteFromVSCodeColors(light)
  }
}
