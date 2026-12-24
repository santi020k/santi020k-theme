/**
 * The published theme files in the shape Shiki expects. Every code sample on the website is
 * colored with these, so a preview cannot show a color the editor does not have.
 */
import dark from '@santi020k/theme/shiki/santi020k-dark.json'
import hcDark from '@santi020k/theme/shiki/santi020k-hc-dark.json'
import hcLight from '@santi020k/theme/shiki/santi020k-hc-light.json'
import light from '@santi020k/theme/shiki/santi020k-light.json'

type ThemeFile = typeof dark | typeof light | typeof hcDark | typeof hcLight

// Shiki uses TextMate rules. The extension's additional semantic tokens need a language server.
const syntaxTheme = ({ name, colors, tokenColors }: ThemeFile, type: 'dark' | 'light') => ({
  name,
  colors,
  tokenColors,
  type
})

export type SyntaxTheme = ReturnType<typeof syntaxTheme>

const darkSyntax = syntaxTheme(dark, 'dark')

const lightSyntax = syntaxTheme(light, 'light')

/** The dark and light theme side by side, as the samples show them. */
export const syntaxPairs = {
  standard: [darkSyntax, lightSyntax],
  high: [syntaxTheme(hcDark, 'dark'), syntaxTheme(hcLight, 'light')]
} as const
