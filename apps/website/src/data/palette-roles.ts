/**
 * The twelve palette roles that color the website: the headline chart, each tool's page, the
 * directory cells and the strip above the footer. Every value is read from the published
 * themes, so the site cannot drift from what the editor shows.
 */
import { hexToRgb } from '@santi020k/theme'
import dark from '@santi020k/theme/shiki/santi020k-dark.json' with { type: 'json' }
import light from '@santi020k/theme/shiki/santi020k-light.json' with { type: 'json' }

import type { products } from './products.js'

type ProductSlug = (typeof products)[number]['slug']
type SyntaxTheme = typeof dark | typeof light

const PAPER = '#fafafa'
const INK = '#141414'

/** The color a theme gives to a TextMate scope. */
const scopeColor = (theme: SyntaxTheme, scope: string): string => {
  const rule = theme.tokenColors.find(({ scope: scopes }) => [scopes].flat().includes(scope))
  const color = rule?.settings.foreground

  if (!color) throw new Error(`${theme.name} has no color for the ${scope} scope`)

  return color
}

const luminance = (hex: string): number => {
  const [red, green, blue] = hexToRgb(hex).map(channel => {
    const value = channel / 255

    return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0)
}

export const contrastRatio = (first: string, second: string): number => {
  const [lighter = 0, darker = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a)

  return (lighter + 0.05) / (darker + 0.05)
}

/** The more readable of the two canvases, used for text set on a role. */
export const readableInk = (background: string): string =>
  contrastRatio(PAPER, background) >= contrastRatio(INK, background) ? PAPER : INK

const roleSources = [
  { id: 'canvas', name: 'Canvas', read: (theme: SyntaxTheme) => theme.colors['editor.background'] },
  { id: 'sidebar', name: 'Sidebar', read: (theme: SyntaxTheme) => theme.colors['sideBar.background'] },
  { id: 'line', name: 'Line', read: (theme: SyntaxTheme) => theme.colors['panel.border'] },
  { id: 'gutter', name: 'Gutter', read: (theme: SyntaxTheme) => theme.colors['editorLineNumber.foreground'] },
  { id: 'text', name: 'Text', read: (theme: SyntaxTheme) => theme.colors['editor.foreground'] },
  { id: 'selection', name: 'Selection', read: (theme: SyntaxTheme) => theme.colors['editor.selectionBackground'] },
  { id: 'keyword', name: 'Keyword', read: (theme: SyntaxTheme) => scopeColor(theme, 'keyword.control') },
  { id: 'type', name: 'Type', read: (theme: SyntaxTheme) => scopeColor(theme, 'entity.name.type') },
  { id: 'function', name: 'Function', read: (theme: SyntaxTheme) => scopeColor(theme, 'entity.name.function') },
  { id: 'string', name: 'String', read: (theme: SyntaxTheme) => scopeColor(theme, 'string') },
  { id: 'number', name: 'Number', read: (theme: SyntaxTheme) => scopeColor(theme, 'constant.numeric') },
  { id: 'error', name: 'Error', read: (theme: SyntaxTheme) => theme.colors['editorError.foreground'] }
] as const

export type PaletteRoleId = (typeof roleSources)[number]['id']

export interface PaletteRole {
  id: PaletteRoleId
  name: string
  dark: string
  light: string
}

export const paletteRoles: PaletteRole[] = roleSources.map(({ id, name, read }) => ({
  id,
  name,
  dark: read(dark),
  light: read(light)
}))

/** Each tool keeps one role as its color across the directory, the menu and its own page. */
export const productRoles: Record<ProductSlug, PaletteRoleId> = {
  vscode: 'keyword',
  chrome: 'type',
  terminal: 'canvas',
  zed: 'string',
  codex: 'line',
  raycast: 'error',
  slack: 'selection',
  jetbrains: 'number',
  xcode: 'sidebar',
  iphone: 'text',
  obsidian: 'gutter',
  neovim: 'function'
}

const isProductSlug = (slug: string): slug is ProductSlug => Object.hasOwn(productRoles, slug)

/** The role for a route such as /vscode/ or /terminal/docs/; undefined outside the tools. */
export const roleForPath = (pathname: string): PaletteRoleId | undefined => {
  const [slug = ''] = pathname.split('/').filter(Boolean)

  return isProductSlug(slug) ? productRoles[slug] : undefined
}

const declarations = (mode: 'dark' | 'light'): string =>
  paletteRoles.map(role => `--role-${role.id}:${role[mode]};--on-${role.id}:${readableInk(role[mode])}`).join(';')

/** Roles that are surfaces of the page itself, so a field in one of them follows the appearance. */
const surfaceRoles = new Set<PaletteRoleId>(['canvas', 'sidebar', 'line'])

/**
 * The color a tool fills a large area with. Accent roles keep the dark theme's value in both
 * appearances: the light theme's values are made for thin text and turn heavy at this size.
 */
export const fieldColor = (role: PaletteRole, mode: 'dark' | 'light'): string =>
  mode === 'light' && surfaceRoles.has(role.id) ? role.light : role.dark

const fields = (mode: 'dark' | 'light'): string =>
  paletteRoles
    .map(
      role =>
        `--field-${role.id}:${fieldColor(role, mode)};--on-field-${role.id}:${readableInk(fieldColor(role, mode))}`
    )
    .join(';')

/**
 * `--role-*` is the color a role has in the current appearance, `--field-*` the color of a large
 * area. Each has its readable ink in `--on-*` and `--on-field-*`.
 */
export const paletteRoleCss = `:root{${declarations('dark')};${fields('dark')}}:root[data-theme=light]{${declarations('light')};${fields('light')}}`
