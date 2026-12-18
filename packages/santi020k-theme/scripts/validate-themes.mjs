import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { compositeHex, contrastRatio } from '../../../scripts/lib/color-contrast.mjs'
import { terminalAnsiTokenOrder } from '../../theme/index.js'

import { fromExtensionPackage } from './paths.mjs'

export const themeFiles = [
  fromExtensionPackage('themes/santi020k-dark-color-theme.json'),
  fromExtensionPackage('themes/santi020k-light-color-theme.json'),
  fromExtensionPackage('themes/santi020k-hc-dark-color-theme.json'),
  fromExtensionPackage('themes/santi020k-hc-light-color-theme.json'),
  fromExtensionPackage('themes/santi020k-dark-bold-color-theme.json'),
  fromExtensionPackage('themes/santi020k-light-bold-color-theme.json'),
  fromExtensionPackage('themes/santi020k-hc-dark-bold-color-theme.json'),
  fromExtensionPackage('themes/santi020k-hc-light-bold-color-theme.json'),
  fromExtensionPackage('themes/santi020k-dark-italic-color-theme.json'),
  fromExtensionPackage('themes/santi020k-light-italic-color-theme.json'),
  fromExtensionPackage('themes/santi020k-hc-dark-italic-color-theme.json'),
  fromExtensionPackage('themes/santi020k-hc-light-italic-color-theme.json')
]

const requiredColorKeys = [
  'foreground',
  'descriptionForeground',
  'errorForeground',
  'window.activeBorder',
  'window.inactiveBorder',
  'editor.background',
  'editor.foreground',
  'editor.selectionForeground',
  'editor.lineHighlightBackground',
  'editor.selectionHighlightBackground',
  'editor.wordHighlightStrongBackground',
  'editorWidget.background',
  'editorWidget.foreground',
  'editorHoverWidget.background',
  'editorSuggestWidget.background',
  'input.background',
  'input.foreground',
  'button.background',
  'button.foreground',
  'button.secondaryBackground',
  'button.secondaryForeground',
  'quickInput.background',
  'quickInput.foreground',
  'notifications.background',
  'notifications.foreground',
  'textLink.foreground',
  'checkbox.background',
  'dropdown.background',
  'statusBar.background',
  'statusBar.foreground',
  'tab.activeBackground',
  'tab.activeForeground',
  'terminal.background',
  'terminal.foreground'
]

const modernSurfaceColorKeys = [
  'multiDiffEditor.background',
  'multiDiffEditor.headerBackground',
  'multiDiffEditor.border',
  'mergeEditor.change.background',
  'mergeEditor.change.word.background',
  'mergeEditor.conflict.unhandledUnfocused.border',
  'mergeEditor.conflict.unhandledFocused.border',
  'mergeEditor.conflict.handledUnfocused.border',
  'mergeEditor.conflict.handledFocused.border',
  'mergeEditor.conflictingLines.background',
  'terminal.inactiveSelectionBackground',
  'terminal.findMatchBackground',
  'terminal.findMatchBorder',
  'terminal.findMatchHighlightBackground',
  'terminal.findMatchHighlightBorder',
  'terminal.tab.activeBorder',
  'terminalStickyScroll.background',
  'terminalStickyScroll.border',
  'terminalStickyScrollHover.background',
  'inlineChat.foreground',
  'inlineChatInput.background',
  'inlineChatInput.border',
  'inlineChatInput.focusBorder',
  'inlineChatInput.foreground',
  'inlineChatDiff.inserted',
  'inlineChatDiff.removed',
  'chat.avatarBackground',
  'chat.avatarForeground',
  'chat.linesAddedForeground',
  'chat.linesRemovedForeground',
  'chat.requestBubbleBackground',
  'chat.requestBubbleHoverBackground',
  'interactive.activeCodeBorder',
  'interactive.inactiveCodeBorder',
  'notebook.editorBackground',
  'notebook.cellBorderColor',
  'notebook.cellEditorBackground',
  'notebook.focusedCellBorder',
  'notebook.focusedEditorBorder',
  'notebook.outputContainerBackgroundColor',
  'notebook.outputContainerBorderColor',
  'notebookStatusErrorIcon.foreground',
  'notebookStatusRunningIcon.foreground',
  'notebookStatusSuccessIcon.foreground',
  'commandCenter.background',
  'commandCenter.activeBackground',
  'commandCenter.border',
  'editorStickyScroll.background',
  'editorStickyScroll.border',
  'settings.headerForeground',
  'settings.modifiedItemIndicator',
  'commentsView.resolvedIcon',
  'commentsView.unresolvedIcon',
  'editorMultiCursor.primary.foreground',
  'editorMultiCursor.secondary.foreground',
  'editorIndentGuide.background1',
  'editorIndentGuide.activeBackground1'
]

