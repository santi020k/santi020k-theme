import { readFileSync } from 'node:fs'

import { writeFileAtomicSync } from './atomic-write.mjs'
import { fromExtensionPackage } from './paths.mjs'
import { baseThemeVariants, themeVariants } from './variants.mjs'

const addFontStyle = function (style, newStyle) {
  if (!style) return newStyle

  if (style.includes(newStyle)) return style

  return `${newStyle} ${style}`.trim()
}

const applyFontStyle = (theme, style) => {
  if (theme.semanticTokenColors) {
    theme.semanticTokenColors = Object.fromEntries(
      Object.entries(theme.semanticTokenColors).map(([key, val]) => {
        if (typeof val === 'string') return [key, { foreground: val, [style]: true }]

        if (val && typeof val === 'object') return [key, { ...val, [style]: true }]

        return [key, val]
      })
    )
  }

  for (const token of theme.tokenColors ?? []) {
    if (token.settings) {
      token.settings.fontStyle = addFontStyle(token.settings.fontStyle, style)
    }
  }
}

for (const base of baseThemeVariants) {
  const themePath = fromExtensionPackage(base.path)
  let raw

  try {
    raw = readFileSync(themePath, 'utf8')
  } catch {
    console.warn(`Could not read ${themePath}, skipping.`)

    continue
  }

  const cleanRaw = raw
    .replaceAll(/\/\*[\s\S]*?\*\//g, '')
    .replaceAll(/^\s*\/\/.*$/gm, '')

  if (!cleanRaw.trim()) {
    console.warn(`Could not parse empty theme file ${themePath}, skipping.`)

    continue
  }

  for (const { style, label, path } of themeVariants.filter(variant => variant.mode === base.mode && variant.style)) {
    const theme = JSON.parse(cleanRaw)

    theme.name = label

    applyFontStyle(theme, style)

    writeFileAtomicSync(fromExtensionPackage(path), JSON.stringify(theme, null, 2))
  }
}

console.log('Variants generated successfully.')
