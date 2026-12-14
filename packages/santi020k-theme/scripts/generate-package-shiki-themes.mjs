import { mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { writeFileAtomicSync } from './atomic-write.mjs'
import { fromExtensionPackage, fromRepoRoot } from './paths.mjs'
import { baseThemeVariants } from './variants.mjs'

const stripJsonComments = raw => raw
  .replaceAll(/\/\*[\s\S]*?\*\//g, '')
  .replaceAll(/^\s*\/\/.*$/gm, '')

for (const { mode, path } of baseThemeVariants) {
  const source = fromExtensionPackage(path)
  const target = fromRepoRoot(`packages/theme/shiki/santi020k-${mode}.json`)
  const theme = JSON.parse(stripJsonComments(readFileSync(source, 'utf8')))

  mkdirSync(dirname(target), { recursive: true })

  writeFileAtomicSync(target, `${JSON.stringify(theme, null, 2)}\n`)

  console.log(`Generated ${target}`)
}
