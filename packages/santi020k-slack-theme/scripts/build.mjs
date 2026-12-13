import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { slackThemes } from '../palettes.mjs'

const outputDirectory = resolve(import.meta.dirname, '..', 'themes')

mkdirSync(outputDirectory, { recursive: true })

for (const { appearance, name, roles } of slackThemes) {
  const slug = `santi020k-${appearance}`

  const legacy = [
    roles.canvas,
    roles.sidebar,
    roles.activeItem,
    roles.activeItemText,
    roles.sidebarHover,
    roles.primaryText,
    roles.online,
    roles.mention
  ]

  writeFileSync(
    resolve(outputDirectory, `${slug}.json`),
    `${JSON.stringify({ appearance, name, legacy, roles }, null, 2)}\n`
  )

  writeFileSync(
    resolve(outputDirectory, `${slug}.legacy.txt`),
    `${legacy.join(',')}\n`
  )
}

console.log('✓ Slack themes generated.')
