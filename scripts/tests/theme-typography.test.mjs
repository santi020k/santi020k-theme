import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { fontFamily, typography } from '../../packages/theme/index.js'
import { theme } from '../../packages/theme/tailwind.js'

const readThemeFile = path => readFileSync(new URL(`../../packages/theme/${path}`, import.meta.url), 'utf8')

describe('public theme typography', () => {
  it('sets Inter Variable for display and body copy', () => {
    expect(typography.display.startsWith('"Inter Variable", "Inter"')).toBe(true)

    expect(typography.body.startsWith('"Inter Variable", "Inter"')).toBe(true)

    expect(typography.source).toBe('self-hosted')

    expect(`${typography.display} ${typography.body}`).not.toContain('Montserrat')
  })

  it('preserves a monospace stack across JavaScript and Tailwind consumers', () => {
    expect(typography.mono).toBe('"Fira Code", "SFMono-Regular", "SF Mono", monospace')

    expect(fontFamily).toEqual({ sans: typography.body, display: typography.display, mono: typography.mono })

    expect(theme.fonts).toEqual(fontFamily)
  })

  it('keeps raw JSON tokens aligned with the JavaScript contract', () => {
    expect(JSON.parse(readThemeFile('tokens/tokens.json')).typography).toEqual(typography)
  })

  it.each(['typography.css', 'tokens/tokens.css'])('keeps the CSS font stacks aligned in %s', path => {
    const css = readThemeFile(path)

    expect(css).toContain(`--santi020k-font-sans: ${typography.body};`)

    expect(css).toContain(`--santi020k-font-display: ${typography.display};`)

    expect(css).toContain(`--santi020k-font-mono: ${typography.mono};`)
  })

  it('self-hosts the Inter faces instead of loading a font service', () => {
    const css = readThemeFile('typography.css')

    expect(css).toContain("@import '@fontsource-variable/inter/opsz.css';")

    expect(css).not.toMatch(/fonts\.googleapis|montserrat/i)
  })
})
