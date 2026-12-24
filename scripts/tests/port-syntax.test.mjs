import { expect, it as test } from 'vitest'

import { portSyntax, portThemes } from '../../apps/website/src/utils/port-syntax.ts'

test('reads keywords, comments and booleans from the theme each editor ships', () => {
  expect(portSyntax.jetbrains.dark).toEqual({
    boolean: { foreground: '#c5aefa', fontStyle: 'italic' },
    comment: { foreground: '#999999', fontStyle: 'italic' },
    keyword: { foreground: '#c5aefa', fontStyle: 'italic' },
    parameter: { foreground: '#c3c3c3', fontStyle: 'italic' }
  })
  expect(portSyntax.neovim.dark.keyword).toEqual({ foreground: '#c5aefa', fontStyle: '' })
  expect(portSyntax.neovim.light.keyword).toEqual({ foreground: '#53317f', fontStyle: '' })
  expect(portSyntax.neovim.light.comment).toEqual({ foreground: '#444444', fontStyle: 'italic' })
  expect(portSyntax.xcode.dark.keyword).toEqual({ foreground: '#c5aefa', fontStyle: 'bold' })
  expect(portSyntax.xcode.dark.comment).toEqual({ foreground: '#b7b7b7', fontStyle: '' })
  expect(portSyntax.zed.dark.boolean).toEqual({ foreground: '#abbfd9', fontStyle: 'italic' })
})

test('colors every keyword scope the way the editor does', () => {
  for (const slug of Object.keys(portSyntax)) {
    const [dark, light] = portThemes(slug)

    for (const [theme, syntax] of [
      [dark, portSyntax[slug].dark],
      [light, portSyntax[slug].light]
    ]) {
      const rule = theme.tokenColors.findLast(({ scope }) => [scope].flat().includes('keyword'))

      expect(rule?.settings).toEqual(syntax.keyword)
    }
  }
})