// The optional fourth key is the surface underneath a translucent background.
const inlinePairs = [
  ['editor.inlineValuesForeground', 'editor.inlineValuesBackground'],
  ['editorInlayHint.foreground', 'editorInlayHint.background'],
  ['editorInlayHint.parameterForeground', 'editorInlayHint.parameterBackground'],
  ['editorInlayHint.typeForeground', 'editorInlayHint.typeBackground'],
  ['editor.findMatchForeground', 'editor.findMatchBackground'],
  ['editor.findMatchHighlightForeground', 'editor.findMatchHighlightBackground']
]

const contrastPairs = [
  ['editor.foreground', 'editor.background', 4.5],
  ['foreground', 'editor.background', 4.5],
  ['input.foreground', 'input.background', 4.5],
  ['button.foreground', 'button.background', 4.5],
  ['quickInput.foreground', 'quickInput.background', 4.5],
  ['notifications.foreground', 'notifications.background', 4.5],
  ['terminal.foreground', 'terminal.background', 4.5],
  ['statusBar.foreground', 'statusBar.background', 4.5],
  ['tab.activeForeground', 'tab.activeBackground', 4.5],
  ['tab.activeBorder', 'tab.activeBackground', 3],
  ['tab.inactiveForeground', 'tab.inactiveBackground', 4.5],
  ['tab.hoverForeground', 'tab.hoverBackground', 4.5],
  ['tab.unfocusedActiveForeground', 'tab.unfocusedActiveBackground', 4.5],
  ['tab.unfocusedInactiveForeground', 'tab.unfocusedInactiveBackground', 4.5],
  ['titleBar.activeForeground', 'titleBar.activeBackground', 4.5],
  ['titleBar.inactiveForeground', 'titleBar.inactiveBackground', 4.5],
  ['activityBar.activeBorder', 'activityBar.background', 3],
  ['activityBar.inactiveForeground', 'activityBar.background', 3],
  ['button.secondaryForeground', 'button.secondaryBackground', 4.5],
  ['editorGhostText.foreground', 'editor.background', 4.5],
  ['editorGhostText.foreground', 'editor.lineHighlightBackground', 4.5, 'editor.background'],
  ...inlinePairs.map(([ink, fill]) => [ink, fill, 4.5, 'editor.background']),
  ['statusBar.debuggingForeground', 'statusBar.debuggingBackground', 4.5],
  ['editorSuggestWidget.highlightForeground', 'editorSuggestWidget.background', 4.5],
  ['editorSuggestWidget.selectedIconForeground', 'editorSuggestWidget.selectedBackground', 3],
  ['inlineChatInput.foreground', 'inlineChatInput.background', 4.5],
  ['input.placeholderForeground', 'input.background', 3],
  ['dropdown.foreground', 'dropdown.background', 4.5],
  ['editorWidget.foreground', 'editorWidget.background', 4.5],
  ['editorSuggestWidget.foreground', 'editorSuggestWidget.background', 4.5],
  ['list.activeSelectionForeground', 'list.activeSelectionBackground', 4.5],
  ['list.inactiveSelectionForeground', 'list.inactiveSelectionBackground', 4.5],
  ['list.hoverForeground', 'list.hoverBackground', 4.5],
  ['sideBar.foreground', 'sideBar.background', 4.5],
  ['menu.foreground', 'menu.background', 4.5],
  ['menu.selectionForeground', 'menu.selectionBackground', 4.5],
  ['editorLineNumber.foreground', 'editor.background', 3],
  ['textLink.foreground', 'editor.background', 4.5],
  ['editorLineNumber.activeForeground', 'editor.background', 4.5],
  ['editorCodeLens.foreground', 'editor.background', 4.5],
  ['editorCursor.foreground', 'editor.background', 3],
  ['editorMultiCursor.secondary.foreground', 'editor.background', 3],
  ['editor.findMatchBorder', 'editor.background', 3],
  ['input.foreground', 'selection.background', 4.5, 'input.background'],
  ['selection.background', 'input.background', 3],
  ['input.border', 'input.background', 3],
  ['focusBorder', 'input.background', 3],
  ['inlineChatInput.placeholderForeground', 'inlineChatInput.background', 3],
  ['button.foreground', 'button.hoverBackground', 4.5],
  ['button.secondaryForeground', 'button.secondaryHoverBackground', 4.5],
  ['extensionButton.prominentForeground', 'extensionButton.prominentBackground', 4.5],
  ['extensionButton.prominentForeground', 'extensionButton.prominentHoverBackground', 4.5],
  ['statusBarItem.warningForeground', 'statusBarItem.warningBackground', 4.5],
  ['list.activeSelectionBackground', 'list.hoverBackground', 1.5],
  ['list.inactiveSelectionBackground', 'list.hoverBackground', 1.15],
  ['list.focusForeground', 'list.focusBackground', 4.5],
  ['list.focusHighlightForeground', 'list.focusBackground', 4.5],
  ['list.focusOutline', 'sideBar.background', 3],
  ['quickInputList.focusForeground', 'quickInputList.focusBackground', 4.5],
  ['quickInputList.focusHighlightForeground', 'quickInputList.focusBackground', 4.5],
  ['editorSuggestWidget.selectedForeground', 'editorSuggestWidget.selectedBackground', 4.5],
  ['editorSuggestWidget.focusHighlightForeground', 'editorSuggestWidget.selectedBackground', 4.5],
  ['peekViewResult.selectionForeground', 'peekViewResult.selectionBackground', 4.5],
  ['terminal.selectionBackground', 'terminal.background', 3],
  ['terminal.selectionForeground', 'terminal.selectionBackground', 4.5, 'terminal.background'],
  ['terminal.selectionForeground', 'terminal.inactiveSelectionBackground', 4.5, 'terminal.background'],
  ['terminalCursor.background', 'terminalCursor.foreground', 4.5],
  ...terminalAnsiTokenOrder.flatMap(token => [
    [token, 'terminal.background', 4.5],
    [token, 'terminal.findMatchBackground', 4.5, 'terminal.background'],
    [token, 'terminal.findMatchHighlightBackground', 4.5, 'terminal.background']
  ]),
  ['terminal.findMatchBorder', 'terminal.background', 3],
  ['terminal.findMatchHighlightBorder', 'terminal.background', 3],
  ...[
    'editorIndentGuide.activeBackground1',
    'editorBracketPairGuide.activeBackground1',
    'editorBracketPairGuide.activeBackground2',
    'editorBracketPairGuide.activeBackground3',
    'editorGutter.addedBackground',
    'editorGutter.deletedBackground',
    'editorGutter.modifiedBackground',
    'debugIcon.breakpointForeground'
  ].map(token => [token, 'editor.background', 3])
]

