import { readFileSync } from 'node:fs'

import { writeFileAtomicSync } from './atomic-write.mjs'
import { fromExtensionPackage } from './paths.mjs'
import { baseThemeVariants } from './variants.mjs'

const source = baseThemeVariants.find(({ mode }) => mode === 'light')
const variant = baseThemeVariants.find(({ mode }) => mode === 'hc-light')
const themePath = fromExtensionPackage(source.path)
const outputPath = fromExtensionPackage(variant.path)
const raw = readFileSync(themePath, 'utf8')
const theme = JSON.parse(raw.replaceAll(/\/\*[\s\S]*?\*\//g, '').replaceAll(/^\s*\/\/.*$/gm, ''))

theme.name = variant.label

theme.type = variant.mode

// Light syntax already clears 4.5:1 on violet and 9:1 on white.
// High contrast editors replace syntax ink on both active and inactive selections.
theme.colors = {
  ...theme.colors,
  foreground: '#161616',
  'editor.background': '#ffffff',
  'editor.foreground': '#161616',
  'editorGroup.emptyBackground': '#ffffff',
  'editorStickyScroll.background': '#ffffff',
  'multiDiffEditor.background': '#ffffff',
  'notebook.editorBackground': '#ffffff',
  'minimap.background': '#ffffff',
  'tab.activeBackground': '#ffffff',
  'tab.activeForeground': '#161616',
  'tab.activeBorder': '#6319be',
  'sideBar.foreground': '#262626',
  'statusBar.foreground': '#262626',
  'input.background': '#ffffff',
  'input.foreground': '#161616',
  'editor.selectionBackground': '#4a148f',
  'editor.selectionForeground': '#ffffff',
  'editor.inactiveSelectionBackground': '#511db4',
  'editor.inlineValuesBackground': '#48484814',
  'editorInlayHint.background': '#48484814',
  'editorInlayHint.parameterBackground': '#48484814',
  'editorInlayHint.typeBackground': '#48484814',
  'editorError.foreground': '#f56350',
  'editorWarning.foreground': '#cc8500',
  'editorInfo.foreground': '#a777ff',
  'editorHint.foreground': '#939393',
  'terminal.background': '#ffffff',
  'terminal.foreground': '#161616',
  'terminal.selectionBackground': '#4a148f',
  'terminal.selectionForeground': '#ffffff',
  'terminal.inactiveSelectionBackground': '#6319be',
  'editor.selectionHighlightBorder': '#6319be',
  'editor.wordHighlightStrongBorder': '#6319be',
  'editor.findMatchHighlightBorder': '#905600',
  'editorLineNumber.foreground': '#484848',
  'editorLineNumber.activeForeground': '#4a148f',
  'editorWhitespace.foreground': '#939393',
  'editorIndentGuide.activeBackground1': '#484848',
  'list.focusOutline': '#161616',
  'list.focusAndSelectionOutline': '#161616',
  'list.inactiveFocusOutline': '#484848',
  'menu.selectionBorder': '#161616',
  'menubar.selectionBorder': '#161616',
  'peekView.border': '#6319be',
  'peekViewTitle.background': '#e6e6e6',
  'breadcrumb.foreground': '#161616',
  'widget.border': '#484848',
  'editorWidget.border': '#484848',
  'editorHoverWidget.border': '#484848',
  'editorSuggestWidget.border': '#484848',
  'input.border': '#484848',
  'dropdown.border': '#484848',
  'checkbox.border': '#484848'
}

writeFileAtomicSync(outputPath, JSON.stringify(theme, null, 2))

console.log('HC Light theme generated at:', outputPath)
