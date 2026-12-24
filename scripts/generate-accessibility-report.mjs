import { readFile, writeFile } from 'node:fs/promises'
import { relative, resolve } from 'node:path'

import {
  measureContrast,
  measureTokenContrast,
  themeFiles,
  validateThemes
} from '../packages/santi020k-theme/scripts/validate-themes.mjs'

const root = resolve(import.meta.dirname, '..')
const parseJsonc = raw => JSON.parse(raw.replaceAll(/\/\*[\s\S]*?\*\//g, '').replaceAll(/^\s*\/\/.*$/gm, ''))

validateThemes()

const rows = []
const selections = []

for (const file of themeFiles.slice(0, 4)) {
  const theme = parseJsonc(await readFile(file, 'utf8'))
  const pairs = measureContrast(file, theme)
  const samples = measureTokenContrast(theme)

  const minimumOn = layer =>
    Math.min(...samples.filter(pair => pair.background.includes(layer)).map(pair => pair.ratio)).toFixed(2)

  const focused = minimumOn('editor.selectionBackground')
  const unfocused = minimumOn('editor.inactiveSelectionBackground')

  selections.push(
    `| ${theme.name} | ${focused}:1 | ${unfocused}:1 | ${minimumOn('diffEditor.')}:1 | ${minimumOn('StackFrameHighlight')}:1 |`
  )

  for (const { foreground, background, minimum, ratio } of pairs) {
    rows.push(`| ${theme.name} | \`${foreground}\` / \`${background}\` | ${ratio.toFixed(2)}:1 | ${minimum}:1 | Pass |`)
  }
}

const report = `# Accessibility report

Generated from the canonical VS Code theme files by \`pnpm run report:accessibility\`. Do not edit the results table by hand.

The validator checks all 12 shipped variants. The table shows the four base palettes. Bold and italic variants share their colors and are checked separately.

## Lowest text contrast in the editor

| Theme | Focused selection | Unfocused selection | Diffs | Debugger frames |
| --- | ---: | ---: | ---: | ---: |
${selections.join('\n')}

Each column shows the lowest ratio across the tested combinations, including search matches, inlay hints and inline debugger values. The diff and debugger columns include unselected text and both selection states. Diff colors are layered in the order VS Code paints them, with the changed line above the selection and changed characters above the line.

Text, including comments and punctuation, must reach 4.5:1. Standard editor selections retain syntax colors. High contrast editors use a dedicated selected foreground. These are palette calculations. Run \`pnpm run test:visual\` with \`VSCODE_EXECUTABLE\` set to the desktop executable to check actual diff screenshots.

## Interface contrast

The active selection must reach 2:1 against the canvas where syntax is retained, or 3:1 where the editor or terminal replaces the foreground. These are theme visibility targets. The text inside the selection must still reach 4.5:1.

| Theme | Pair | Measured | Required | Result |
| --- | --- | ---: | ---: | --- |
${rows.join('\n')}

## Website requirements

- Visible keyboard focus uses a two-pixel violet outline with offset.
- Light and dark modes are exposed through \`color-scheme\` and preserve readable foreground/background roles.
- Motion is disabled or reduced under \`prefers-reduced-motion: reduce\`.
- Theme controls have accessible labels and support keyboard navigation.

Source: [theme validator](https://github.com/santi020k/santi020k-theme/blob/main/packages/santi020k-theme/scripts/validate-themes.mjs).
`

const reportTargets = [
  resolve(root, 'docs/accessibility-report.md'),
  resolve(root, 'apps/vscode-website/public/accessibility-report.md')
]

await Promise.all(reportTargets.map(target => writeFile(target, report)))

console.log(
  `Generated ${reportTargets.map(target => relative(root, target)).join(' and ')} with ${rows.length} measured pairs.`
)
