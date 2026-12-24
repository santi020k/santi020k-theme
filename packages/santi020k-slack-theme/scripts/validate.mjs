import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { contrastRatio } from '../../../scripts/lib/color-contrast.mjs'

for (const appearance of ['dark', 'light']) {
  const root = resolve(import.meta.dirname, '..', 'themes')
  const theme = JSON.parse(readFileSync(resolve(root, `santi020k-${appearance}.json`), 'utf8'))
  const legacy = readFileSync(resolve(root, `santi020k-${appearance}.legacy.txt`), 'utf8')
    .trim()
    .split(',')

  if (theme.appearance !== appearance || legacy.length !== 8 || theme.legacy.join(',') !== legacy.join(',')) {
    throw new Error(`Slack ${appearance} theme has invalid metadata or legacy color count.`)
  }

  for (const color of [...legacy, ...Object.values(theme.roles)]) {
    if (!/^#[\dA-F]{6}$/i.test(color)) throw new Error(`Invalid Slack color: ${color}`)
  }

  const { canvas, sidebar, sidebarHover, activeItem, activeItemText, mention } = theme.roles

  for (const background of [canvas, sidebar, sidebarHover]) {
    for (const role of ['primaryText', 'secondaryText', 'link', 'activeItem', 'focus', 'online', 'mention']) {
      const minimum = ['primaryText', 'secondaryText', 'link'].includes(role) ? 4.5 : 3

      if (contrastRatio(theme.roles[role], background) < minimum) {
        throw new Error(`Slack ${appearance} ${role} must meet ${minimum}:1 contrast on ${background}.`)
      }
    }
  }

  if (contrastRatio(activeItemText, activeItem) < 4.5 || contrastRatio('#ffffff', mention) < 4.5) {
    throw new Error(`Slack ${appearance} active item and badge text must meet 4.5:1 contrast.`)
  }
}

console.log('✓ Slack dark and light themes validated.')
