import { compositeHex, contrastRatio } from '../../../scripts/lib/color-contrast.mjs'

import type palettes from './data/diff-release-palettes.json'

type DiffColors = typeof palettes.previous.themes.dark.colors

export const diffSelections = [
  { value: 'active', label: 'Active', role: 'editor.selectionBackground' },
  { value: 'inactive', label: 'Inactive', role: 'editor.inactiveSelectionBackground' }
] as const

const changes = [
  {
    label: 'Removed',
    marker: '−',
    text: '"muted"',
    line: 'diffEditor.removedLineBackground',
    characters: 'diffEditor.removedTextBackground'
  },
  {
    label: 'Added',
    marker: '+',
    text: '"neutral"',
    line: 'diffEditor.insertedLineBackground',
    characters: 'diffEditor.insertedTextBackground'
  }
] as const

export const diffSample = (
  colors: DiffColors,
  stringInk: string,
  highContrast: boolean,
  selection: (typeof diffSelections)[number]
) => {
  const canvas = colors['editor.background']
  const selectedFill = compositeHex(colors[selection.role], canvas)
  const ink = highContrast ? colors['editor.selectionForeground'] : stringInk

  return changes.map(({ label, marker, text, line, characters }) => {
    // VS Code paints changed lines and characters over the selection, in that order.
    const bg = compositeHex(colors[line], canvas)
    const fill = compositeHex(colors[characters], compositeHex(colors[line], selectedFill))

    return { label, marker, text, bg, fill, ink, ratio: contrastRatio(ink, fill).toFixed(2) }
  })
}
