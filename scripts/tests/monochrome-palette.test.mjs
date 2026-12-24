import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { classify, toMonochrome } from '../lib/monochrome-palette.mjs'

const readBaseTheme = appearance =>
  JSON.parse(
    readFileSync(
      new URL(`../../packages/santi020k-theme/src/tokens/vscode/base-themes/${appearance}.json`, import.meta.url),
      'utf8'
    )
  )

describe('v4 monochrome palette mapping', () => {
  it('anchors v3 surfaces to the v6 night and paper scale', () => {
    expect(toMonochrome('#110c1d', 'dark')).toBe('#0a0a0a')

    expect(toMonochrome('#1c1528', 'dark')).toBe('#141414')

    expect(toMonochrome('#494158', 'dark')).toBe('#333333')

    expect(toMonochrome('#f8f6fd', 'light')).toBe('#ffffff')

    expect(toMonochrome('#f0edf9', 'light')).toBe('#f5f5f5')

    expect(toMonochrome('#d3cde6', 'light')).toBe('#e3e3e3')
  })

  it('keeps violet accents and other hues unchanged', () => {
    for (const hex of ['#945df4', '#752df0', '#6319be', '#5a0fdb', '#ea6962', '#7daea3', '#e8b44a', '#6b82c8']) {
      expect(toMonochrome(hex, 'dark')).toBe(hex)
    }

    expect(classify('#945df4')).toBe('brand')

    expect(classify('#89b8c8')).toBe('hue')
  })

  it('preserves alpha and uppercase input', () => {
    expect(toMonochrome('#1c152880', 'dark')).toBe('#14141480')

    expect(toMonochrome('#1C1528', 'dark')).toBe('#141414'.toUpperCase())
  })

  it('is idempotent for exact grays', () => {
    for (const hex of ['#000000', '#0a0a0a', '#7e7e7e', '#ffffff']) {
      expect(classify(hex)).toBe('neutral')

      expect(toMonochrome(hex, 'dark')).toBe(hex)

      expect(toMonochrome(hex, 'light')).toBe(hex)
    }
  })

  it('leaves no tinted neutrals in the canonical VS Code palettes', () => {
    for (const appearance of ['dark', 'light', 'hc-dark']) {
      const colors = Object.values(readBaseTheme(appearance).colors).filter(value => typeof value === 'string')
      const tinted = colors.filter(value => /^#[\da-f]{6}/i.test(value) && classify(value.slice(0, 7)) === 'tinted')

      expect(tinted).toEqual([])
    }
  })
})
