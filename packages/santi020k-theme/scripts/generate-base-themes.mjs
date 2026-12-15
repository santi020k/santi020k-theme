import { readFileSync } from 'node:fs'

import { writeFileAtomicSync } from './atomic-write.mjs'
import { formatTheme } from './format-themes.mjs'
import { fromExtensionPackage } from './paths.mjs'
import { sourceThemeVariants } from './variants.mjs'

for (const { mode, path } of sourceThemeVariants) {
  const source = fromExtensionPackage(`src/tokens/vscode/base-themes/${mode}.json`)
  const target = fromExtensionPackage(path)

  // Shiki and the styled variants can read this file as soon as it appears.
  writeFileAtomicSync(target, formatTheme(readFileSync(source, 'utf8')))

  console.log(`Generated ${target}`)
}