const editorDetails = [
  'editorWhitespace.foreground',
  'editorError.foreground',
  'editorWarning.foreground',
  'editorInfo.foreground',
  'editorHint.foreground'
]

const hexColorPattern = /^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/i
const isHighContrast = theme => theme.type === 'hc-dark' || theme.type === 'hc-light'

export const measureContrast = (file, theme) => {
  // Only high contrast editors replace syntax with the selected foreground.
  const selectedInk = isHighContrast(theme) ? 'editor.selectionForeground' : 'editor.foreground'

  const pairs = [
    ...contrastPairs,
    ['editorBracketMatch.border', 'editor.background', 3],
    ['editor.selectionBackground', 'editor.background', isHighContrast(theme) ? 3 : 2],
    ['editor.inactiveSelectionBackground', 'editor.background', 1.5],
    ['editor.selectionBackground', 'editor.selectionHighlightBackground', 1.4, 'editor.background'],
    ['editor.selectionBackground', 'editor.inactiveSelectionBackground', 1.2, 'editor.background'],
    [selectedInk, 'editor.selectionBackground', 4.5, 'editor.background'],
    [selectedInk, 'editor.inactiveSelectionBackground', 4.5, 'editor.background']
  ]

  for (const token of editorDetails) {
    pairs.push(
      [token, 'editor.background', 3],
      [token, 'editor.selectionBackground', 3, 'editor.background'],
      [token, 'editor.inactiveSelectionBackground', 3, 'editor.background']
    )
  }

  const colors = new Map(Object.entries(theme.colors))

  return pairs.map(([foreground, background, minimum, canvas]) => {
    const missing = [foreground, background, canvas].filter(key => key && !colors.has(key))

    if (missing.length) throw new Error(`${file} is missing colors required for contrast check: ${missing.join(', ')}`)

    const ratio = contrastRatio(colors.get(foreground), colors.get(background), colors.get(canvas))

    return { foreground, background, minimum, ratio }
  })
}

