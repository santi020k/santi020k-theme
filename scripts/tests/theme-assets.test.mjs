import { readFile, stat } from 'node:fs/promises'

import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import { assets, getAsset, getAssets } from '../../packages/theme/index.js'
import * as tailwind from '../../packages/theme/tailwind.js'

const packageRoot = new URL('../../packages/theme/', import.meta.url)

describe('public shared theme package', () => {
  it('offers one canonical Tailwind export', () => {
    expect(Object.keys(tailwind)).toEqual(['theme'])
  })

  it.each(['svg', 'png', 'webp'])('keeps the prompt and cursor white in each %s wordmark', async format => {
    for (const suffix of ['', '-dark']) {
      const path = new URL(`assets/logos/logo-santi020k${suffix}.${format}`, packageRoot)
      const { data: pixels, info } = await sharp(await readFile(path))
        .resize({ height: 80 })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })

      expect(info.width).toBe(319)

      // Sample the chevron and cursor in SVG coordinates, allowing for raster compression.
      for (const [x, y] of [
        [39, 39],
        [55, 54],
        [40, 57]
      ]) {
        const offset = (y * info.width + x) * 4
        const rgba = pixels.subarray(offset, offset + 4)

        expect(Math.min(...rgba), path.pathname).toBeGreaterThanOrEqual(250)
      }

      // The diagonal cut leaves violet above the white tip of the cursor.
      expect(pixels[(51 * info.width + 40) * 4 + 1]).toBeLessThan(30)
    }
  })

  it('keeps the cursor two pixels thick with clear space at tab size', async () => {
    const icon = await readFile(new URL('assets/favicons/favicon-16x16.png', packageRoot))
    const green = await sharp(icon).extractChannel('green').raw().toBuffer()

    expect(green).toHaveLength(16 * 16)

    for (const [row, gapStart] of [
      [10, 7],
      [11, 6]
    ]) {
      expect(green[row * 16 + 11]).toBeGreaterThan(245)

      expect(green[row * 16 + gapStart]).toBeLessThan(30)

      expect(green[row * 16 + gapStart + 1]).toBeLessThanOrEqual(40)
    }
  })

  it('omits gallery wallpapers from the npm asset manifest and lookups', () => {
    expect(assets.some(asset => asset.path.startsWith('assets/wallpapers/'))).toBe(false)

    expect(getAssets('wallpaper')).toEqual([])

    expect(getAsset('assets/wallpapers/wallpaper.png')).toBeUndefined()
  })

  it('lists each asset once and resolves every manifest entry to a file', async () => {
    const paths = assets.map(asset => asset.path)

    expect(new Set(paths).size).toBe(paths.length)

    await Promise.all(
      paths.map(async path => {
        const file = await stat(new URL(path, packageRoot))

        expect(file.isFile(), path).toBe(true)
      })
    )
  })
})
