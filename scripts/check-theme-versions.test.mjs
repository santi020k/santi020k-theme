import assert from 'node:assert/strict'
import test from 'node:test'

import { checkThemeVersions } from './check-theme-versions.mjs'

const packages = [
  { name: 'santi020k-theme', version: '5.0.0' },
  { name: 'santi020k-terminal-theme', version: '5.0.0' },
  { name: '@santi020k/theme-core', version: '5.0.0' }
]

test('a new family major must include every theme and shared library', () => {
  const releases = packages.map(({ name }) => ({ name, next: '6.0.0' }))

  assert.doesNotThrow(() => checkThemeVersions(packages, releases))

  assert.throws(() => checkThemeVersions(packages, releases.slice(1)), /share a major/u)
})

test('allow independent minor and patch updates, including when a website has a different major', () => {
  assert.doesNotThrow(() =>
    checkThemeVersions(packages, [
      { name: 'santi020k-theme', next: '5.2.0' },
      { name: 'santi020k-terminal-theme', next: '5.0.1' },
      { name: '@santi020k/santi020k-theme-website', next: '2.2.0' }
    ])
  )

  assert.throws(() => checkThemeVersions(packages, [{ name: 'santi020k-theme', next: '6.0.0' }]), /share a major/u)

  assert.doesNotThrow(() => checkThemeVersions(packages.map(pkg => ({ ...pkg, version: '6.0.0' }))))

  assert.throws(
    () => checkThemeVersions([...packages, { name: 'santi020k-zed-theme', version: '4.1.0' }]),
    /share a major/u
  )
})
