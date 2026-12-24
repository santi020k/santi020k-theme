import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createCards } from '@santi020k/og'
import { definePageMetadata } from '@santi020k/og/metadata'
import { definePresetConfig } from '@santi020k/og/presets'

import { palette, themeLayout } from './lib/og-theme-layout.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const wallpapers = 'packages/theme/assets/wallpapers'
const read = file => readFileSync(resolve(root, 'packages', file), 'utf8')
const codex = JSON.parse(read('santi020k-codex-theme/themes/santi020k-dark.codex-theme.json')).theme
const raycast = JSON.parse(read('santi020k-raycast-theme/themes/santi020k-dark.json'))
const slack = JSON.parse(read('santi020k-slack-theme/themes/santi020k-dark.json')).roles
const ghostty = Object.fromEntries(
  read('santi020k-terminal-theme/ghostty/santi020k-dark')
    .split('\n')
    .map(line => line.split(' = '))
)

/** One JSON property, colored the way the editor shows it. */
const property = (indent, name, value, comma = true) => [
  [`${' '.repeat(indent)}"${name}"`, 'property'],
  [':', 'plain'],
  [` ${JSON.stringify(value)}`, typeof value === 'string' ? 'string' : 'number'],
  ...(comma ? [[',', 'plain']] : [])
]
const setting = (name, value) => [
  [name, 'property'],
  [' =', 'plain'],
  [` ${value}`, 'string']
]
const swatch = (name, value) => [
  [name.padEnd(13), 'property'],
  [value, 'string']
]

/** What someone would paste or run for each tool. Colors come from the shipped theme files. */
const samples = {
  codex: {
    file: 'santi020k-dark.codex-theme.json',
    lines: [
      [['{', 'plain']],
      [
        ['  "theme"', 'property'],
        [': {', 'plain']
      ],
      property(4, 'accent', codex.accent),
      property(4, 'contrast', codex.contrast),
      property(4, 'ink', codex.ink),
      property(4, 'surface', codex.surface, false),
      [['  }', 'plain']],
      [['}', 'plain']]
    ]
  },
  jetbrains: {
    file: 'Workspace.kt',
    lines: [
      [['// Editor and interface colors', 'comment']],
      [
        ['data class', 'keyword'],
        [' Workspace', 'type'],
        ['(', 'plain']
      ],
      [
        ['  val', 'keyword'],
        [' theme:', 'plain'],
        [' String', 'type'],
        [' =', 'plain'],
        [' "dark"', 'string']
      ],
      [
        ['  val', 'keyword'],
        [' tabs:', 'plain'],
        [' Int', 'type'],
        [' =', 'plain'],
        [' 4', 'number']
      ],
      [[')', 'plain']],
      [
        ['fun', 'keyword'],
        [' focus', 'function'],
        ['() = Workspace()', 'plain']
      ]
    ]
  },
  neovim: {
    file: 'init.lua',
    lines: [
      [
        ['vim.opt.termguicolors', 'property'],
        [' =', 'plain'],
        [' true', 'number']
      ],
      [
        ['vim.opt.background', 'property'],
        [' =', 'plain'],
        [' "dark"', 'string']
      ],
      [
        ['vim.cmd.', 'plain'],
        ['colorscheme', 'function'],
        ['("', 'plain'],
        ['santi020k', 'string'],
        ['")', 'plain']
      ]
    ]
  },
  ports: {
    file: 'ghostty/santi020k-dark',
    lines: [
      [['# Santi020k Dark', 'comment']],
      setting('background', ghostty.background),
      setting('foreground', ghostty.foreground),
      setting('cursor-color', ghostty['cursor-color']),
      setting('cursor-text', ghostty['cursor-text']),
      setting('selection-background', ghostty['selection-background']),
      setting('search-background', ghostty['search-background'])
    ]
  },
  raycast: {
    file: 'santi020k-dark.json',
    lines: [
      [['{', 'plain']],
      property(2, 'name', raycast.name),
      property(2, 'appearance', raycast.appearance),
      [
        ['  "colors"', 'property'],
        [': {', 'plain']
      ],
      property(4, 'background', raycast.colors.background),
      property(4, 'selection', raycast.colors.selection),
      property(4, 'purple', raycast.colors.purple, false),
      [['  }', 'plain']]
    ]
  },
  slack: {
    file: 'Slack dark',
    lines: [
      swatch('Canvas', slack.canvas),
      swatch('Sidebar', slack.sidebar),
      swatch('Active item', slack.activeItem),
      swatch('Text', slack.primaryText),
      swatch('Link', slack.link),
      swatch('Online', slack.online),
      swatch('Mention', slack.mention)
    ]
  },
  starship: {
    file: 'starship.toml',
    lines: [
      [
        ['palette', 'property'],
        [' =', 'plain'],
        [' "santi020k"', 'string']
      ],
      [['', 'plain']],
      [['[directory]', 'type']],
      [
        ['truncation_length', 'property'],
        [' =', 'plain'],
        [' 3', 'number']
      ],
      [['', 'plain']],
      [['[character]', 'type']],
      [
        ['success_symbol', 'property'],
        [' =', 'plain'],
        [' "[>](bold success)"', 'string']
      ]
    ]
  },
  terminal: {
    file: '~/Projects/theme',
    lines: [
      [
        ['~/Projects/theme', 'keyword'],
        [' git:', 'plain'],
        ['main', 'function']
      ],
      [
        ['>', 'keyword'],
        [' pnpm run build', 'plain']
      ],
      [['Building your workspace', 'comment']],
      [['Ready in 128ms', 'success']],
      [
        ['~/Projects/theme', 'keyword'],
        [' git:', 'plain'],
        ['main', 'function']
      ],
      [
        ['>', 'keyword'],
        [' _', 'keyword']
      ]
    ]
  },
  tokens: {
    file: 'app.css',
    lines: [
      [
        ['.button', 'type'],
        [' {', 'plain']
      ],
      [
        ['  color', 'property'],
        [':', 'plain'],
        [' var', 'function'],
        ['(--site-ink);', 'plain']
      ],
      [
        ['  border-color', 'property'],
        [':', 'plain'],
        [' var', 'function'],
        ['(--site-line);', 'plain']
      ],
      [
        ['  outline-color', 'property'],
        [':', 'plain'],
        [' var', 'function'],
        ['(--site-brand);', 'plain']
      ],
      [['}', 'plain']]
    ]
  },
  xcode: {
    file: 'Workspace.swift',
    lines: [
      [['// Editor and debug console', 'comment']],
      [
        ['struct', 'keyword'],
        [' Workspace', 'type'],
        [' {', 'plain']
      ],
      [
        ['  let', 'keyword'],
        [' theme', 'property'],
        [' =', 'plain'],
        [' "santi020k"', 'string']
      ],
      [
        ['  let', 'keyword'],
        [' columns', 'property'],
        [' =', 'plain'],
        [' 100', 'number']
      ],
      [
        ['  func', 'keyword'],
        [' focus', 'function'],
        ['() {}', 'plain']
      ],
      [['}', 'plain']]
    ]
  },
  zed: {
    file: 'settings.json',
    lines: [
      [['{', 'plain']],
      [
        ['  "theme"', 'property'],
        [': {', 'plain']
      ],
      property(4, 'mode', 'system'),
      property(4, 'dark', 'Santi020k Dark'),
      property(4, 'light', 'Santi020k Light', false),
      [['  }', 'plain']],
      [['}', 'plain']]
    ]
  },
  zsh: {
    file: 'santi020k.zsh',
    lines: [
      [
        ['bindkey', 'function'],
        [' -e', 'plain']
      ],
      [
        ['source', 'function'],
        [' <(', 'plain'],
        ['fzf', 'function'],
        [' --zsh)', 'plain']
      ],
      [
        ['eval', 'function'],
        [' "$(zoxide init zsh)"', 'string']
      ],
      [
        ['eval', 'function'],
        [' "$(starship init zsh)"', 'string']
      ]
    ]
  }
}

