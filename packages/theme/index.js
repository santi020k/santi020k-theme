import { getAssetByPath, getAssetsByCategory, getAssetsBySurface } from '@santi020k/theme-core'

export const packageName = '@santi020k/theme'

export const chromeThemeVariants = ['dark', 'light']

export const chromeThemeVariantManifests = {
  dark: {
    manifest: 'manifest.json',
    output: 'santi020k-chrome-theme.zip'
  },
  light: {
    manifest: 'manifest-light.json',
    output: 'santi020k-chrome-theme-light.zip'
  }
}

export const chromeThemeImageRequirements = {
  theme_ntp_background: {
    bitDepth: 8,
    colorType: 2,
    format: 'png',
    height: 1080,
    maxHeight: 1080,
    maxWidth: 1920,
    minHeight: 1080,
    minWidth: 1920,
    width: 1920
  }
}

export const chromeThemeSourceTokenRoles = [
  { chrome: 'bookmark_text', source: 'editor.foreground' },
  { chrome: 'button_background', source: 'sideBar.background' },
  { chrome: 'control_background', source: 'tab.border' },
  { chrome: 'frame', source: 'titleBar.activeBackground' },
  { chrome: 'frame_inactive', source: 'tab.unfocusedInactiveBackground' },
  { chrome: 'frame_incognito', source: 'titleBar.activeBackground', transform: 'incognitoFrame' },
  { chrome: 'frame_incognito_inactive', source: 'titleBar.activeBackground', transform: 'inactiveIncognitoFrame' },
  { chrome: 'background_tab', source: 'titleBar.activeBackground' },
  { chrome: 'background_tab_inactive', source: 'tab.unfocusedInactiveBackground' },
  { chrome: 'background_tab_incognito', source: 'titleBar.activeBackground', transform: 'incognitoFrame' },
  {
    chrome: 'background_tab_incognito_inactive',
    source: 'titleBar.activeBackground',
    transform: 'inactiveIncognitoFrame'
  },
  { chrome: 'ntp_background', source: 'editor.background' },
  { chrome: 'ntp_header', source: 'sideBar.background' },
  { chrome: 'ntp_link', source: 'textLink.foreground' },
  { chrome: 'ntp_link_underline', source: 'textLink.foreground' },
  { chrome: 'ntp_section', source: 'sideBar.background' },
  { chrome: 'ntp_section_link', source: 'textLink.activeForeground' },
  { chrome: 'ntp_section_text', source: 'icon.foreground' },
  { chrome: 'ntp_text', source: 'editor.foreground' },
  { chrome: 'omnibox_background', source: 'chrome.variant.omnibox' },
  { chrome: 'omnibox_text', source: 'editor.foreground' },
  { chrome: 'tab_background_separator', source: 'tab.border' },
  { chrome: 'tab_background_text', source: 'tab.inactiveForeground' },
  { chrome: 'tab_background_text_inactive', source: 'tab.unfocusedInactiveForeground' },
  { chrome: 'tab_background_text_incognito', source: 'tab.inactiveForeground' },
  { chrome: 'tab_background_text_incognito_inactive', source: 'tab.unfocusedInactiveForeground' },
  { chrome: 'tab_line', source: 'tab.activeBorder' },
  { chrome: 'tab_text', source: 'chrome.variant.activeTabText' },
  { chrome: 'toolbar', source: 'tab.activeBackground' },
  { chrome: 'toolbar_button_icon', source: 'icon.foreground' },
  { chrome: 'toolbar_text', source: 'editor.foreground' }
]

