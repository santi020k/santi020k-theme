import { describe, expect, it } from 'vitest'

import { getHeaderCurrent } from '../../apps/website/src/utils/header-current.ts'

const currentCount = ({ home, links, product }) =>
  Number(home) + Number(product) + links.filter(link => link.current).length

describe('Header current entry', () => {
  it('marks exactly one entry on Terminal docs, where the product menu also shows Terminal', () => {
    const current = getHeaderCurrent('/terminal/docs/cli/', true)

    expect(current.product).toBe(false)

    expect(current.links.find(link => link.current)?.label).toBe('Terminal docs')

    expect(currentCount(current)).toBe(1)
  })

  it.each(['/gallery/echo/', '/gallery/banners/pleat/', '/gallery/appearance/', '/gallery/archive/'])(
    'keeps Gallery current on %s',
    pathname => {
      const current = getHeaderCurrent(pathname, false)

      expect(current.links.find(link => link.current)?.label).toBe('Gallery')

      expect(currentCount(current)).toBe(1)
    }
  )

  it('marks the theme menu on product pages and Home on the home page', () => {
    expect(getHeaderCurrent('/chrome/', true)).toMatchObject({ home: false, product: true })

    expect(currentCount(getHeaderCurrent('/chrome/', true))).toBe(1)

    expect(getHeaderCurrent('/', false)).toMatchObject({ home: true, product: false })
  })

  it.each(['/', '/gallery/', '/design/', '/support/', '/terminal/', '/vscode/', '/gallery/arc/'])(
    'never marks more than one entry on %s',
    pathname => {
      expect(
        currentCount(
          getHeaderCurrent(pathname, !['/', '/gallery/', '/design/', '/support/', '/gallery/arc/'].includes(pathname))
        )
      ).toBeLessThanOrEqual(1)
    }
  )
})