const syntaxInks = theme => [
  ['editor.foreground', theme.colors['editor.foreground']],
  ...theme.tokenColors.map(rule => [rule.name || rule.scope, rule.settings?.foreground]),
  ...Object.entries(theme.semanticTokenColors || {}).map(([name, value]) => [
    `semantic "${name}"`, typeof value === 'string' ? value : value?.foreground
  ]),
  ...Object.entries(theme.colors).filter(([key]) => key.startsWith('editorBracketHighlight.'))
].filter(([, foreground]) => foreground)

const editorLayers = [
  [],
  ['diffEditor.insertedLineBackground'],
  ['diffEditor.insertedLineBackground', 'diffEditor.insertedTextBackground'],
  ['diffEditor.removedLineBackground'],
  ['diffEditor.removedLineBackground', 'diffEditor.removedTextBackground'],
  ['editor.stackFrameHighlightBackground'],
  ['editor.focusedStackFrameHighlightBackground']
]

export const measureTokenContrast = theme => {
  const colors = new Map(Object.entries(theme.colors))
  const syntax = syntaxInks(theme)
  const results = []

  const measure = (layers, inks) => {
    const background = layers.join(' + ')
    const fill = layers.reduce((canvas, key) => compositeHex(colors.get(key), canvas), colors.get('editor.background'))

    for (const [name, foreground] of inks) {
      results.push({ name, foreground, background, ratio: contrastRatio(foreground, fill) })
    }
  }

  for (const key of ['editor.lineHighlightBackground', 'editor.selectionHighlightBackground', 'editor.wordHighlightStrongBackground', 'editorBracketMatch.background']) {
    measure([key], syntax)
  }

  // VS Code draws the changed line and changed characters above the selection.
  // In high contrast, selected ink also wins over matches and debug values.
  for (const base of ['editor.background', 'editor.selectionBackground', 'editor.inactiveSelectionBackground']) {
    const replaceInk = isHighContrast(theme) && base !== 'editor.background'
    const inks = replaceInk ? [['editor.selectionForeground', colors.get('editor.selectionForeground')]] : syntax

    for (const overlay of editorLayers) {
      const layers = [base, ...overlay]

      measure(layers, inks)

      for (const [ink, fill] of inlinePairs) {
        const name = replaceInk ? 'editor.selectionForeground' : ink

        measure([...layers, fill], [[name, colors.get(name)]])
      }
    }
  }

  return results
}

const validateTokenContrast = (file, theme) => {
  const errors = measureTokenContrast(theme)
    .filter(({ ratio }) => ratio < 4.5)
    .map(({ name, foreground, background, ratio }) => `${name} ${foreground} on ${background}: ${ratio.toFixed(2)} (min 4.5)`)

  if (errors.length > 0) {
    throw new Error(`${file} has token contrast violations:\n  ${errors.join('\n  ')}`)
  }
}

