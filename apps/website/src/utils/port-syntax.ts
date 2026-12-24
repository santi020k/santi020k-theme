/**
 * The editor ports follow the VS Code palette, but each editor has its own rules for keywords,
 * comments and italics. These readers take that part from the theme file each port ships, so a
 * preview shows what the editor will show.
 */
import jetbrainsDark from '../../../../packages/santi020k-jetbrains-theme/src/main/resources/themes/Santi020kDark.xml?raw'
import jetbrainsLight from '../../../../packages/santi020k-jetbrains-theme/src/main/resources/themes/Santi020kLight.xml?raw'
import neovim from '../../../../packages/santi020k-neovim-theme/colors/santi020k.lua?raw'
import xcodeDark from '../../../../packages/santi020k-xcode-theme/themes/Santi020k Dark.xccolortheme?raw'
import xcodeLight from '../../../../packages/santi020k-xcode-theme/themes/Santi020k Light.xccolortheme?raw'
import zed from '../../../../packages/santi020k-zed-theme/themes/santi020k.json'
import type { EditorSlug } from '../data/code-samples'

import { type SyntaxTheme, syntaxPairs } from './syntax-theme'

interface TokenStyle {
  foreground: string
  fontStyle: string
}

/** The tokens whose style differs between editors. */
type PortSyntax = Record<'boolean' | 'comment' | 'keyword' | 'parameter', TokenStyle>

const required = <Value>(value: Value | undefined, name: string): Value => {
  if (value === undefined) throw new Error(`Missing color in the theme file: ${name}`)

  return value
}

const fontStyles: Record<string, string> = { 1: 'bold', 2: 'italic', 3: 'bold italic' }

const readJetBrains = (scheme: string): PortSyntax => {
  const read = (name: string): TokenStyle => {
    const value = required(new RegExp(`name="${name}"><value>(.*?)</value>`, 'u').exec(scheme)?.[1], name)
    const color = required(/"FOREGROUND" value="([\dA-F]+)"/iu.exec(value)?.[1], name)

    return {
      foreground: `#${color.padStart(6, '0').toLowerCase()}`,
      fontStyle: fontStyles[/"FONT_TYPE" value="(\d)"/u.exec(value)?.[1] ?? ''] ?? ''
    }
  }

  const keyword = read('DEFAULT_KEYWORD')

  return { boolean: keyword, comment: read('DEFAULT_LINE_COMMENT'), keyword, parameter: read('DEFAULT_PARAMETER') }
}

const readNeovim = (mode: 'dark' | 'light'): PortSyntax => {
  // The colorscheme lists every group twice: the dark table first, then the light one.
  const read = (name: string): TokenStyle => {
    const groups = [...neovim.matchAll(new RegExp(`\\["${name}"\\] = \\{ (.*?) \\}`, 'gu'))]
    const group = required(groups[mode === 'dark' ? 0 : 1]?.[1], name)
    const link = /link = "(.*?)"/u.exec(group)?.[1]

    if (link) return read(link)

    return {
      foreground: required(/fg = "(#[\da-f]{6})"/iu.exec(group)?.[1], name),
      fontStyle: group.includes('italic = true') ? 'italic' : ''
    }
  }

  return {
    boolean: read('@boolean'),
    comment: read('Comment'),
    keyword: read('@keyword'),
    parameter: read('@variable.parameter')
  }
}

const readXcode = (plist: string): PortSyntax => {
  const read = (name: string): TokenStyle => {
    const values = [
      ...plist.matchAll(new RegExp(`<key>xcode\\.syntax\\.${name}</key>\\s*<string>(.*?)</string>`, 'gu'))
    ].map(([, value = '']) => value)
    const channels = required(
      values.find(value => /^[\d. ]+$/u.test(value)),
      name
    )
      .split(' ')
      .slice(0, 3)

    return {
      foreground: `#${channels
        .map(channel =>
          Math.round(Number(channel) * 255)
            .toString(16)
            .padStart(2, '0')
        )
        .join('')}`,
      fontStyle: values.some(value => value.includes('Bold')) ? 'bold' : ''
    }
  }

  const keyword = read('keyword')

  return { boolean: keyword, comment: read('comment'), keyword, parameter: read('plain') }
}

const readZed = (mode: 'dark' | 'light'): PortSyntax => {
  const { syntax } = required(
    zed.themes.find(({ appearance }) => appearance === mode),
    mode
  ).style
  const read = ({ color, font_style: style }: { color: string; font_style: string | null }): TokenStyle => ({
    foreground: color,
    fontStyle: style ?? ''
  })

  return {
    boolean: read(syntax.boolean),
    comment: read(syntax.comment),
    keyword: read(syntax.keyword),
    parameter: read(syntax['variable.parameter'])
  }
}

export const portSyntax: Record<EditorSlug, Record<'dark' | 'light', PortSyntax>> = {
  jetbrains: { dark: readJetBrains(jetbrainsDark), light: readJetBrains(jetbrainsLight) },
  neovim: { dark: readNeovim('dark'), light: readNeovim('light') },
  xcode: { dark: readXcode(xcodeDark), light: readXcode(xcodeLight) },
  zed: { dark: readZed('dark'), light: readZed('light') }
}

const scopesOf = (scope: string | string[] | undefined): string[] =>
  typeof scope === 'string' ? [scope] : (scope ?? [])

const themeFor = (theme: SyntaxTheme, port: PortSyntax): SyntaxTheme => {
  const keywordColor = theme.tokenColors
    .find(({ scope }) => scopesOf(scope).includes('keyword.control'))
    ?.settings.foreground?.toLowerCase()

  const tokenColors = theme.tokenColors.map(rule => {
    const { settings } = rule

    if (scopesOf(rule.scope).some(scope => scope.includes('comment'))) return { ...rule, settings: port.comment }

    if (settings.foreground?.toLowerCase() === keywordColor) return { ...rule, settings: port.keyword }

    return { ...rule, settings: { ...settings, fontStyle: '' } }
  })

  return {
    ...theme,
    tokenColors: [
      ...tokenColors,
      { name: 'Port keywords', scope: ['keyword', 'keyword.operator.logical.lua'], settings: port.keyword },
      { name: 'Port parameters', scope: ['variable.parameter'], settings: port.parameter },
      { name: 'Port booleans', scope: ['constant.language.boolean', 'constant.language.lua'], settings: port.boolean }
    ]
  }
}

/** The dark and light theme of one editor port, for `SplitEditor` and the directory. */
export const portThemes = (slug: EditorSlug): readonly [SyntaxTheme, SyntaxTheme] => {
  const [dark, light] = syntaxPairs.standard

  return [themeFor(dark, portSyntax[slug].dark), themeFor(light, portSyntax[slug].light)]
}
