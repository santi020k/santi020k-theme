import { readPortPalette } from '../../scripts/lib/port-palette.mjs'

const xcodeColors = appearance => {
  const p = readPortPalette(appearance)

  return {
    background: p.background,
    foreground: p.foreground,
    selection: p.selection,
    currentLine: p.currentLine,
    whitespace: p.whitespace,
    border: p.border,
    caret: p.accent,
    muted: p.muted,
    info: p.info,
    comment: p.comment,
    docComment: p.comment,
    docKeyword: p.accent,
    keyword: p.keyword,
    string: p.string,
    number: p.number,
    type: p.class,
    systemType: p.type,
    function: p.function,
    systemFunction: p.function,
    variable: p.parameter,
    systemVariable: p.property,
    attribute: p.property,
    preprocessor: p.warning,
    url: p.accent,
    error: p.error,
    warning: p.warning,
    success: p.success
  }
}

export const xcodeThemes = [
  { appearance: 'dark', name: 'Santi020k Dark', colors: xcodeColors('dark') },
  { appearance: 'light', name: 'Santi020k Light', colors: xcodeColors('light') }
]
