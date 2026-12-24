import chromeDark from '../../../packages/santi020k-chrome-theme/manifest.json'
import chromeLight from '../../../packages/santi020k-chrome-theme/manifest-light.json'
import codexDark from '../../../packages/santi020k-codex-theme/themes/santi020k-dark.codex-theme.json'
import codexLight from '../../../packages/santi020k-codex-theme/themes/santi020k-light.codex-theme.json'
import zedTheme from '../../../packages/santi020k-zed-theme/themes/santi020k.json'

import { type PaletteRoleId, paletteRoles } from './data/palette-roles'
import type { PaletteColor } from './palette-colors'

const chromeRoles = [
  ['Frame', 'frame', 'The outer window and inactive tab area.'],
  ['Toolbar', 'toolbar', 'The active tab and browser controls.'],
  ['New Tab', 'ntp_background', 'A quiet canvas behind your shortcuts.'],
  ['Tab accent', 'tab_text', 'Violet text marks the active tab.'],
  ['Links', 'ntp_link', 'Interactive text on the New Tab page.'],
  ['Address bar', 'omnibox_background', 'The field behind searches and URLs.'],
  ['Primary text', 'toolbar_text', 'Readable labels on the toolbar.'],
  ['Muted text', 'tab_background_text', 'Quieter labels on background tabs.']
] as const

export const rgbHex = (channels: readonly number[]) =>
  `#${channels.map(channel => channel.toString(16).padStart(2, '0')).join('')}`

export const chromePalette: PaletteColor[] = chromeRoles.map(([name, role, description]) => ({
  name,
  description,
  label: role,
  value: rgbHex(chromeDark.theme.colors[role]),
  lightValue: rgbHex(chromeLight.theme.colors[role])
}))

/** Where VS Code uses each role: a workbench color, or the scope of a token. */
const vscodeRoles: Record<PaletteRoleId, [label: string, description: string]> = {
  canvas: ['editor.background', 'The base behind your code.'],
  sidebar: ['sideBar.background', 'A separate surface for files and navigation.'],
  line: ['panel.border', 'Fine separation between editor panels.'],
  gutter: ['editorLineNumber.foreground', 'Line numbers beside the code.'],
  text: ['editor.foreground', 'The main reading color in the editor.'],
  selection: ['editor.selectionBackground', 'A violet background that keeps syntax readable.'],
  keyword: ['keyword.control', 'Control flow and declarations, in italics.'],
  type: ['entity.name.type', 'Types, classes, and interfaces.'],
  function: ['entity.name.function', 'Function names and calls.'],
  string: ['string', 'Text values.'],
  number: ['constant.numeric', 'Numbers and constants.'],
  error: ['editorError.foreground', 'The underline below a problem.']
}

export const vscodePalette: PaletteColor[] = paletteRoles.map(({ id, name, dark, light }) => {
  const [label, description] = vscodeRoles[id]

  return { name, description, label, value: dark, lightValue: light }
})

export const codexPalettes = [codexDark, codexLight].map(preset => ({
  name: preset.variant === 'dark' ? 'Santi020k Dark' : 'Santi020k Light',
  appearance: preset.variant,
  contrast: preset.theme.contrast,
  codeTheme: preset.codeThemeId,
  colors: [
    { name: 'Surface', value: preset.theme.surface, description: 'The canvas behind conversations and tools.' },
    { name: 'Ink', value: preset.theme.ink, description: 'The primary reading color.' },
    { name: 'Accent', value: preset.theme.accent, description: 'Violet for interaction and focus.' },
    { name: 'Added', value: preset.theme.semanticColors.diffAdded, description: 'Changes added during a code review.' },
    {
      name: 'Removed',
      value: preset.theme.semanticColors.diffRemoved,
      description: 'Changes removed during a code review.'
    },
    { name: 'Skill', value: preset.theme.semanticColors.skill, description: 'A related violet for skill indicators.' }
  ] satisfies PaletteColor[]
}))

export const zedPalettes = zedTheme.themes.map(theme => ({
  name: theme.name,
  appearance: theme.appearance,
  colors: [
    {
      name: 'Canvas',
      value: theme.style['editor.background'],
      label: 'editor.background',
      description: 'A quiet base behind every buffer.'
    },
    {
      name: 'Text',
      value: theme.style['editor.foreground'],
      label: 'editor.foreground',
      description: 'Readable code and editor content.'
    },
    {
      name: 'Accent',
      value: theme.style['border.selected'],
      label: 'border.selected',
      description: 'Violet for the selected item and keyboard focus.'
    },
    {
      name: 'Keyword',
      value: theme.style.syntax.keyword.color,
      label: 'keyword',
      description: 'Control flow and declarations.'
    },
    {
      name: 'Type',
      value: theme.style.syntax.type.color,
      label: 'type',
      description: 'Types, enums, and structs.'
    },
    {
      name: 'Function',
      value: theme.style.syntax.function.color,
      label: 'function',
      description: 'Function names and calls.'
    },
    {
      name: 'String',
      value: theme.style.syntax.string.color,
      label: 'string',
      description: 'Text values.'
    },
    {
      name: 'Number',
      value: theme.style.syntax.number.color,
      label: 'number',
      description: 'Numbers and constants.'
    }
  ] satisfies PaletteColor[]
}))
