import assert from 'node:assert/strict'
import test from 'node:test'

import { checkThemeVersions } from './check-theme-versions.mjs'

const initial = [
  { name: 'santi020k-theme', version: '4.1.0' },
  { name: 'santi020k-terminal-theme', version: '1.1.1' },
  { name: '@santi020k/theme-core', version: '4.0.0' }
]

const launch = { linked: [['santi020k-theme', 'santi020k-*-theme', '@santi020k/theme*']] }
const independent = { linked: [] }

test('the launch aligns the entire family and removes only the temporary link', () => {
  const releases = initial.map(({ name }) => ({ name, newVersion: '5.0.0' }))
  const config = { linked: [...launch.linked, ['other-a', 'other-b']] }

  assert.deepEqual(checkThemeVersions(initial, config, releases), [['other-a', 'other-b']])

  assert.throws(() => checkThemeVersions(initial, config, releases.slice(1)), /share a major/u)

  assert.throws(
    () =>
      checkThemeVersions(
        initial,
        config,
        releases.map(release => ({ ...release, newVersion: '5.1.0' }))
      ),
    /5\.0\.0/u
  )
})

test('allow independent minor and patch updates, including when a website has a different major', () => {
  const packages = initial.map(pkg => ({ ...pkg, version: '5.0.0' }))

  assert.deepEqual(
    checkThemeVersions(packages, independent, [
      { name: 'santi020k-theme', newVersion: '5.2.0' },
      { name: 'santi020k-terminal-theme', newVersion: '5.0.1' },
      { name: '@santi020k/santi020k-theme-website', newVersion: '2.2.0' }
    ]),
    []
  )

  assert.throws(
    () => checkThemeVersions(packages, independent, [{ name: 'santi020k-theme', newVersion: '6.0.0' }]),
    /share a major/u
  )

  assert.doesNotThrow(() =>
    checkThemeVersions(
      packages.map(pkg => ({ ...pkg, version: '6.0.0' })),
      independent
    )
  )
})
