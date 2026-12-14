import assert from 'node:assert/strict'

import { themeVariants } from './variants.mjs'

export const checkThemeContributions = (contributions, themePaths) => {
  assert.ok(Array.isArray(contributions), 'package.json must contribute the Santi020k themes')

  const missing = new Map(themeVariants.map(theme => [theme.label, theme]))

  for (const theme of contributions) {
    assert.ok(theme?.label, 'Each contributed theme must declare a label')

    const expected = missing.get(theme.label)

    assert.ok(expected, `package.json contains an unknown or duplicate theme label: ${theme.label}`)

    assert.equal(theme.uiTheme, expected.uiTheme, `${theme.label} must use uiTheme "${expected.uiTheme}"`)

    assert.equal(theme.path, expected.path, `${theme.label} must contribute ${expected.path}`)

    missing.delete(theme.label)
  }

  assert.equal(missing.size, 0, `package.json is missing theme labels: ${[...missing.keys()].join(', ')}`)

  const expectedPaths = new Set(themeVariants.map(theme => theme.path))

  for (const path of themePaths) {
    assert.ok(expectedPaths.delete(path), `package.json must contribute packaged theme ${path} exactly once`)
  }

  assert.equal(expectedPaths.size, 0, `Missing contributed theme files: ${[...expectedPaths].join(', ')}`)
}
