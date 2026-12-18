import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, test } from 'vitest'

import { validateZedTheme } from '../scripts/theme-validation.mjs'

const family = JSON.parse(readFileSync(resolve(import.meta.dirname, '..', 'themes', 'santi020k.json'), 'utf8'))
const makeTheme = () => structuredClone(family.themes[0])

describe('Zed native theme validation', () => {
  test.each(family.themes)('accepts $name', theme => {
    expect(() => validateZedTheme(theme)).not.toThrow()
  })

  test('rejects unsupported selection token', () => {
    const theme = makeTheme()

    theme.style.element_selection_background = '#945df466'

    expect(() => validateZedTheme(theme)).toThrow(/Unsupported Zed token/)
  })

  test('rejects relying on default player colors', () => {
    const theme = makeTheme()

    theme.style.players = []

    expect(() => validateZedTheme(theme)).toThrow(/local player cursor/)
  })

  test.each(family.themes)('rejects transparent selection in $name', original => {
    const theme = structuredClone(original)

    theme.style.players[0].selection = '#945df400'

    expect(() => validateZedTheme(theme)).toThrow(/selection on canvas/)
  })

  test('rejects syntax readable on the canvas but lost on selection', () => {
    const theme = makeTheme()

    theme.style.syntax.keyword.color = '#a475f5'

    expect(() => validateZedTheme(theme)).toThrow(/keyword on selection/)
  })

  test('rejects unreadable labels on selected controls', () => {
    const theme = makeTheme()

    theme.style['element.selected'] = theme.style.text

    expect(() => validateZedTheme(theme)).toThrow(/text on element.selected/)
  })

  test.each(['terminal.dim_foreground', 'terminal.ansi.red'])('rejects faint output in %s', role => {
    const theme = makeTheme()

    theme.style[role] = theme.style['terminal.background']

    expect(() => validateZedTheme(theme)).toThrow(role)
  })

  test('rejects invalid UI color', () => {
    const theme = makeTheme()

    theme.style.text = 'purple'

    expect(() => validateZedTheme(theme)).toThrow(/Invalid Zed color/)
  })

  test('rejects non-string UI colors', () => {
    const theme = makeTheme()

    theme.style.text = 123

    expect(() => validateZedTheme(theme)).toThrow(/Invalid Zed color/)
  })

  test('rejects invalid syntax foreground', () => {
    const theme = makeTheme()

    theme.style.syntax.keyword.color = '#gggggg'

    expect(() => validateZedTheme(theme)).toThrow(/Invalid Zed syntax color/)
  })
})
