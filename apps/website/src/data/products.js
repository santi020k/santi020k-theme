/**
 * @typedef {'vscode' | 'chrome' | 'terminal' | 'zed' | 'codex' | 'raycast' | 'slack' | 'jetbrains' | 'xcode' | 'iphone' | 'obsidian' | 'neovim'} ProductSlug
 */

/** @type {Array<{slug: ProductSlug, name: string, category: string, summary: string}>} */
export const products = [
  {
    slug: 'vscode',
    name: 'VS Code',
    category: 'Editor',
    summary: 'Four color modes with regular, bold, and italic syntax.'
  },
  { slug: 'chrome', name: 'Chrome', category: 'Browser', summary: 'Coordinated tabs, toolbar, and New Tab page.' },
  {
    slug: 'terminal',
    name: 'Terminal',
    category: 'Command line',
    summary: 'Color presets, Starship prompts, and a Zsh setup.'
  },
  { slug: 'zed', name: 'Zed', category: 'Editor', summary: 'Dark and light editor themes for Zed.' },
  {
    slug: 'codex',
    name: 'Codex',
    category: 'Developer tool',
    summary: 'Importable presets for the Codex desktop app.'
  },
  { slug: 'raycast', name: 'Raycast', category: 'Launcher', summary: 'One-click theme imports for Raycast Pro.' },
  {
    slug: 'slack',
    name: 'Slack',
    category: 'Collaboration',
    summary: 'Sidebar colors and status indicators for your workspace.'
  },
  { slug: 'jetbrains', name: 'JetBrains', category: 'IDE', summary: 'Editor and interface colors for JetBrains IDEs.' },
  { slug: 'xcode', name: 'Xcode', category: 'IDE', summary: 'Native editor and debug console themes.' },
  { slug: 'iphone', name: 'iPhone', category: 'Personalization', summary: 'Paired wallpapers and an icon tint guide.' },
  {
    slug: 'obsidian',
    name: 'Obsidian',
    category: 'Notes',
    summary: 'Notes, code blocks, and navigation on desktop and mobile.'
  },
  { slug: 'neovim', name: 'Neovim', category: 'Editor', summary: 'Syntax, Tree-sitter, diagnostics, and diffs.' }
]

/** @typedef {(typeof products)[number]} Product */

const editorSlugs = new Set(['vscode', 'zed', 'jetbrains', 'xcode', 'codex', 'neovim'])
const countWords = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen'
]

export const productCountLabel = countWords[products.length] ?? String(products.length)

/** The mobile menu links to the footer's product directory when scripts are off. */
export const footerDirectoryId = 'site-directory'

/** The two groups shared by the header menu, the mobile menu, and the footer. */
export const productGroups = [
  { id: 'editors', label: 'Editors & coding', products: products.filter(product => editorSlugs.has(product.slug)) },
  { id: 'workspace', label: 'Workspace', products: products.filter(product => !editorSlugs.has(product.slug)) }
]