export const chromeThemeContrastPairs = [
  { fg: 'tab_text', bg: 'toolbar', label: 'Active Tab Text' },
  { fg: 'tab_line', bg: 'toolbar', label: 'Active Tab Indicator', minRatio: 3 },
  { fg: 'tab_line', bg: 'frame', label: 'Tab Indicator on Frame', minRatio: 3 },
  { fg: 'tab_background_text', bg: 'background_tab', label: 'Inactive Tab Text' },
  { fg: 'tab_background_text_inactive', bg: 'background_tab_inactive', label: 'Unfocused Tab Text' },
  { fg: 'tab_background_text_incognito', bg: 'background_tab_incognito', label: 'Incognito Tab Text' },
  {
    fg: 'tab_background_text_incognito_inactive',
    bg: 'background_tab_incognito_inactive',
    label: 'Incognito Inactive Tab Text'
  },
  { fg: 'bookmark_text', bg: 'toolbar', label: 'Bookmark Text' },
  { fg: 'ntp_text', bg: 'ntp_background', label: 'NTP Text' },
  { fg: 'ntp_link', bg: 'ntp_background', label: 'NTP Link' },
  { fg: 'ntp_section_text', bg: 'ntp_section', label: 'NTP Section Text' },
  { fg: 'ntp_section_link', bg: 'ntp_section', label: 'NTP Section Link' },
  { fg: 'omnibox_text', bg: 'omnibox_background', label: 'Omnibox Text' },
  { fg: 'toolbar_text', bg: 'toolbar', label: 'Toolbar Text' },
  { fg: 'toolbar_button_icon', bg: 'toolbar', label: 'Toolbar Icons', minRatio: 3 }
]

export const chromeRuntimeAssetEntries = [
  { destination: 'icons', source: 'assets/chrome/icons' },
  { destination: 'images', source: 'assets/chrome/images' }
]

export const isChromeThemeVariant = variant => chromeThemeVariants.includes(variant)

export const hexToRgb = hex => {
  const value = hex.slice(0, 7)
  const normalized = value.replace('#', '')
  const parsed = Number.parseInt(normalized, 16)

  return [(parsed >> 16) & 0xff, (parsed >> 8) & 0xff, parsed & 0xff]
}

export const darkenRgb = (rgb, factor) => rgb.map(value => Math.round(value * factor))

export const darkenHex = (hex, factor) => darkenRgb(hexToRgb(hex), factor)

export const clampRgb = rgb => rgb.map(value => Math.max(0, Math.min(255, value)))