/**
 * Every card names its page and shows the real thing: a screenshot where one exists, the artwork itself
 * for the gallery, and a sample in the shipped syntax colors for the other tools.
 */
const catalog = [
  {
    app: 'website',
    crop: { width: 1180 },
    description: 'Editors, terminals, browsers and wallpapers in one quiet palette.',
    image: 'packages/santi020k-theme/assets/previews/preview-dark.png',
    title: 'One palette across your tools'
  },
  {
    app: 'vscode-website',
    crop: { width: 1640, x: 285, y: 74 },
    description: 'Twelve variants for long sessions, dark, light and high contrast.',
    image: 'packages/santi020k-theme/assets/previews/preview-dark.png',
    route: 'vscode/',
    title: 'VS Code theme'
  },
  {
    app: 'chrome-website',
    crop: { width: 920 },
    description: 'Tabs, toolbar and New Tab page in dark and light.',
    image: 'packages/theme/assets/chrome/store/screenshot-main.png',
    route: 'chrome/',
    title: 'Chrome theme'
  },
  {
    app: 'zed-website',
    description: 'Dark and light themes for a fast editor.',
    route: 'zed/',
    sample: samples.zed,
    title: 'Zed theme'
  },
  {
    app: 'codex-website',
    description: 'Dark and light presets with a one-line import.',
    route: 'codex/',
    sample: samples.codex,
    title: 'Codex theme'
  },
  {
    app: 'website',
    description: 'Dark and light, imported with one click.',
    output: 'og-raycast',
    route: 'raycast/',
    sample: samples.raycast,
    title: 'Raycast theme'
  },
  {
    app: 'website',
    description: 'Sidebar and status colors for your workspace.',
    output: 'og-slack',
    route: 'slack/',
    sample: samples.slack,
    title: 'Slack theme'
  },
  {
    app: 'website',
    description: 'Interface and editor colors for JetBrains IDEs.',
    output: 'og-jetbrains',
    route: 'jetbrains/',
    sample: samples.jetbrains,
    title: 'JetBrains theme'
  },
  {
    app: 'website',
    description: 'Native editor and debug console colors.',
    output: 'og-xcode',
    route: 'xcode/',
    sample: samples.xcode,
    title: 'Xcode theme'
  },
  {
    app: 'website',
    crop: { width: 1300, x: 270 },
    description: 'A quiet space for notes on desktop and mobile.',
    image: 'packages/santi020k-obsidian-theme/assets/previews/preview-dark.png',
    output: 'og-obsidian',
    route: 'obsidian/',
    title: 'Obsidian theme'
  },
  {
    app: 'website',
    description: 'Syntax, Tree-sitter, diagnostics and terminal colors.',
    output: 'og-neovim',
    route: 'neovim/',
    sample: samples.neovim,
    title: 'Neovim theme'
  },
  {
    app: 'website',
    crop: { width: 640, y: 560 },
    description: 'Paired wallpapers and a coordinated Home Screen.',
    image: `${wallpapers}/minimal-v2/halo-dark-mobile.webp`,
    output: 'og-iphone',
    route: 'iphone/',
    title: 'iPhone setup'
  },
  {
    app: 'website',
    crop: { width: 836, x: 196 },
    description: 'Wallpapers that follow light and dark mode.',
    image: `${wallpapers}/monochrome-v2/pleat-dark-desktop.png`,
    output: 'og-appearance',
    route: 'gallery/appearance/',
    title: 'Automatic wallpapers'
  },
  {
    app: 'website',
    description: 'Color, typography and the shared tokens.',
    output: 'og-design',
    route: 'design/',
    sample: samples.tokens,
    title: 'Visual guide'
  },
  {
    app: 'website',
    crop: { width: 836, x: 196 },
    description: 'Report a bug, request a theme or follow a release.',
    image: `${wallpapers}/monochrome-v1/crosshair-dark-desktop.png`,
    output: 'og-support',
    route: 'support/',
    title: 'Feedback and support'
  },
  {
    app: 'website',
    crop: { width: 836, x: 196 },
    description: 'Wallpapers, banners and square covers to download.',
    image: `${wallpapers}/monochrome-v2/echo-dark-desktop.png`,
    output: 'og-gallery',
    route: 'gallery/',
    title: 'Artwork gallery'
  },
  {
    app: 'website',
    crop: { width: 640, y: 420 },
    description: 'Earlier wallpapers, banners and logos.',
    image: `${wallpapers}/sculpted-v2/dune-dark-mobile.webp`,
    output: 'og-archive',
    route: 'gallery/archive/',
    title: 'Classic archive'
  },
  {
    app: 'terminal-website',
    description: 'Color presets, prompts and shell tools in sync.',
    route: 'terminal/',
    sample: samples.terminal,
    title: 'Terminal theme'
  },
  {
    app: 'terminal-website',
    description: 'Fast shell tools, configured together.',
    output: 'og-zsh',
    route: 'terminal/docs/zsh/',
    sample: samples.zsh,
    title: 'Zsh setup'
  },
  {
    app: 'terminal-website',
    description: 'A Powerline prompt in the theme palette.',
    output: 'og-starship',
    route: 'terminal/docs/starship/',
    sample: samples.starship,
    title: 'Starship prompt'
  },
  {
    app: 'terminal-website',
    description: 'Ready-made presets for iTerm2, Ghostty, Kitty and more.',
    output: 'og-ports',
    route: 'terminal/docs/terminal-colors/',
    sample: samples.ports,
    title: 'Terminal colors'
  }
]

const pages = catalog.map(({ app, crop, description, image, output = 'og-image', route = '', sample, title }) =>
  definePageMetadata({
    artwork: image,
    crop,
    description,
    image: { alt: `${title} — Santi020k Theme`, output: `apps/${app}/public/${output}.png` },
    pathname: `/${route}`,
    sample,
    title
  })
)

export default definePresetConfig({
  cards: createCards(
    pages,
    page => ({
      badge: '',
      crop: page.crop,
      description: page.description,
      image: page.artwork,
      layout: 'theme',
      sample: page.sample && { ...page.sample, colors: palette.tokens },
      title: page.title
    }),
    { output: page => page.image.output }
  ),
  clean: true,
  concurrency: 'auto',
  outputDirectory: '.',
  preset: {
    brand: {
      domain: 'theme.santi020k.com',
      logo: 'packages/theme/assets/logos/logo-square.svg',
      name: 'Santi020k Theme'
    },
    layouts: { theme: themeLayout },
    theme: {
      accent: palette.accent,
      background: palette.background,
      foreground: '#e4e4e4',
      muted: palette.muted,
      panel: palette.panel
    }
  },
  root
})
