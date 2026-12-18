import { readFileSync } from 'node:fs'

import { writeFileAtomicSync } from './atomic-write.mjs'
import { formatTheme } from './format-themes.mjs'
import { fromExtensionPackage } from './paths.mjs'

const baseThemeSources = [
  {
    source: fromExtensionPackage('src/tokens/vscode/base-themes/dark.json'),
    target: fromExtensionPackage('themes/santi020k-dark-color-theme.json')
  },
  {
    source: fromExtensionPackage('src/tokens/vscode/base-themes/light.json'),
    target: fromExtensionPackage('themes/santi020k-light-color-theme.json')
  },
  {
    source: fromExtensionPackage('src/tokens/vscode/base-themes/hc-dark.json'),
    target: fromExtensionPackage('themes/santi020k-hc-dark-color-theme.json')
  }
]

for (const { source, target } of baseThemeSources) {
  // Shiki and the styled variants can read this file as soon as it appears.
  writeFileAtomicSync(target, formatTheme(readFileSync(source, 'utf8')))

  console.log(`Generated ${target}`)
}
