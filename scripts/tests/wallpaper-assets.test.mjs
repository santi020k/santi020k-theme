import { execFileSync } from 'node:child_process'
import { readdir, readFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import { bannerDesigns, bannerDownloadHref, bannerLayouts, bannerPackHref } from '../../artwork/banner-catalog.mjs'
import { appearances, devices, wallpaperDesigns } from '../../artwork/wallpaper-catalog.mjs'

const wallpapersRoot = new URL('../../packages/theme/assets/wallpapers/', import.meta.url)

describe('Branded wallpaper downloads', () => {
  it.each([
    { directory: 'signature-v1', families: ['signature'], archive: 'santi020k-signature-wallpapers-v1.zip' },
    { directory: 'signature-v2', families: ['satin', 'ceramic'], archive: 'santi020k-signature-wallpapers-v2.zip' },
    { directory: 'minimal-v1', families: ['contour'], archive: 'santi020k-minimal-wallpapers-v1.zip' },
    { directory: 'minimal-v2', families: ['halo'], archive: 'santi020k-minimal-wallpapers-v2.zip' },
    { directory: 'monochrome-v1', families: ['arc', 'crosshair'], archive: 'santi020k-monochrome-wallpapers-v1.zip' },
    { directory: 'monochrome-v2', families: ['echo', 'pleat'], archive: 'santi020k-monochrome-wallpapers-v2.zip' }
  ])('exposes complete dark/light desktop/phone downloads for $directory', async ({ directory, families, archive }) => {
    const source = new URL(`${directory}/`, wallpapersRoot)

    expect(await readdir(source)).toHaveLength(families.length * 8)

    for (const family of families) {
      for (const variant of ['dark', 'light']) {
        for (const device of ['desktop', 'mobile']) {
          for (const format of ['png', 'webp']) {
            const path = `${family}-${variant}-${device}.${format}`
            const image = await sharp(fileURLToPath(new URL(path, source))).metadata()

            expect(image).toMatchObject(
              device === 'desktop'
                ? { format, width: 3840, height: 2160, hasAlpha: false }
                : { format, width: 1170, height: 2532, hasAlpha: false }
            )
          }
        }
      }
    }

    const file = new URL(`../../apps/website/public/downloads/${archive}`, import.meta.url)
    const { size } = await stat(file)

    expect(size).toBeGreaterThan(0)

    expect(size).toBeLessThan(25 * 1024 * 1024)
  })
})

describe('Sculpted wallpaper downloads', () => {
  it('exposes twelve complete light/dark desktop/phone pairs of PNG and WEBP downloads', async () => {
    const source = new URL('sculpted-v2/', wallpapersRoot)

    expect(await readdir(source)).toHaveLength(24)

    for (const family of ['tide', 'dune', 'veil']) {
      for (const variant of ['dark', 'light']) {
        for (const device of ['desktop', 'mobile']) {
          for (const format of ['png', 'webp']) {
            const path = `${family}-${variant}-${device}.${format}`
            const image = await sharp(fileURLToPath(new URL(path, source))).metadata()

            expect(image).toMatchObject(
              device === 'desktop'
                ? { format, width: 3840, height: 2160, hasAlpha: false }
                : { format, width: 1170, height: 2532, hasAlpha: false }
            )
          }
        }
      }
    }
  })

  it('retains previous Sculpted and Classic files and their archives', async () => {
    const classic = (await readdir(wallpapersRoot, { withFileTypes: true })).filter(entry => entry.isFile())
    const sculpted = await readdir(new URL('sculpted/', wallpapersRoot))
    const paths = [...classic.map(entry => entry.name), ...sculpted.map(name => `sculpted/${name}`)]

    expect(paths).toEqual(expect.arrayContaining(['sculpted/fold-dark-desktop.svg', 'wallpaper-1-desktop.png']))

    for (const path of paths) {
      expect((await stat(new URL(path, wallpapersRoot))).size).toBeGreaterThan(0)
    }

    for (const name of [
      'santi020k-wallpapers.zip',
      'santi020k-sculpted-wallpapers.zip',
      'santi020k-sculpted-wallpapers-v2.zip'
    ]) {
      const file = new URL(`../../apps/website/public/downloads/${name}`, import.meta.url)
      const { size } = await stat(file)

      expect(size).toBeGreaterThan(0)

      expect(size).toBeLessThan(25 * 1024 * 1024)
    }
  })
})

describe('Gallery packs', () => {
  const publicRoot = new URL('../../apps/website/public/', import.meta.url)

  const checkPack = async (href, entries) => {
    const archive = fileURLToPath(new URL(`.${href}`, publicRoot))
    const names = execFileSync('unzip', ['-Z1', archive], { encoding: 'utf8' }).trim().split('\n')

    expect(names.sort()).toEqual(entries.map(entry => entry.name).sort())

    for (const { name, source } of entries) {
      const packed = execFileSync('unzip', ['-p', archive, name])

      expect(packed.equals(await readFile(source)), name).toBe(true)
    }
  }

  it('includes both generations of Monochrome desktop and phone wallpapers', async () => {
    const designs = wallpaperDesigns.filter(design => design.collection === 'monochrome')

    await checkPack(
      '/downloads/santi020k-monochrome-wallpapers-v2.zip',
      designs.flatMap(design =>
        appearances.flatMap(mode =>
          devices.map(device => {
            const name = `${design.family}-${mode}-${device}.webp`

            return { name, source: new URL(`${design.directory}/${name}`, wallpapersRoot) }
          })
        )
      )
    )
  })

  it('matches each banner and square cover to its high-quality WEBP download', async () => {
    await checkPack(
      bannerPackHref,
      bannerDesigns.flatMap(({ slug }) =>
        appearances.flatMap(mode =>
          bannerLayouts.map(({ id }) => ({
            name: `${slug}-${mode}-${id}.webp`,
            source: new URL(`.${bannerDownloadHref(slug, mode, id, 'webp-high')}`, publicRoot)
          }))
        )
      )
    )
  })
})
