import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { contrastRatio } from '../../../scripts/lib/color-contrast.mjs'

const presets = [
  {
    file: 'santi020k-light.codex-theme.json',
    variant: 'light',
    colors: { accent: '#6319be', ink: '#161616', surface: '#ffffff', diffAdded: '#1a732e', diffRemoved: '#c0392b', skill: '#6319be' }
  },
  {
    file: 'santi020k-dark.codex-theme.json',
    variant: 'dark',
    colors: { accent: '#945df4', ink: '#dadada', surface: '#070707', diffAdded: '#7daea3', diffRemoved: '#ea6962', skill: '#9b69f6' }
  }
]

for (const presetDefinition of presets) {
  const themePath = resolve(import.meta.dirname, '..', 'themes', presetDefinition.file)
  const preset = JSON.parse(readFileSync(themePath, 'utf8'))
  const { theme } = preset

  if (preset.codeThemeId !== 'codex' || preset.variant !== presetDefinition.variant) throw new Error(`${presetDefinition.file} has an invalid Codex variant.`)

  const hasStandardSettings = theme.contrast === 45 &&
    theme.opaqueWindows === false &&
    theme.fonts?.code === null &&
    theme.fonts?.ui === null

  if (!hasStandardSettings) {
    throw new Error(`${presetDefinition.file} must preserve the standard Codex settings.`)
  }

  for (const [color, expected] of Object.entries(presetDefinition.colors)) {
    const actual = theme.semanticColors?.[color] ?? theme[color]

    if (actual !== expected) throw new Error(`Expected ${presetDefinition.file} ${color} to be ${expected}.`)

    if (color !== 'surface' && contrastRatio(actual, theme.surface) < 4.5) {
      throw new Error(`${presetDefinition.file} ${color} must meet 4.5:1 contrast against the surface.`)
    }
  }
}

console.log('✓ Santi020k light and dark Codex presets validated.')
