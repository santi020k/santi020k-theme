import { describe, expect, it } from 'vitest'

import {
  contrastRatio,
  fieldColor,
  paletteRoleCss,
  paletteRoles,
  productRoles,
  readableInk,
  roleForPath
} from '../../apps/website/src/data/palette-roles'
import { products } from '../../apps/website/src/data/products.js'

describe('website palette roles', () => {
  it('gives every tool its own role', () => {
    const roles = products.map(({ slug }) => productRoles[slug])

    expect(new Set(roles).size).toBe(products.length)
    expect(new Set(roles)).toEqual(new Set(paletteRoles.map(({ id }) => id)))
  })

  it.each(paletteRoles)('keeps text on $id readable in both appearances', ({ dark, light }) => {
    expect(contrastRatio(readableInk(dark), dark)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(readableInk(light), light)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(paletteRoles)('keeps text on a $id field readable, and light surfaces light', role => {
    for (const mode of ['dark', 'light']) {
      const color = fieldColor(role, mode)

      expect(contrastRatio(readableInk(color), color)).toBeGreaterThanOrEqual(4.5)
    }

    const isSurface = ['canvas', 'sidebar', 'line'].includes(role.id)

    expect(fieldColor(role, 'light')).toBe(isSurface ? role.light : role.dark)
  })

  it('finds the role for tool routes only', () => {
    expect(roleForPath('/vscode/')).toBe('keyword')
    expect(roleForPath('/terminal/docs/zsh/')).toBe('canvas')
    expect(roleForPath('/gallery/')).toBeUndefined()
    expect(roleForPath('/')).toBeUndefined()
  })

  it('emits css that needs no escaping inside a style element', () => {
    expect(paletteRoleCss).not.toMatch(/[<>&"']/u)
  })
})
