import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, test as it } from 'vitest'

import { validateXcodeTheme } from '../scripts/theme-validation.mjs'

// cspell:ignore xccolortheme

const readTheme = appearance =>
  readFileSync(resolve(import.meta.dirname, '..', 'themes', `Santi020k ${appearance}.xccolortheme`), 'utf8')

const replaceColor = (contents, key, color) =>
  contents.replace(new RegExp(`(<key>${key.replaceAll('.', '\\.')}</key>\\s*<string>)[^<]*(</string>)`), `$1${color}$2`)

describe('native Xcode artifact contrast', () => {
  it.each(['Dark', 'Light'])('accepts %s editor, highlighted syntax, and console text', appearance => {
    expect(() => validateXcodeTheme(readTheme(appearance))).not.toThrow()
  })

  it('rejects unreadable serialized plain text rather than checking a hard-coded palette', () => {
    const theme = replaceColor(readTheme('Dark'), 'xcode.syntax.plain', '0.05 0.04 0.08 1')

    expect(() => validateXcodeTheme(theme)).toThrow(/xcode.syntax.plain on DVTSourceTextBackground contrast/)
  })

  it('rejects syntax that passes on the canvas but becomes unreadable on selection', () => {
    // Original dark violet keyword color was readable only on the canvas and current line.
    const theme = replaceColor(readTheme('Dark'), 'xcode.syntax.keyword', '0.607843 0.411765 0.964706 1')

    expect(() => validateXcodeTheme(theme)).toThrow(/DVTSourceTextSelectionColor contrast/)
  })

  it.each(['DVTSourceTextSelectionColor', 'DVTConsoleTextSelectionColor'])(
    'rejects an indistinct %s even when ink is readable',
    key => {
      const theme = replaceColor(readTheme('Light'), key, '0.93 0.93 0.93 1')

      expect(() => validateXcodeTheme(theme)).toThrow(`${key} on`)
    }
  )

  it('rejects invalid native RGB channels', () => {
    const theme = replaceColor(readTheme('Light'), 'xcode.syntax.keyword', '2 0 0 1')

    expect(() => validateXcodeTheme(theme)).toThrow(/opaque RGB color/)
  })

  it.each(['Breakpoint', 'DiffConflict', 'Analyzer'])(
    'rejects a %s marker that disappears on the editor surface',
    role => {
      const key = `DVTScrollbarMarker${role}Color`
      const theme = replaceColor(readTheme('Light'), key, '1 1 1 1')

      expect(() => validateXcodeTheme(theme)).toThrow(`${key} on DVTSourceTextBackground`)
    }
  )

  it('rejects a heading that fades into an active selection', () => {
    const theme = replaceColor(readTheme('Dark'), 'DVTMarkupTextOtherHeadingColor', '0.55 0.55 0.55 1')

    expect(() => validateXcodeTheme(theme)).toThrow('DVTMarkupTextOtherHeadingColor on DVTSourceTextSelectionColor')
  })

  it('rejects missing debug-console text roles', () => {
    const theme = readTheme('Dark').replace('<key>DVTConsoleDebuggerPromptTextColor</key>', '<key>MissingColor</key>')

    expect(() => validateXcodeTheme(theme)).toThrow(/missing DVTConsoleDebuggerPromptTextColor/)
  })
})
