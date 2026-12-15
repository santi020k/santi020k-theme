import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, test } from 'vitest'

import { validateThemes } from '../scripts/validate-themes.mjs'

const tempDirs = []

// Start from the canonical dark workbench, then mutate one state per regression.
const completeColors = JSON.parse(readFileSync(
  new URL('../src/tokens/vscode/base-themes/dark.json', import.meta.url), 'utf8'
)).colors

const writeTheme = (name, theme) => {
  const dir = mkdtempSync(join(tmpdir(), 'santi-theme-'))
  const file = join(dir, `${name}.json`)

  tempDirs.push(dir)

  writeFileSync(file, JSON.stringify(theme, null, 2))

  return file
}

const makeTheme = colors => ({
  name: 'Fixture Theme',
  type: 'dark',
  colors: {
    ...completeColors,
    ...colors
  },
  semanticHighlighting: true,
  tokenColors: []
})

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop(), {
      force: true,
      recursive: true
    })
  }
})

describe('theme validation', () => {
  test('accepts all 12 checked-in theme variants', () => {
    expect(validateThemes()).toBe(12)
  })

  test('rejects missing required color coverage', () => {
    const colors = { ...completeColors }

    delete colors['quickInput.background']

    expect(() => validateThemes([writeTheme('missing-color', { ...makeTheme(), colors })])).toThrow(
      /missing colors\.quickInput\.background/
    )
  })

  test('rejects invalid color values', () => {
    const file = writeTheme('invalid-color', makeTheme({ 'button.background': 'indigo' }))

    expect(() => validateThemes([file])).toThrow(/button\.background has invalid hex color indigo/)
  })

  test('rejects low contrast foreground and background pairs', () => {
    const file = writeTheme(
      'low-contrast', makeTheme({
        'editor.background': '#111111',
        'editor.foreground': '#151515',
        foreground: '#151515'
      })
    )

    expect(() => validateThemes([file])).toThrow(/editor\.foreground on editor\.background contrast/)
  })

  test.each([
    ['tab.activeBorder', 'tab.activeBackground'],
    ['tab.inactiveForeground', 'tab.inactiveBackground'],
    ['tab.hoverForeground', 'tab.hoverBackground'],
    ['tab.unfocusedActiveForeground', 'tab.unfocusedActiveBackground'],
    ['tab.unfocusedInactiveForeground', 'tab.unfocusedInactiveBackground'],
    ['input.placeholderForeground', 'input.background'],
    ['menu.selectionForeground', 'menu.selectionBackground'],
    ['list.inactiveSelectionForeground', 'list.inactiveSelectionBackground'],
    ['editorSuggestWidget.foreground', 'editorSuggestWidget.background'],
    ['editorSuggestWidget.focusHighlightForeground', 'editorSuggestWidget.selectedBackground'],
    ['editorGhostText.foreground', 'editor.background'],
    ['editorBracketPairGuide.activeBackground2', 'editor.background'],
    ['editorGutter.modifiedBackground', 'editor.background'],
    ['quickInputList.focusForeground', 'quickInputList.focusBackground'],
    ['terminal.selectionForeground', 'terminal.selectionBackground'],
    ['terminal.ansiBrightGreen', 'terminal.background'],
    ['inlineChatInput.placeholderForeground', 'inlineChatInput.background'],
    ['editor.selectionBackground', 'editor.background'],
    ['editor.inactiveSelectionBackground', 'editor.background']
  ])('rejects unreadable %s on %s', (foreground, background) => {
    const theme = makeTheme({ [foreground]: completeColors[background] })

    expect(() => validateThemes([writeTheme('unreadable-control', theme)])).toThrow(
      `${foreground} on ${background} contrast is 1.00`
    )
  })

  test.each(['editorError.foreground', 'editorWarning.foreground', 'editorWhitespace.foreground'])(
    'rejects %s that fades only on selected text', foreground => {
      const theme = makeTheme({ [foreground]: '#888888' })

      expect(() => validateThemes([writeTheme('selected-detail', theme)])).toThrow(
        foreground + ' on editor.selectionBackground'
      )
    }
  )

  test('rejects a hover color that makes the button label disappear', () => {
    const theme = makeTheme({ 'button.hoverBackground': completeColors['button.foreground'] })

    expect(() => validateThemes([writeTheme('hover', theme)])).toThrow('button.foreground on button.hoverBackground')
  })

  test('rejects a prominent extension button with low contrast only on hover', () => {
    const theme = makeTheme({ 'extensionButton.prominentHoverBackground': '#875fc5' })

    expect(() => validateThemes([writeTheme('extension-hover', theme)])).toThrow(
      'extensionButton.prominentForeground on extensionButton.prominentHoverBackground'
    )
  })

  test('rejects occurrences that look selected', () => {
    const theme = makeTheme({ 'editor.selectionHighlightBackground': completeColors['editor.selectionBackground'] })

    expect(() => validateThemes([writeTheme('occurrences', theme)])).toThrow(
      'editor.selectionBackground on editor.selectionHighlightBackground contrast is 1.00'
    )
  })

  test('rejects low contrast after alpha foreground compositing', () => {
    const file = writeTheme(
      'low-contrast-alpha', makeTheme({
        'editor.background': '#ffffff',
        'editor.foreground': '#00000020'
      })
    )

    expect(() => validateThemes([file])).toThrow(/editor\.foreground on editor\.background contrast/)
  })

  test('rejects missing color required for contrast check with a descriptive error', () => {
    const colors = { ...completeColors }

    delete colors['statusBar.foreground']

    expect(() => validateThemes([writeTheme('missing-contrast-color', { ...makeTheme(), colors })])).toThrow(
      /missing colors\.statusBar\.foreground/
    )
  })

  test('rejects semantic punctuation that gets lost on the active selection', () => {
    const theme = makeTheme()

    theme.semanticTokenColors = { punctuation: '#888888' }

    expect(() => validateThemes([writeTheme('semantic-punctuation', theme)])).toThrow(
      'semantic "punctuation" #888888 on editor.selectionBackground'
    )
  })

  test.each([
    ['diffEditor.insertedTextBackground', '#7daea350'],
    ['diffEditor.removedTextBackground', '#ea696250'],
    ['editor.focusedStackFrameHighlightBackground', '#752df040']
  ])('checks selected comments under %s', (layer, fill) => {
    const theme = makeTheme({ [layer]: fill })

    theme.tokenColors = [{ name: 'Comments', settings: { foreground: '#b0b0b0' } }]

    expect(() => validateThemes([writeTheme('selected-comment', theme)])).toThrow(
      /Comments #b0b0b0 on editor\.selectionBackground \+ (?:diffEditor\.|editor\.focusedStackFrame)/
    )
  })

  test.each(['terminal.findMatchBackground', 'terminal.findMatchHighlightBackground'])(
    'rejects search fills that hide ANSI text on %s', background => {
      const theme = makeTheme({ [background]: '#e8b44a48' })

      expect(() => validateThemes([writeTheme('search', theme)])).toThrow('on ' + background)
    }
  )

  test('checks actual TextMate ink even when a standard theme declares selected ink', () => {
    const theme = makeTheme({ 'editor.selectionForeground': '#ffffff' })

    theme.tokenColors = [{ name: 'Comments', scope: 'comment', settings: { foreground: '#9d80d0' } }]

    expect(() => validateThemes([writeTheme('comments', theme)])).toThrow(
      'Comments #9d80d0 on editor.selectionBackground'
    )
  })

  test('checks high contrast selected ink over the inactive editor canvas', () => {
    const theme = makeTheme({
      'editor.selectionForeground': '#070707',
      'editor.selectionBackground': '#b48df7',
      'editor.inactiveSelectionBackground': '#ffffff40'
    })

    theme.type = 'hc-dark'

    expect(() => validateThemes([writeTheme('inactive-hc', theme)])).toThrow(
      'editor.selectionForeground on editor.inactiveSelectionBackground'
    )
  })

  test('rejects a high contrast diagnostic hidden by the unfocused selection', () => {
    const theme = JSON.parse(readFileSync(
      new URL('../src/tokens/vscode/base-themes/hc-dark.json', import.meta.url), 'utf8'
    ))

    theme.colors['editorInfo.foreground'] = '#676767'

    expect(() => validateThemes([writeTheme('inactive-diagnostic', theme)])).toThrow(
      'editorInfo.foreground on editor.inactiveSelectionBackground'
    )
  })

  test('checks debugger values against the selected foreground in high contrast', () => {
    const theme = JSON.parse(readFileSync(
      new URL('../themes/santi020k-hc-light-color-theme.json', import.meta.url), 'utf8'
    ))

    theme.colors['editor.inlineValuesBackground'] = '#ededed95'

    expect(() => validateThemes([writeTheme('selected-inline-value', theme)])).toThrow(
      'editor.selectionForeground #ffffff on editor.selectionBackground + editor.inlineValuesBackground'
    )
  })

  test('rejects duplicate workbench color keys before JSON parsing hides them', () => {
    const file = writeTheme('duplicate-color', makeTheme())

    const raw = `{
  "name": "Duplicate Color Fixture",
  "type": "dark",
  "colors": {
    "foreground": "#ffffff",
    "foreground": "#eeeeee"
  },
  "semanticHighlighting": true,
  "tokenColors": []
}
`

    writeFileSync(file, raw)

    expect(() => validateThemes([file])).toThrow(/duplicate color keys: foreground/)
  })

  test('rejects color key drift across variants', () => {
    const base = writeTheme('base', makeTheme())

    const driftedColors = {
      ...completeColors,
      'custom.extraColor': '#ffffff'
    }

    const drifted = writeTheme('drifted', {
      ...makeTheme(),
      colors: driftedColors
    })

    expect(() => validateThemes([base, drifted])).toThrow(
      /drifted\.json colors must match .*base\.json: extra custom\.extraColor/
    )
  })
})
