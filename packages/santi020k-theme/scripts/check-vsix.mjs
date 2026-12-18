import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { checkThemeContributions } from './check-theme-contributions.mjs'
import { fromExtensionPackage } from './paths.mjs'
import { themeVariants } from './variants.mjs'

const unzip = args => execFileSync('unzip', args, { encoding: 'utf8' })
const readEntry = (file, entry) => unzip(['-p', file, entry])

export const checkVsix = file => {
  const archive = resolve(file)
  const entries = unzip(['-Z1', archive]).trimEnd().split('\n')

  assert.equal(
    entries.filter(entry => entry === 'extension/package.json').length,
    1,
    'VSIX must contain exactly one package.json'
  )

  const manifest = JSON.parse(readEntry(archive, 'extension/package.json'))

  const paths = entries
    .filter(entry => entry.startsWith('extension/themes/') && entry.endsWith('.json'))
    .map(entry => './' + entry.slice('extension/'.length))

  checkThemeContributions(manifest.contributes?.themes, paths)

  for (const { label, mode, path } of themeVariants) {
    const raw = readEntry(archive, 'extension/' + path.slice(2))
    const theme = JSON.parse(raw.replaceAll(/^\s*\/\/.*$/gm, ''))

    assert.equal(theme.name, label, `${path} must declare the theme name "${label}"`)

    assert.equal(theme.type, mode, `${path} must declare the theme type "${mode}"`)
  }

  return manifest
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { name, version } = JSON.parse(readFileSync(fromExtensionPackage('package.json'), 'utf8'))
  const file = process.argv[2] ?? fromExtensionPackage(`${name}-${version}.vsix`)
  const manifest = checkVsix(file)

  console.log(
    `Verified ${themeVariants.length} packaged themes in ${manifest.publisher}.${manifest.name}@${manifest.version}`
  )
}
