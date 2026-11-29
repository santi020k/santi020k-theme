import { describe, expect, it } from 'vitest'

import { products } from '../../apps/website/src/data/products.js'
import { getRouteMove } from '../../apps/website/src/utils/route-motion.ts'

const slugs = products.map(product => product.slug)
const move = (from, to, direction = 'forward') => getRouteMove({ direction, from, to, products: slugs })

describe('Route motion', () => {
  it('pans between header sections in menu order and glides the current dot', () => {
    expect(move('/', '/gallery/')).toEqual({ glide: true, motion: 'next' })

    expect(move('/support/', '/design/')).toEqual({ glide: true, motion: 'prev' })

    expect(move('/gallery/', '/vscode/')).toEqual({ glide: true, motion: 'prev' })
  })

  it('pans between products in their menu order without a glide', () => {
    expect(move('/vscode/', '/chrome/')).toEqual({ glide: false, motion: 'next' })

    expect(move('/neovim/', '/zed/')).toEqual({ glide: false, motion: 'prev' })
  })

  it('treats terminal docs as their own section, not the Terminal product', () => {
    expect(move('/terminal/', '/terminal/docs/')).toEqual({ glide: true, motion: 'next' })

    expect(move('/terminal/docs/', '/terminal/docs/cli/')).toEqual({ glide: false, motion: 'deeper' })

    expect(move('/terminal/docs/cli/', '/terminal/docs/')).toEqual({ glide: false, motion: 'up' })
  })

  it('rises into nested pages and drops back to their parents', () => {
    expect(move('/gallery/', '/gallery/arc/')).toEqual({ glide: false, motion: 'deeper' })

    expect(move('/gallery/banners/crest/', '/gallery/')).toEqual({ glide: false, motion: 'up' })
  })

  it('replays the original move in reverse when the history goes back', () => {
    expect(move('/gallery/', '/', 'back')).toEqual({ glide: true, motion: 'prev' })

    expect(move('/', '/gallery/', 'back')).toEqual({ glide: true, motion: 'next' })

    expect(move('/gallery/arc/', '/gallery/', 'back')).toEqual({ glide: false, motion: 'up' })

    expect(move('/chrome/', '/vscode/', 'back')).toEqual({ glide: false, motion: 'prev' })
  })

  it('ignores queries and fragments, and fades for unrelated or identical pages', () => {
    expect(move('/gallery/?wallpaper=arc', '/gallery/#asset-library')).toEqual({ glide: false, motion: 'fade' })

    expect(move('/gallery/archive/', '/gallery/appearance/')).toEqual({ glide: false, motion: 'fade' })
  })
})
