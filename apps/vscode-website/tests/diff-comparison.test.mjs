import { expect, it as test } from 'vitest'

import palettes from '../src/data/diff-release-palettes.json'
import { diffSample, diffSelections } from '../src/diff-comparison'

test('composites changed lines and character overlays above the selection', () => {
  const { colors, string } = palettes.previous.themes.light
  const [active, inactive] = diffSelections

  expect(diffSample(colors, string, false, active)).toMatchObject([
    { label: 'Removed', fill: '#c287af', ink: '#a06000', ratio: '1.77' },
    { label: 'Added', fill: '#96a8b7', ink: '#a06000', ratio: '2.06' }
  ])

  expect(diffSample(colors, string, false, inactive)).toMatchObject([
    { label: 'Removed', fill: '#d8a6b7', ratio: '2.41' },
    { label: 'Added', fill: '#abc7c0', ratio: '2.80' }
  ])
})

test('uses the high-contrast selection foreground over the selected syntax', () => {
  const { colors, string } = palettes.previous.themes['hc-light']

  for (const selection of diffSelections) {
    const sample = diffSample(colors, string, true, selection)

    expect(sample.map(line => line.ink)).toEqual(['#ffffff', '#ffffff'])
  }
})

test('shows at least 4.5 to 1 on both selected lines in the new Light palette', () => {
  const { colors, string } = palettes.current.themes.light

  for (const selection of diffSelections) {
    const sample = diffSample(colors, string, false, selection)

    expect(sample.every(line => Number(line.ratio) >= 4.5)).toBe(true)
  }
})
