import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { validateObsidianTheme } from '../scripts/validate.mjs'

const css = readFileSync(new URL('../theme.css', import.meta.url), 'utf8')
const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'))

describe('Obsidian installation artifacts', () => {
  it('supports both appearances with readable code and selected text', () => {
    expect(() => validateObsidianTheme(css, manifest)).not.toThrow()
  })

  it('rejects missing modes and unreadable selected text', () => {
    expect(() => validateObsidianTheme(css.replace('.theme-light', '.missing'), manifest)).toThrow()

    expect(() =>
      validateObsidianTheme(css.replace(/--text-selection: #[\da-f]+;/, '--text-selection: #dfdde3;'), manifest)
    ).toThrow()
  })

  it('rejects a selection that blends into the page or looks like a marked passage', () => {
    const subtle = css.replace(/--text-selection: #[\da-f]+;/, '--text-selection: #232323;')
    const identical = css.replace(/(--text-selection: (#[\da-f]+);\s*--text-highlight-bg: )#[\da-f]+;/, '$1$2;')

    expect(() => validateObsidianTheme(subtle, manifest)).toThrow(/selection on canvas/)

    expect(() => validateObsidianTheme(identical, manifest)).toThrow(/text-highlight-bg looks like a selection/)
  })

  it('rejects remote resources and invalid installation metadata', () => {
    expect(() => validateObsidianTheme(css + '@import "https://example.com/font.css";', manifest)).toThrow()

    expect(() => validateObsidianTheme(css, { ...manifest, version: 'latest' })).toThrow()
  })

  it('preserves an unfocused selection and the selection layer below a search match', () => {
    const inactive = css.replace(/--text-selection-inactive: #[\da-f]+;/, '--text-selection-inactive: #070707;')

    expect(() => validateObsidianTheme(inactive, manifest)).toThrow(/inactive selection on canvas/)

    expect(() =>
      validateObsidianTheme(css.replace('background-color: transparent', 'background-color: yellow'), manifest)
    ).toThrow(/Search matches/)
  })
})
