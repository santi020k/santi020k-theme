import { describe, expect, it } from 'vitest'

import { getGalleryAssets } from '../../apps/website/src/data/gallery-assets.js'
import { bannerDesigns } from '../../artwork/banner-catalog.mjs'
import { artworkCredit, downloadHref, wallpaperDesigns, wallpaperHref } from '../../artwork/wallpaper-catalog.mjs'

describe('Gallery curation', () => {
  it('shows only the ten current wallpaper designs once each', () => {
    const assets = getGalleryAssets()

    expect(assets.map(asset => asset.design?.name)).toEqual(['Arc', 'Crosshair', 'Halo', 'Contour', 'Glass', 'Satin', 'Ceramic', 'Tide', 'Dune', 'Veil'])

    expect(assets.every(asset => asset.category === 'wallpapers')).toBe(true)

    expect(assets).toHaveLength(wallpaperDesigns.length)
  })

  it('archives earlier wallpapers and brand assets without current designs', () => {
    const assets = getGalleryAssets(true)

    expect(assets.filter(asset => asset.design).map(asset => asset.design?.name)).toEqual([])

    expect(assets.filter(asset => asset.category === 'wallpapers' && !asset.design)).toHaveLength(11)

    expect(assets.filter(asset => asset.category === 'banners')).toHaveLength(5)

    expect(assets.filter(asset => asset.category === 'logos')).toHaveLength(3)

    expect(assets.some(asset => getGalleryAssets().includes(asset))).toBe(false)
  })

  it('omits VS Code screenshot cards from both galleries', () => {
    expect([...getGalleryAssets(), ...getGalleryAssets(true)].some(asset => asset.title.startsWith('VS Code'))).toBe(false)
  })

  it.each(['dune', 'veil'])('preserves the permanent page and downloadable variants for %s', slug => {
    expect(wallpaperHref(slug)).toBe(`/gallery/${slug}/`)

    expect(downloadHref(slug, 'dark', '1920x1080', 'webp-high')).toContain(`/wallpapers-v1/${slug}/`)

    expect(downloadHref(slug, 'light', '1170x2532', 'png-lossless')).toContain(`${slug}-light-mobile`)
  })
})

describe('Artwork credits', () => {
  it('credits Monochrome vector artwork truthfully and keeps generated artwork labeled', () => {
    expect(wallpaperDesigns.filter(design => design.medium === 'vector').map(design => design.slug)).toEqual(['arc', 'crosshair'])

    expect(bannerDesigns.filter(design => design.medium === 'vector').map(design => design.slug)).toEqual(['crest'])

    expect(artworkCredit('vector')).not.toMatch(/AI-generated/)

    expect(artworkCredit('imagegen')).toMatch(/AI-generated/)
  })
})
