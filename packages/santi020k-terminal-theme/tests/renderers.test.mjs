import { parse } from 'smol-toml'
import { describe, expect, it as test } from 'vitest'

import { contrastRatio } from '../../../scripts/lib/color-contrast.mjs'
import { palettes } from '../palettes.mjs'
import { promptVariants, runtimeModules } from '../prompt-presets.mjs'
import {
  renderAlacritty,
  renderGhostty,
  renderIterm,
  renderKitty,
  renderStarship,
  renderWezterm,
  renderWindowsTerminal
} from '../scripts/build.mjs'

const ansiNames = [
  'black',
  'red',
  'green',
  'yellow',
  'blue',
  'purple',
  'cyan',
  'white',
  'brightBlack',
  'brightRed',
  'brightGreen',
  'brightYellow',
  'brightBlue',
  'brightPurple',
  'brightCyan',
  'brightWhite'
]

describe.each(Object.values(palettes))('$name terminal renderers', palette => {
  test('maps all ANSI colors to Windows Terminal positions', () => {
    const rendered = JSON.parse(renderWindowsTerminal(palette))

    expect(rendered).toMatchObject({
      name: palette.name,
      background: palette.background,
      foreground: palette.foreground,
      cursorColor: palette.cursor,
      selectionBackground: palette.selection
    })

    expect(ansiNames.map(name => rendered[name])).toEqual(palette.ansi)
  })

  test('keeps selected text readable with the Windows Terminal foreground', () => {
    // Windows Terminal chooses its own ink. The brighter violet in the dark
    // scheme gets black text, and the deeper light-mode violet gets white.
    const { selectionBackground } = JSON.parse(renderWindowsTerminal(palette))
    const foreground = palette.slug === 'dark' ? '#000000' : '#ffffff'

    expect(contrastRatio(foreground, selectionBackground)).toBeGreaterThanOrEqual(4.5)
  })

  test('produces parseable Alacritty output with canonical colors', () => {
    const rendered = parse(renderAlacritty(palette))

    expect(rendered.colors.primary).toEqual({
      background: palette.background,
      foreground: palette.foreground
    })

    expect(rendered.colors.selection).toEqual({
      background: palette.selection,
      text: palette.selectedText
    })

    expect(Object.values(rendered.colors.normal)).toEqual(palette.ansi.slice(0, 8))

    expect(Object.values(rendered.colors.bright)).toEqual(palette.ansi.slice(8))
  })

  test('separates the current hit, other matches and the selection on colored output', () => {
    const { search, searchText, activeSearch, activeSearchText, selection, background } = palette

    expect(contrastRatio(searchText, search)).toBeGreaterThanOrEqual(4.5)

    expect(contrastRatio(activeSearchText, activeSearch)).toBeGreaterThanOrEqual(4.5)

    expect(contrastRatio(activeSearch, background)).toBeGreaterThanOrEqual(3)

    expect(contrastRatio(search, background)).toBeGreaterThanOrEqual(1.5)

    expect(contrastRatio(activeSearch, search)).toBeGreaterThanOrEqual(2)

    for (const fill of [search, activeSearch]) {
      expect(contrastRatio(selection, fill)).toBeGreaterThanOrEqual(1.5)
    }

    expect(parse(renderAlacritty(palette)).colors.search).toEqual({
      matches: { foreground: searchText, background: search },
      focused_match: { foreground: activeSearchText, background: activeSearch }
    })

    const ghostty = renderGhostty(palette)
    const wezterm = renderWezterm(palette)

    expect(ghostty).toContain(`search-foreground = ${searchText}\nsearch-background = ${search}`)

    expect(ghostty).toContain(
      `search-selected-foreground = ${activeSearchText}\nsearch-selected-background = ${activeSearch}`
    )

    expect(wezterm).toContain(`copy_mode_active_highlight_fg = { Color = '${activeSearchText}' }`)

    expect(wezterm).toContain(`copy_mode_active_highlight_bg = { Color = '${activeSearch}' }`)

    expect(wezterm).toContain(`copy_mode_inactive_highlight_fg = { Color = '${searchText}' }`)

    expect(wezterm).toContain(`copy_mode_inactive_highlight_bg = { Color = '${search}' }`)
  })

  test('overrides the original ANSI text color on selection', () => {
    const { selection, selectedText } = palette

    expect(renderGhostty(palette)).toContain(
      `selection-background = ${selection}\nselection-foreground = ${selectedText}`
    )

    expect(renderKitty(palette)).toContain(`selection_background ${selection}\nselection_foreground ${selectedText}`)

    expect(renderWezterm(palette)).toContain(`selection_fg = '${selectedText}',\n  selection_bg = '${selection}'`)

    expect(contrastRatio(selectedText, selection)).toBeGreaterThanOrEqual(4.5)
  })

  test('produces a complete iTerm2 property list', () => {
    const output = renderIterm(palette)

    expect(output).toContain('<plist version="1.0">')

    expect(output.match(/<key>Ansi \d+ Color<\/key>/gu)).toHaveLength(16)

    expect(output.match(/<key>Color Space<\/key>/gu)).toHaveLength(25)
  })

  test('includes every canonical color in the hex-based formats', () => {
    const outputs = [renderGhostty(palette), renderKitty(palette), renderWezterm(palette)]

    for (const output of outputs) {
      for (const color of [palette.background, palette.foreground, ...palette.ansi]) {
        expect(output).toContain(color)
      }
    }
  })

  test.each(Object.keys(promptVariants))('renders a valid %s Starship preset', variantKey => {
    const config = parse(renderStarship(palette, variantKey))
    const variant = promptVariants[variantKey]

    expect(config.palette).toBe('santi020k')

    expect(config.palettes.santi020k).toBeDefined()

    const colors = config.palettes.santi020k

    expect(config.character.success_symbol).toBe('[❯](bold success)')

    expect(config.character.error_symbol).toBe('[✗](bold error)')

    expect(contrastRatio(colors.success, palette.background)).toBeGreaterThanOrEqual(4.5)

    expect(contrastRatio(colors.error, palette.background)).toBeGreaterThanOrEqual(4.5)

    expect(config.format).toContain('$env_var')

    expect(config.env_var.SSH_CONNECTION.format).not.toContain('$env_value')

    for (const segment of ['os', 'directory', 'git_branch', 'git_status', 'nodejs', 'time']) {
      const [, bg, fg] = config[segment].style.match(/^bg:(\w+) fg:(\w+)/)

      expect(contrastRatio(colors[fg], colors[bg]), segment).toBeGreaterThanOrEqual(4.5)
    }

    expect(config.os.symbols.Macos).toBe(variant.symbols.macos)

    expect(config.git_branch.symbol).toBe(variant.symbols.git)

    for (const module of runtimeModules) {
      expect(config[module].disabled).toBe(!variant.runtimes)
    }
  })
})
