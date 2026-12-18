import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { contrastRatio } from '../../../scripts/lib/color-contrast.mjs'

const requiredColors = [
  'background',
  'backgroundSecondary',
  'text',
  'selection',
  'loader',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
  'magenta'
]

for (const appearance of ['dark', 'light']) {
  const root = resolve(import.meta.dirname, '..', 'themes')
  const theme = JSON.parse(readFileSync(resolve(root, `santi020k-${appearance}.json`), 'utf8'))
  const importUrl = readFileSync(resolve(root, `santi020k-${appearance}.url.txt`), 'utf8').trim()

  if (theme.appearance !== appearance || theme.version !== '1') {
    throw new Error(`Invalid Raycast ${appearance} metadata.`)
  }

  for (const color of requiredColors) {
    if (!/^#[\dA-F]{6}$/i.test(theme.colors[color])) {
      throw new Error(`Invalid Raycast ${appearance} color: ${color}`)
    }
  }

  const { background, backgroundSecondary, text, selection } = theme.colors

  for (const surface of [background, backgroundSecondary]) {
    if (contrastRatio(selection, surface) < 3) {
      throw new Error(`Raycast ${appearance} selection must stand out against ${surface} at 3:1.`)
    }

    for (const key of ['text', 'loader', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'magenta']) {
      if (contrastRatio(theme.colors[key], surface) < 4.5) {
        throw new Error(`Raycast ${appearance} ${key} must meet 4.5:1 contrast on ${surface}.`)
      }
    }
  }

  if (contrastRatio(text, selection) < 4.5) {
    throw new Error(`Raycast ${appearance} selected text must meet 4.5:1 contrast.`)
  }

  const parsedUrl = new URL(importUrl)

  if (parsedUrl.protocol !== 'raycast:' || parsedUrl.hostname !== 'theme') {
    throw new Error(`Raycast ${appearance} import URL is invalid.`)
  }

  if (parsedUrl.searchParams.get('colors') !== requiredColors.map(key => theme.colors[key]).join(',')) {
    throw new Error(`Raycast ${appearance} import URL must match the exported colors in Theme Studio order.`)
  }
}

console.log('✓ Raycast dark and light themes validated.')
