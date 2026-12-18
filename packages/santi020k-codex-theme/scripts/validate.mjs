import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { contrastRatio } from '../../../scripts/lib/color-contrast.mjs'
import { readBaseTheme } from '../../../scripts/lib/port-palette.mjs'

for (const variant of ['dark', 'light']) {
  const file = `santi020k-${variant}.codex-theme.json`
  const { colors } = readBaseTheme(variant)

  const expectedColors = {
    accent: colors.focusBorder,
    ink: colors['editor.foreground'],
    surface: colors['editor.background'],
    diffAdded: colors['terminal.ansiGreen'],
    diffRemoved: colors['terminal.ansiRed'],
    skill: colors['textLink.foreground']
  }

  const themePath = resolve(import.meta.dirname, '..', 'themes', file)
  const preset = JSON.parse(readFileSync(themePath, 'utf8'))
  const { theme } = preset

  if (preset.codeThemeId !== 'codex' || preset.variant !== variant) throw new Error(`${file} has an invalid Codex variant.`)

  const hasStandardSettings = theme.contrast === 45 &&
    theme.opaqueWindows === false &&
    theme.fonts?.code === null &&
    theme.fonts?.ui === null

  if (!hasStandardSettings) {
    throw new Error(`${file} must preserve the standard Codex settings.`)
  }

  for (const [color, expected] of Object.entries(expectedColors)) {
    const actual = theme.semanticColors?.[color] ?? theme[color]

    if (actual !== expected) throw new Error(`Expected ${file} ${color} to be ${expected}.`)

    if (color !== 'surface' && contrastRatio(actual, theme.surface) < 4.5) {
      throw new Error(`${file} ${color} must meet 4.5:1 contrast against the surface.`)
    }
  }
}

console.log('✓ Santi020k light and dark Codex presets validated.')