export const getRgbLuminance = rgb => {
  const [r, g, b] = rgb.map(value => {
    const s = value / 255

    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const getRgbContrastRatio = (rgb1, rgb2) => {
  const l1 = getRgbLuminance(rgb1)
  const l2 = getRgbLuminance(rgb2)

  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

export const createChromeThemeFromVSCodeColors = (vscodeColors, variant = 'dark') => {
  if (!isChromeThemeVariant(variant)) {
    throw new Error(`Invalid Chrome theme variant: ${variant}`)
  }

  const vscodeColorMap = new Map(Object.entries(vscodeColors))

  const hex = (token, fallback) => {
    const value = vscodeColorMap.get(token) || fallback

    if (!value) throw new Error(`Missing VS Code token: ${token}`)

    return value.slice(0, 7)
  }

  const dark = variant === 'dark'
  const sidebar = hex('sideBar.background')
  const frame = hex('titleBar.activeBackground')
  const tabInactiveBg = hex('tab.inactiveBackground')
  const inactiveFrame = hex('tab.unfocusedInactiveBackground', tabInactiveBg)
  const incognitoFrame = dark ? darkenHex(frame, 0.55) : [25, 25, 25]
  const inactiveIncognitoFrame = dark ? darkenHex(frame, 0.4) : [20, 20, 20]
  // Chrome paints the active tab with the toolbar surface. Its supported
  // tab_text color carries the accent even when the legacy tab_line is ignored.
  const toolbar = hex('tab.activeBackground', sidebar)
  const editorBg = hex('editor.background')
  const editorFg = hex('editor.foreground')
  const iconFg = hex('icon.foreground')
  const link = hex('textLink.foreground')
  const linkActive = hex('textLink.activeForeground')
  const tabBorder = hex('tab.border')
  const tabInactiveFg = hex('tab.inactiveForeground')
  const tabAccent = hex('tab.activeBorder')
  const unfocusedFg = hex('tab.unfocusedInactiveForeground')

  const colors = {
    bookmark_text: hexToRgb(editorFg),
    button_background: hexToRgb(sidebar),
    control_background: hexToRgb(tabBorder),

    frame: hexToRgb(frame),
    frame_inactive: hexToRgb(inactiveFrame),
    frame_incognito: incognitoFrame,
    frame_incognito_inactive: inactiveIncognitoFrame,

    background_tab: hexToRgb(frame),
    background_tab_inactive: hexToRgb(inactiveFrame),
    background_tab_incognito: incognitoFrame,
    background_tab_incognito_inactive: inactiveIncognitoFrame,

    ntp_background: hexToRgb(editorBg),
    ntp_header: hexToRgb(sidebar),
    ntp_link: hexToRgb(link),
    ntp_link_underline: hexToRgb(link),
    ntp_section: hexToRgb(sidebar),
    ntp_section_link: hexToRgb(linkActive),
    ntp_section_text: hexToRgb(iconFg),
    ntp_text: hexToRgb(editorFg),

    omnibox_background: hexToRgb(dark ? editorBg : tabInactiveBg),
    omnibox_text: hexToRgb(editorFg),

    tab_background_separator: hexToRgb(tabBorder),
    tab_background_text: hexToRgb(tabInactiveFg),
    tab_background_text_inactive: hexToRgb(unfocusedFg),
    // Light incognito keeps a night frame, so its tab text uses the night ink scale.
    tab_background_text_incognito: dark ? hexToRgb(tabInactiveFg) : [172, 172, 172],
    tab_background_text_incognito_inactive: dark ? hexToRgb(unfocusedFg) : [136, 136, 136],
    tab_line: hexToRgb(tabAccent),
    tab_text: hexToRgb(dark ? linkActive : link),

    toolbar: hexToRgb(toolbar),
    toolbar_button_icon: hexToRgb(iconFg),
    toolbar_text: hexToRgb(editorFg)
  }

  const properties = {
    ntp_logo_alternate: Number(dark)
  }

  return {
    colors: Object.fromEntries(Object.entries(colors).map(([key, rgb]) => [key, clampRgb(rgb)])),
    properties
  }
}

export const terminalAnsiTokenOrder = [
  'terminal.ansiBlack',
  'terminal.ansiRed',
  'terminal.ansiGreen',
  'terminal.ansiYellow',
  'terminal.ansiBlue',
  'terminal.ansiMagenta',
  'terminal.ansiCyan',
  'terminal.ansiWhite',
  'terminal.ansiBrightBlack',
  'terminal.ansiBrightRed',
  'terminal.ansiBrightGreen',
  'terminal.ansiBrightYellow',
  'terminal.ansiBrightBlue',
  'terminal.ansiBrightMagenta',
  'terminal.ansiBrightCyan',
  'terminal.ansiBrightWhite'
]

export const createTerminalPaletteFromVSCodeColors = vscodeColors => {
  const vscodeColorMap = new Map(Object.entries(vscodeColors))

  const hex = token => {
    const value = vscodeColorMap.get(token)

    if (!value) throw new Error(`Missing VS Code token: ${token}`)

    return value.slice(0, 7)
  }

  return {
    background: hex('terminal.background'),
    foreground: hex('terminal.foreground'),
    cursor: hex(
      vscodeColorMap.has('terminalCursor.foreground') ? 'terminalCursor.foreground' : 'editorCursor.foreground'
    ),
    ansi: terminalAnsiTokenOrder.map(hex)
  }
}

export const colors = [
  {
    name: 'theme-bg',
    light: '0 0% 98%',
    dark: '0 0% 8%',
    lightContrast: '0 0% 100%',
    darkContrast: '0 0% 4%',
    description: 'Page background'
  },
  { name: 'surface', light: '0 0% 95%', dark: '0 0% 12%', description: 'Card and panel surfaces' },
  {
    name: 'surface-muted',
    light: '0 0% 92%',
    dark: '0 0% 14%',
    lightContrast: '0 0% 96%',
    darkContrast: '0 0% 10%',
    description: 'Muted surfaces'
  },
  {
    name: 'surface-strong',
    light: '0 0% 91%',
    dark: '0 0% 17%',
    lightContrast: '0 0% 92%',
    darkContrast: '0 0% 13%',
    description: 'Strong surfaces'
  },
  {
    name: 'line',
    light: '0 0% 87%',
    dark: '0 0% 22%',
    lightContrast: '0 0% 64%',
    darkContrast: '0 0% 38%',
    description: 'Borders and dividers'
  },
  { name: 'ink', light: '0 0% 22%', dark: '0 0% 78%', description: 'Primary text and headings' },
  {
    name: 'ink-soft',
    light: '0 0% 32%',
    dark: '0 0% 69%',
    lightContrast: '0 0% 13%',
    darkContrast: '0 0% 81%',
    description: 'Body and secondary text'
  },
  {
    name: 'ink-muted',
    light: '0 0% 38%',
    dark: '0 0% 60%',
    lightContrast: '0 0% 8%',
    darkContrast: '0 0% 72%',
    description: 'Muted labels and captions'
  },
  {
    name: 'brand',
    light: '265 39% 45%',
    dark: '260 60% 75%',
    lightContrast: '264 92% 40%',
    darkContrast: '264 90% 62%',
    description: 'Primary brand purple'
  },
  {
    name: 'brand-solid',
    light: '265 43% 39%',
    dark: '263 38% 45%',
    lightContrast: '264 92% 38%',
    darkContrast: '264 90% 55%',
    description: 'Fills for primary controls'
  },
  {
    name: 'brand-soft',
    light: '0 0% 92%',
    dark: '0 0% 14%',
    lightContrast: '0 0% 93%',
    darkContrast: '0 0% 13%',
    description: 'Neutral backgrounds for selected controls'
  },
  { name: 'accent', light: '265 40% 43%', dark: '260 77% 79%', description: 'Hovers and active states' },
  { name: 'glow', light: '265 39% 45%', dark: '260 60% 75%', description: 'Background gradients and highlights' }
]

export const typography = {
  display: '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif',
  body: '"Inter Variable", "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"Fira Code", "SFMono-Regular", "SF Mono", monospace',
  source: 'self-hosted',
  weights: [100, 200, 300, 400, 500, 600, 700, 800, 900]
}

export const fontFamily = {
  sans: typography.body,
  display: typography.display,
  mono: typography.mono
}

export const staticAssets = {
  'favicon.svg': 'assets/favicons/favicon.svg',
  'favicon-16x16.png': 'assets/favicons/favicon-16x16.png',
  'favicon-32x32.png': 'assets/favicons/favicon-32x32.png',
  'apple-touch-icon.png': 'assets/favicons/apple-touch-icon.png',
  'apple-touch-icon.webp': 'assets/favicons/apple-touch-icon.webp',
  'icons/icon-192.webp': 'assets/favicons/icon-192.webp',
  'icons/icon-512.webp': 'assets/favicons/icon-512.webp',
  'logos/logo-square.webp': 'assets/logos/logo-square.webp',
  'logos/logo-santi020k.webp': 'assets/logos/logo-santi020k.webp',
  'projects/santi020k-theme/cover.webp': 'assets/projects/santi020k-theme/cover.webp',
  'projects/santi020k-theme/cover-horizontal.webp': 'assets/projects/santi020k-theme/cover-horizontal.webp',
  'projects/santi020k-theme/cover-vertical.webp': 'assets/projects/santi020k-theme/cover-vertical.webp',
  'projects/santi020k-theme/logo.webp': 'assets/projects/santi020k-theme/logo.webp',
  'projects/santi020k-theme/preview-light.webp': 'assets/projects/santi020k-theme/preview-light.webp'
}

const assetPaths = [
  'assets/banners/banner-1.png',
  'assets/banners/banner-1.webp',
  'assets/banners/banner-2.png',
  'assets/banners/banner-2.webp',
  'assets/banners/banner-3.png',
  'assets/banners/banner-3.webp',
  'assets/banners/banner-4.png',
  'assets/banners/banner-4.webp',
  'assets/banners/banner-5.png',
  'assets/banners/banner-5.webp',
  'assets/chrome/icons/icon-light.svg',
  'assets/chrome/icons/icon-light128.png',
  'assets/chrome/icons/icon-light16.png',
  'assets/chrome/icons/icon-light48.png',
  'assets/chrome/icons/icon-light512.png',
  'assets/chrome/icons/icon.svg',
  'assets/chrome/icons/icon128.png',
  'assets/chrome/icons/icon16.png',
  'assets/chrome/icons/icon48.png',
  'assets/chrome/icons/icon512.png',
  'assets/chrome/images/adaptive_assets_diagonal.webp',
  'assets/chrome/images/adaptive_background.svg',
  'assets/chrome/images/dark.png',
  'assets/chrome/images/light.png',
  'assets/chrome/images/theme_ntp_background.png',
  'assets/chrome/images/theme_ntp_background.webp',
  'assets/chrome/images/theme_ntp_background_light.png',
  'assets/chrome/images/theme_ntp_background_light.webp',
  'assets/chrome/images/wallpaper.heic',
  'assets/chrome/store/marquee-banner-light.png',
  'assets/chrome/store/marquee-banner.png',
  'assets/chrome/store/promo-tile-light.png',
  'assets/chrome/store/promo-tile.png',
  'assets/chrome/store/screenshot-incognito-light.png',
  'assets/chrome/store/screenshot-incognito.png',
  'assets/chrome/store/screenshot-main-light.png',
  'assets/chrome/store/screenshot-main.png',
  'assets/chrome/store/screenshot-ntp-light.png',
  'assets/chrome/store/screenshot-ntp.png',
  'assets/favicons/apple-touch-icon.png',
  'assets/favicons/apple-touch-icon.webp',
  'assets/favicons/favicon-16x16.png',
  'assets/favicons/favicon-16x16.webp',
  'assets/favicons/favicon-32x32.png',
  'assets/favicons/favicon-32x32.webp',
  'assets/favicons/favicon.svg',
  'assets/favicons/icon-192.png',
  'assets/favicons/icon-192.webp',
  'assets/favicons/icon-512.png',
  'assets/favicons/icon-512.webp',
  'assets/logos/logo-santi020k-dark.png',
  'assets/logos/logo-santi020k-dark.svg',
  'assets/logos/logo-santi020k-dark.webp',
  'assets/logos/logo-santi020k.png',
  'assets/logos/logo-santi020k.svg',
  'assets/logos/logo-santi020k.webp',
  'assets/logos/logo-square.png',
  'assets/logos/logo-square.svg',
  'assets/logos/logo-square.webp',
  'assets/projects/santi020k-theme/cover-horizontal.webp',
  'assets/projects/santi020k-theme/cover-v2.webp',
  'assets/projects/santi020k-theme/cover-vertical.webp',
  'assets/projects/santi020k-theme/cover.webp',
  'assets/projects/santi020k-theme/logo.webp',
  'assets/projects/santi020k-theme/preview-light.webp',
  'assets/vscode/icon.png',
  'assets/vscode/icon.svg',
  'assets/vscode/previews/preview-dark.png',
  'assets/vscode/previews/preview-hc-dark.png',
  'assets/vscode/previews/preview-hc-light.png',
  'assets/vscode/previews/preview-light.png'
]

const formatFromPath = path => path.slice(path.lastIndexOf('.') + 1)

// eslint-disable-next-line complexity -- Asset categories are an explicit ordered mapping of the public path taxonomy.
const categoryFromPath = path => {
  if (path.startsWith('assets/projects/') && path.endsWith('/logo.webp')) {
    return 'logo'
  }

  if (path.startsWith('assets/projects/') && (path.includes('/cover') || path.includes('/preview'))) {
    return 'preview'
  }

  if (path.includes('/logos/')) {
    return 'logo'
  }

  if (path.includes('/favicons/')) {
    return 'favicon'
  }

  if (path.includes('/banners/')) {
    return 'banner'
  }

  if (path.includes('/previews/')) {
    return 'preview'
  }

  if (path.includes('/screenshots/') || path.includes('/screenshot-')) {
    return 'screenshot'
  }

  if (path.includes('/store/')) {
    return 'store'
  }

  if (path.includes('/icons/')) {
    return 'icon'
  }

  return 'theme'
}

const surfaceFromPath = path => {
  if (path.startsWith('assets/chrome/')) {
    return 'chrome'
  }

  if (path.startsWith('assets/vscode/')) {
    return 'vscode'
  }

  if (path.startsWith('assets/projects/')) {
    return 'website'
  }

  return 'brand'
}

const variantFromPath = path => {
  if (path.includes('light')) {
    return 'light'
  }

  if (path.includes('dark')) {
    return 'dark'
  }

  return 'both'
}

const descriptionFromPath = path => {
  const filename = path.slice(path.lastIndexOf('/') + 1)

  const readableName = filename
    .replace(/\.[^.]+$/, '')
    .replaceAll('-', ' ')
    .replaceAll('_', ' ')

  return `Santi020k ${readableName} asset`
}

/** @type {import('@santi020k/theme-core').BrandAsset[]} */
export const assets = assetPaths.map(path => ({
  path,
  category: categoryFromPath(path),
  description: descriptionFromPath(path),
  format: formatFromPath(path),
  variant: variantFromPath(path),
  surface: surfaceFromPath(path)
}))

/** @type {import('@santi020k/theme-core').AssetManifest} */
export const manifest = {
  packageName,
  staticAssets,
  assets
}

export const projects = {
  santi020kTheme: {
    slug: 'santi020k-theme',
    title: 'Santi020k Theme',
    description:
      'Designed and shipped a VS Code theme extension with matched dark and light variants, marketplace publishing, registry automation, and a focused documentation site.',
    role: 'Creator',
    startingDate: '28 Apr 2026',
    githubUrl: 'https://github.com/santi020k/santi020k-theme',
    liveDemoUrl: 'https://theme.santi020k.com/',
    typesId: 'personal',
    impactMetrics: [
      'Published across the VS Code Marketplace and Open VSX',
      'Built dark and light variants from one coherent color language',
      'Automated validation, packaging, and registry publishing'
    ],
    technologies: [
      'Visual Studio Code',
      'VS Code Extension',
      'Theme Design',
      'JavaScript',
      'Node.js',
      'Vitest',
      'ESLint',
      'CI-CD',
      'GitHub Actions',
      'Open Source',
      'Developer Experience (DX)',
      'Developer Documentation',
      'Accessibility',
      'Testing',
      'Design Systems'
    ],
    coverImage: {
      src: 'assets/projects/santi020k-theme/cover.webp',
      horizontal: 'assets/projects/santi020k-theme/cover-horizontal.webp',
      vertical: 'assets/projects/santi020k-theme/cover-vertical.webp',
      logo: 'assets/projects/santi020k-theme/logo.webp',
      logoAspect: 'square',
      logoSurface: 'dark',
      alt: 'Santi020k Theme logo on a deep indigo geometric cover with editor UI artwork'
    },
    previewImage: 'assets/projects/santi020k-theme/preview-light.webp'
  }
}

export const voice = {
  personality: ['Direct', 'Concise', 'Technical', 'Personal', 'Honest'],
  vocabulary: [
    'calm systems',
    'clear delivery',
    'architecture',
    'automation',
    'developer experience',
    'resilient',
    'well-crafted'
  ],
  avoidVocabulary: ['leverage', 'synergy', 'utilize', 'seamless', 'robust', 'cutting-edge'],
  toneByContext: {
    homepage: 'Confident, identity-first, one clear call to action',
    docs: 'Minimal and practical',
    code: 'Explain why, keep examples short',
    error: 'Light and friendly, never robotic'
  }
}

export const config = {
  name: 'Santi020k',
  packageName,
  description: 'Design tokens, logos, icons, and theme-family assets for Santi020k projects.',
  colors,
  typography,
  assets: manifest,
  projects,
  voice,
  darkMode: 'data-theme',
  darkModeVariant: '[data-theme="dark"] &',
  accessibilityTarget: 'AA',
  meta: {
    css: '@santi020k/theme/tokens.css',
    tokens: '@santi020k/theme/tokens.json',
    tailwind: '@santi020k/theme/tailwind'
  }
}

export const getAsset = path => getAssetByPath(manifest, path)

export const getAssets = category => getAssetsByCategory(manifest, category)

export const getSurfaceAssets = surface => getAssetsBySurface(manifest, surface)
