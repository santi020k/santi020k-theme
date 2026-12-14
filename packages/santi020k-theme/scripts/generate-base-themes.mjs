import { readFileSync } from 'node:fs'

import { writeFileAtomicSync } from './atomic-write.mjs'
import { fromExtensionPackage } from './paths.mjs'
import { sourceThemeVariants } from './variants.mjs'

for (const { mode, path } of sourceThemeVariants) {
  const source = fromExtensionPackage(`src/tokens/vscode/base-themes/${mode}.json`)
  const target = fromExtensionPackage(path)
  const theme = JSON.parse(readFileSync(source, 'utf8'))

  writeFileAtomicSync(target, `${JSON.stringify(theme, null, 2)}\n`)

  console.log(`Generated ${target}`)
}
