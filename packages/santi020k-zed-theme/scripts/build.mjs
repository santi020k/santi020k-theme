import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { readPortPalette } from '../../../scripts/lib/port-palette.mjs'

const root = resolve(import.meta.dirname, '..')
const vscodeThemeRoot = resolve(root, '..', 'santi020k-theme', 'themes')
const outputPath = resolve(root, 'themes', 'santi020k.json')
const stripJsonComments = raw => raw.replaceAll(/\/\*[\s\S]*?\*\//g, '').replaceAll(/^\s*\/\/.*$/gm, '')

const readVSCodeTheme = variant => {
  const path = resolve(
    vscodeThemeRoot, `santi020k-${variant}-color-theme.json`
  )

  const raw = readFileSync(path, 'utf8')

  return JSON.parse(stripJsonComments(raw))
}

const hex = (colors, token, fallback = null) => colors[token] ?? fallback

const getSemanticColor = (semanticTokenColors, token, fallback = null) => {
  const value = semanticTokenColors?.[token]

  if (!value) return fallback

  if (typeof value === 'string') return value

  if (typeof value === 'object' && 'foreground' in value)
    return value.foreground ?? fallback

  return fallback
}

const getSemanticFlag = (semanticTokenColors, token, flag) => {
  const value = semanticTokenColors?.[token]

  return typeof value === 'object' ? Boolean(value[flag]) : false
}

const syntaxStyle = (color, extra = {}) => ({
  color,
  font_style: extra.font_style ?? null,
  font_weight: extra.font_weight ?? null,
  background_color: extra.background_color ?? null
})

const buildTheme = variant => {
  const vscode = readVSCodeTheme(variant)
  const palette = readPortPalette(variant, vscode)
  const colors = vscode.colors
  const semantic = vscode.semanticTokenColors ?? {}
  const dark = variant === 'dark'

  const syntaxColors = {
    ...palette,
    enum: getSemanticColor(semantic, 'enum', palette.class),
    method: getSemanticColor(semantic, 'method', palette.function),
    variable: getSemanticColor(semantic, 'variable', palette.foreground),
    decorator: getSemanticColor(semantic, 'decorator', palette.warning),
    regexp: getSemanticColor(semantic, 'regexp', palette.string),
    macro: getSemanticColor(semantic, 'macro', palette.warning),
    typeParameter: getSemanticColor(semantic, 'typeParameter', palette.type),
    enumMember: getSemanticColor(semantic, 'enumMember', palette.number)
  }

  return {
    name: dark ? 'Santi020k Dark' : 'Santi020k Light',
    appearance: dark ? 'dark' : 'light',
    style: {
      accents: [
        hex(colors, 'tab.activeBorder', hex(colors, 'textLink.foreground')),
        hex(colors, 'textLink.foreground'),
        hex(colors, 'textLink.activeForeground')
      ],
      background: hex(colors, 'editor.background'),
      'background.appearance': 'opaque',
      border: hex(colors, 'editorGroup.border', hex(colors, 'panel.border')),
      'border.disabled': hex(
        colors, 'window.inactiveBorder', hex(colors, 'panel.border')
      ),
      'border.focused': hex(
        colors, 'focusBorder', hex(colors, 'tab.activeBorder')
      ),
      'border.selected': hex(colors, 'focusBorder'),
      'border.transparent': '#00000000',
      'border.variant': hex(
        colors, 'tab.border', hex(colors, 'sideBar.border')
      ),
      conflict: palette.warning,
      'conflict.background': hex(
        colors, 'mergeEditor.conflict.input1.background', hex(colors, 'editor.lineHighlightBackground')
      ),
      'conflict.border': hex(
        colors, 'mergeEditor.conflict.unhandledFocused.border', hex(colors, 'editorError.foreground')
      ),
      created: palette.success,
      'created.background': hex(
        colors, 'diffEditor.insertedLineBackground', hex(colors, 'terminal.ansiGreen')
      ),
      'created.border': hex(
        colors, 'editorGutter.addedBackground', hex(colors, 'terminal.ansiGreen')
      ),
      deleted: palette.error,
      'deleted.background': hex(
        colors, 'diffEditor.removedLineBackground', hex(colors, 'terminal.ansiRed')
      ),
      'deleted.border': hex(
        colors, 'editorGutter.deletedBackground', hex(colors, 'terminal.ansiRed')
      ),
      'drop_target.background': hex(
        colors, 'editorGroup.dropBackground', hex(colors, 'selection.background')
      ),
      'editor.active_line.background': hex(
        colors, 'editor.lineHighlightBackground'
      ),
      'editor.active_line_number': hex(
        colors, 'editorLineNumber.activeForeground'
      ),
      'editor.active_wrap_guide': hex(
        colors, 'editorIndentGuide.activeBackground1'
      ),
      'editor.background': hex(colors, 'editor.background'),
      'editor.document_highlight.bracket_background': hex(
        colors, 'editorBracketMatch.background'
      ),
      'editor.document_highlight.read_background': hex(colors, 'editor.wordHighlightBackground'),
      'editor.document_highlight.write_background': hex(colors, 'editor.wordHighlightStrongBackground'),
      'editor.foreground': hex(colors, 'editor.foreground'),
      'editor.gutter.background': hex(colors, 'editor.background'),
      'editor.highlighted_line.background': hex(
        colors, 'editor.lineHighlightBackground'
      ),
      'editor.indent_guide': hex(colors, 'editorIndentGuide.background1'),
      'editor.indent_guide_active': hex(
        colors, 'editorIndentGuide.activeBackground1'
      ),
      'editor.invisible': palette.whitespace,
      'editor.line_number': hex(colors, 'editorLineNumber.foreground'),
      'editor.subheader.background': hex(
        colors, 'sideBarSectionHeader.background', hex(colors, 'panelSectionHeader.background')
      ),
      'editor.wrap_guide': hex(colors, 'editorRuler.foreground'),
      'element.active': hex(colors, 'list.inactiveSelectionBackground'),
      'element.background': hex(
        colors, 'editorWidget.background', hex(colors, 'sideBar.background')
      ),
      'element.disabled': hex(
        colors, 'sideBar.background', hex(colors, 'window.inactiveBorder')
      ),
      'element.hover': hex(
        colors, 'list.hoverBackground', hex(colors, 'tab.hoverBackground')
      ),
      'element.selected': hex(colors, 'list.activeSelectionBackground'),
      'elevated_surface.background': hex(
        colors, 'editorWidget.background', hex(colors, 'menu.background')
      ),
      error: palette.error,
      'error.background': hex(
        colors, 'diffEditor.removedLineBackground', hex(colors, 'terminal.ansiRed')
      ),
      'error.border': hex(colors, 'editorError.foreground'),
      'ghost_element.active': hex(colors, 'list.inactiveSelectionBackground'),
      'ghost_element.background': '#00000000',
      'ghost_element.disabled': '#00000000',
      'ghost_element.hover': hex(
        colors, 'list.hoverBackground', hex(colors, 'tab.hoverBackground')
      ),
      'ghost_element.selected': hex(colors, 'list.activeSelectionBackground'),
      hidden: hex(colors, 'disabledForeground'),
      'hidden.background': '#00000000',
      'hidden.border': hex(
        colors, 'window.inactiveBorder', hex(colors, 'panel.border')
      ),
      hint: palette.muted,
      'hint.background': hex(colors, 'editor.lineHighlightBackground'),
      'hint.border': hex(colors, 'editorHint.foreground'),
      icon: hex(colors, 'icon.foreground'),
      'icon.accent': hex(colors, 'textLink.foreground'),
      'icon.disabled': hex(colors, 'disabledForeground'),
      'icon.muted': hex(colors, 'disabledForeground'),
      'icon.placeholder': hex(colors, 'disabledForeground'),
      ignored: palette.muted,
      'ignored.background': '#00000000',
      'ignored.border': hex(
        colors, 'tab.border', hex(colors, 'sideBar.border')
      ),
      info: palette.info,
      'info.background': hex(colors, 'editor.lineHighlightBackground'),
      'info.border': hex(
        colors, 'editorInfo.foreground', hex(colors, 'textLink.foreground')
      ),
      'link_text.hover': hex(
        colors, 'textLink.activeForeground', hex(colors, 'textLink.foreground')
      ),
      modified: palette.accent,
      'modified.background': hex(colors, 'editor.selectionHighlightBackground'),
      'modified.border': hex(
        colors, 'textLink.foreground', hex(colors, 'editorInfo.foreground')
      ),
      'pane.focused_border': hex(colors, 'focusBorder'),
      'pane_group.border': hex(
        colors, 'editorGroup.border', hex(colors, 'panel.border')
      ),
      'panel.background': hex(
        colors, 'panel.background', hex(colors, 'sideBar.background')
      ),
      'panel.focused_border': hex(colors, 'focusBorder'),
      'panel.indent_guide': hex(
        colors, 'tree.indentGuidesStroke', hex(colors, 'editorIndentGuide.background1')
      ),
      'panel.indent_guide_active': hex(
        colors, 'tree.indentGuidesStroke', hex(colors, 'editorIndentGuide.activeBackground1')
      ),
      'panel.indent_guide_hover': hex(
        colors, 'list.hoverBackground', hex(colors, 'tree.indentGuidesStroke')
      ),
      // The first player controls local selections. Keep Zed's other collaborator colors.
      players: [{
        cursor: hex(colors, 'editorCursor.foreground'),
        background: hex(colors, 'editorCursor.foreground'),
        selection: hex(colors, 'editor.selectionBackground')
      }],
      predictive: palette.muted,
      'predictive.background': hex(
        colors, 'editor.inlineValuesBackground', hex(colors, 'editorGhostText.foreground')
      ),
      'predictive.border': hex(
        colors, 'textLink.foreground', hex(colors, 'editorInfo.foreground')
      ),
      renamed: palette.info,
      'renamed.background': hex(colors, 'editor.symbolHighlightBackground'),
      'renamed.border': hex(colors, 'tab.activeBorder'),
      'scrollbar.thumb.background': hex(
        colors, 'scrollbarSlider.background', hex(colors, 'editor.lineHighlightBackground')
      ),
      'scrollbar.thumb.border': hex(
        colors, 'scrollbarSlider.hoverBackground', hex(colors, 'panel.border')
      ),
      'scrollbar.thumb.hover_background': hex(
        colors, 'scrollbarSlider.hoverBackground', hex(colors, 'list.hoverBackground')
      ),
      'scrollbar.track.background': '#00000000',
      'scrollbar.track.border': '#00000000',
      'search.match_background': palette.highlight,
      'status_bar.background': hex(colors, 'statusBar.background'),
      success: palette.success,
      'success.background': hex(
        colors, 'diffEditor.insertedLineBackground', hex(colors, 'terminal.ansiGreen')
      ),
      'success.border': hex(
        colors, 'editorGutter.addedBackground', hex(colors, 'terminal.ansiGreen', '#28a745')
      ),
      'surface.background': hex(
        colors, 'sideBar.background', hex(colors, 'panel.background')
      ),
      syntax: {
        attribute: syntaxStyle(syntaxColors.property),
        boolean: syntaxStyle(syntaxColors.enum, { font_style: 'italic' }),
        comment: syntaxStyle(syntaxColors.comment, {
          font_style: getSemanticFlag(semantic, 'comment', 'italic') ?
            'italic' :
            null
        }),
        'comment.doc': syntaxStyle(syntaxColors.comment, {
          font_style: 'italic'
        }),
        constant: syntaxStyle(syntaxColors.enumMember),
        constructor: syntaxStyle(syntaxColors.type),
        embedded: syntaxStyle(hex(colors, 'editor.foreground')),
        emphasis: syntaxStyle(null, { font_style: 'italic' }),
        enum: syntaxStyle(syntaxColors.enum),
        function: syntaxStyle(syntaxColors.function),
        'function.method': syntaxStyle(syntaxColors.method),
        'function.special': syntaxStyle(syntaxColors.decorator),
        hint: syntaxStyle(palette.muted),
        keyword: syntaxStyle(syntaxColors.keyword, {
          font_style: getSemanticFlag(semantic, 'keyword', 'italic') ?
            'italic' :
            null
        }),
        label: syntaxStyle(syntaxColors.variable),
        link_text: syntaxStyle(palette.accent),
        link_uri: syntaxStyle(palette.accent),
        number: syntaxStyle(syntaxColors.number),
        operator: syntaxStyle(syntaxColors.operator),
        predictive: syntaxStyle(palette.muted, { font_style: 'italic' }),
        preproc: syntaxStyle(syntaxColors.macro),
        primary: syntaxStyle(hex(colors, 'editor.foreground')),
        property: syntaxStyle(syntaxColors.property),
        punctuation: syntaxStyle(palette.muted),
        'punctuation.bracket': syntaxStyle(
          hex(
            colors, 'editorBracketHighlight.foreground1', syntaxColors.operator
          )
        ),
        'punctuation.delimiter': syntaxStyle(syntaxColors.operator),
        'punctuation.list_marker': syntaxStyle(palette.muted),
        string: syntaxStyle(syntaxColors.string),
        'string.escape': syntaxStyle(syntaxColors.number),
        'string.regex': syntaxStyle(syntaxColors.regexp),
        tag: syntaxStyle(syntaxColors.keyword),
        'text.literal': syntaxStyle(syntaxColors.string),
        title: syntaxStyle(syntaxColors.variable),
        type: syntaxStyle(syntaxColors.type),
        variable: syntaxStyle(syntaxColors.variable),
        'variable.parameter': syntaxStyle(syntaxColors.parameter),
        variant: syntaxStyle(syntaxColors.typeParameter)
      },
      'tab.active_background': hex(colors, 'tab.activeBackground'),
      'tab.inactive_background': hex(colors, 'tab.inactiveBackground'),
      'tab_bar.background': hex(
        colors, 'titleBar.activeBackground', hex(colors, 'activityBar.background')
      ),
      'terminal.ansi.background': hex(colors, 'terminal.background'),
      'terminal.ansi.black': hex(colors, 'terminal.ansiBlack'),
      'terminal.ansi.blue': hex(colors, 'terminal.ansiBlue'),
      'terminal.ansi.bright_black': hex(colors, 'terminal.ansiBrightBlack'),
      'terminal.ansi.bright_blue': hex(colors, 'terminal.ansiBrightBlue'),
      'terminal.ansi.bright_cyan': hex(colors, 'terminal.ansiBrightCyan'),
      'terminal.ansi.bright_green': hex(colors, 'terminal.ansiBrightGreen'),
      'terminal.ansi.bright_magenta': hex(colors, 'terminal.ansiBrightMagenta'),
      'terminal.ansi.bright_red': hex(colors, 'terminal.ansiBrightRed'),
      'terminal.ansi.bright_white': hex(colors, 'terminal.ansiBrightWhite'),
      'terminal.ansi.bright_yellow': hex(colors, 'terminal.ansiBrightYellow'),
      'terminal.ansi.cyan': hex(colors, 'terminal.ansiCyan'),
      'terminal.ansi.dim_black': hex(colors, 'terminal.ansiBlack'),
      'terminal.ansi.dim_blue': hex(colors, 'terminal.ansiBlue'),
      'terminal.ansi.dim_cyan': hex(colors, 'terminal.ansiCyan'),
      'terminal.ansi.dim_green': hex(colors, 'terminal.ansiGreen'),
      'terminal.ansi.dim_magenta': hex(colors, 'terminal.ansiMagenta'),
      'terminal.ansi.dim_red': hex(colors, 'terminal.ansiRed'),
      'terminal.ansi.dim_white': hex(colors, 'terminal.ansiWhite'),
      'terminal.ansi.dim_yellow': hex(colors, 'terminal.ansiYellow'),
      'terminal.ansi.green': hex(colors, 'terminal.ansiGreen'),
      'terminal.ansi.magenta': hex(colors, 'terminal.ansiMagenta'),
      'terminal.ansi.red': hex(colors, 'terminal.ansiRed'),
      'terminal.ansi.white': hex(colors, 'terminal.ansiWhite'),
      'terminal.ansi.yellow': hex(colors, 'terminal.ansiYellow'),
      'terminal.background': hex(colors, 'terminal.background'),
      'terminal.bright_foreground': hex(
        colors, 'terminal.ansiBrightWhite', hex(colors, 'terminal.foreground')
      ),
      'terminal.dim_foreground': hex(
        colors, 'editorLineNumber.foreground', hex(colors, 'terminal.foreground')
      ),
      'terminal.foreground': hex(colors, 'terminal.foreground'),
      text: hex(colors, 'foreground'),
      'text.accent': palette.accent,
      'text.disabled': hex(colors, 'disabledForeground'),
      'text.muted': palette.muted,
      'text.placeholder': hex(colors, 'disabledForeground'),
      'title_bar.background': hex(colors, 'titleBar.activeBackground'),
      'title_bar.inactive_background': hex(
        colors, 'titleBar.inactiveBackground', hex(colors, 'titleBar.activeBackground')
      ),
      'toolbar.background': hex(
        colors, 'sideBar.background', hex(colors, 'titleBar.activeBackground')
      ),
      unreachable: hex(colors, 'disabledForeground'),
      'unreachable.background': '#00000000',
      'unreachable.border': hex(
        colors, 'window.inactiveBorder', hex(colors, 'panel.border')
      ),
      warning: palette.warning,
      'warning.background': hex(colors, 'editor.findMatchHighlightBackground'),
      'warning.border': hex(
        colors, 'editorWarning.foreground', hex(colors, 'terminal.ansiYellow')
      )
    }
  }
}

const themeFamily = {
  $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
  name: 'Santi020k Theme',
  author: 'Santiago Molina',
  themes: [buildTheme('dark'), buildTheme('light')]
}

writeFileSync(outputPath, `${JSON.stringify(themeFamily, null, 2)}\n`)

console.log(`✓ Generated ${outputPath}`)
