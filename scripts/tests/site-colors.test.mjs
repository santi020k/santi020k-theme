import { readFileSync } from 'node:fs'

import { expect, it as test } from 'vitest'

import { colors } from '../../packages/theme/index.js'
import { SITE_REVEAL_DARK_BACKGROUND, SITE_REVEAL_LIGHT_BACKGROUND } from '../../packages/theme-core/site.js'
import { contrastRatio } from '../lib/color-contrast.mjs'

const readTheme = path => readFileSync(new URL(`../../packages/theme/${path}`, import.meta.url), 'utf8')
const site = readTheme('site.css')
const tokens = readTheme('tokens/tokens.css')

test('keeps the public JavaScript and JSON palettes aligned', () => {
  expect(colors).toEqual(JSON.parse(readTheme('tokens/tokens.json')).colors)
})

test.each([
  ['dark', SITE_REVEAL_DARK_BACKGROUND],
  ['light', SITE_REVEAL_LIGHT_BACKGROUND]
])('keeps the %s website and shared tokens aligned and readable', (mode, background) => {
  const selector = `:root[data-theme="${mode}"] {`
  const block = site.split(selector)[1].split('}')[0]
  const exported = tokens.split(selector)[1].split('}')[0]
  const values = new Map(
    [...block.matchAll(/--site-([\w-]+): (#[\da-f]{6});/g)].map(([, name, color]) => [name, color])
  )

  expect(block).toContain(`--theme-bg: ${background};`)

  for (const token of colors) {
    const value = mode === 'dark' ? token.dark : token.light
    const name = token.name === 'theme-bg' ? 'canvas' : token.name

    expect(exported).toContain(`--${token.name}: ${value};`)

    if (name !== 'glow') expect(block).toContain(`--${name}: ${value};`)
  }

  for (const ink of ['heading', 'ink', 'ink-soft', 'ink-muted', 'brand', 'accent', 'success', 'warning', 'danger']) {
    for (const surface of [
      background,
      values.get('surface'),
      values.get('surface-muted'),
      values.get('surface-strong')
    ]) {
      expect(contrastRatio(values.get(ink), surface), `${ink} on ${surface}`).toBeGreaterThanOrEqual(4.5)
    }
  }

  for (const fill of ['brand-solid', 'brand-hover']) {
    expect(contrastRatio(values.get('brand-mark-ink'), values.get(fill)), fill).toBeGreaterThanOrEqual(4.5)
  }
})