// eslint-disable-next-line complexity -- The scanner deliberately handles JSON strings, escapes, and nested objects without parsing away duplicates.
const findDuplicateColorKeys = raw => {
  const colorsMatch = raw.match(/"colors"\s*:\s*\{/)

  if (!colorsMatch) return []

  // Walk the raw text from the opening { of the colors object, tracking brace
  // depth while skipping over string contents so escaped braces inside values
  // or comments don't corrupt the depth count.
  let i = colorsMatch.index + colorsMatch[0].length
  let depth = 1

  while (i < raw.length && depth > 0) {
    switch (raw.at(i)) {
      case '"': {
        i++

        while (i < raw.length && raw.at(i) !== '"') {
          if (raw.at(i) === '\\') i++

          i++
        }

        break
      }

      case '{': {
        depth++

        break
      }

      case '}': {
        depth--

        break
      }
    // No default
    }

    i++
  }

  const colorsBlock = raw.slice(colorsMatch.index + colorsMatch[0].length, i - 1)
  const seen = new Set()
  const duplicates = new Set()
  const keyPattern = /^\s*"([^"]+)"\s*:/gm
  let match

  while ((match = keyPattern.exec(colorsBlock))) {
    if (seen.has(match[1])) {
      duplicates.add(match[1])
    }

    seen.add(match[1])
  }

  return [...duplicates]
}

const validateHexMap = (file, colors) => {
  for (const [key, value] of Object.entries(colors)) {
    if (typeof value !== 'string') {
      throw new Error(`${file} colors.${key} must be a string color value`)
    }

    if (!hexColorPattern.test(value)) {
      throw new Error(`${file} colors.${key} has invalid hex color ${value}`)
    }
  }
}

const validateThemeColorParity = themes => {
  if (themes.length < 2) return

  const [baseTheme] = themes
  const baseKeys = new Set(Object.keys(baseTheme.theme.colors))

  for (const { file, theme } of themes.slice(1)) {
    const keys = new Set(Object.keys(theme.colors))
    const missing = [...baseKeys].filter(key => !keys.has(key)).sort()
    const extra = [...keys].filter(key => !baseKeys.has(key)).sort()

    if (missing.length > 0 || extra.length > 0) {
      const details = [
        missing.length > 0 ? `missing ${missing.join(', ')}` : '',
        extra.length > 0 ? `extra ${extra.join(', ')}` : ''
      ].filter(Boolean).join('; ')

      throw new Error(`${file} colors must match ${baseTheme.file}: ${details}`)
    }
  }
}

const readTheme = file => {
  const raw = readFileSync(file, 'utf8')

  const cleanRaw = raw
    .replaceAll(/\/\*[\s\S]*?\*\//g, '')
    .replaceAll(/^\s*\/\/.*$/gm, '')

  const theme = JSON.parse(cleanRaw)
  const duplicateColorKeys = findDuplicateColorKeys(raw)

  if (!theme.name || !theme.type || !theme.colors || !theme.tokenColors) {
    throw new Error(`${file} is missing required theme sections`)
  }

  if (duplicateColorKeys.length > 0) {
    throw new Error(`${file} has duplicate color keys: ${duplicateColorKeys.join(', ')}`)
  }

  if (theme.semanticHighlighting !== true) {
    throw new Error(`${file} must enable semanticHighlighting`)
  }

  return theme
}

export const validateThemes = (files = themeFiles) => {
  const parsedThemes = []

  for (const file of files) {
    const theme = readTheme(file)

    parsedThemes.push({ file, theme })

    validateHexMap(file, theme.colors)

    const colorMap = new Map(Object.entries(theme.colors))

    for (const key of [...requiredColorKeys, ...modernSurfaceColorKeys]) {
      if (!colorMap.get(key)) {
        throw new Error(`${file} is missing colors.${key}`)
      }
    }

    for (const { foreground, background, minimum, ratio } of measureContrast(file, theme)) {
      if (ratio < minimum) {
        throw new Error(`${file} ${foreground} on ${background} contrast is ${ratio.toFixed(2)}; expected ${minimum}`)
      }
    }

    validateTokenContrast(file, theme)
  }

  validateThemeColorParity(parsedThemes)

  return files.length
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`Validated ${validateThemes()} theme files`)
}
