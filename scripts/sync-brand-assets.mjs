import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import sharp from 'sharp'

const repoRoot = resolve(import.meta.dirname, '..')
const read = path => readFile(resolve(repoRoot, path))
const mark = await read('packages/theme/assets/logos/logo-square.svg')
const markShapes = mark.toString().match(/<(?:rect|path)\b[^>]*>/g)
const favicon = await read('packages/theme/assets/favicons/favicon.svg')
// Apple applies its own mask. Extend the tile color all the way to the edges.
const touch = Buffer.from(mark.toString().replace('rx="18"', 'rx="0"'))

const assetGroups = [
  {
    source: favicon,
    targets: [
      'favicon.svg',
      'apps/website/public/favicon.svg',
      'apps/vscode-website/public/favicon.svg',
      'apps/zed-website/public/favicon.svg',
      'apps/terminal-website/public/favicon.svg'
    ]
  },
  {
    source: mark,
    targets: [
      'apps/chrome-website/public/icons/icon.svg',
      'packages/santi020k-theme/icon.svg',
      'packages/theme/assets/vscode/icon.svg',
      'packages/theme/assets/chrome/icons/icon.svg',
      'packages/theme/assets/chrome/icons/icon-light.svg'
    ]
  },
  {
    source: favicon,
    width: 16,
    targets: [
      'packages/theme/assets/favicons/favicon-16x16.png',
      'packages/theme/assets/favicons/favicon-16x16.webp',
      'packages/theme/assets/chrome/icons/icon16.png',
      'packages/theme/assets/chrome/icons/icon-light16.png'
    ]
  },
  {
    source: favicon,
    width: 32,
    targets: [
      'apps/terminal-website/public/favicon-32x32.png',
      'packages/theme/assets/favicons/favicon-32x32.png',
      'packages/theme/assets/favicons/favicon-32x32.webp'
    ]
  },
  {
    source: mark,
    width: 48,
    targets: ['packages/theme/assets/chrome/icons/icon48.png', 'packages/theme/assets/chrome/icons/icon-light48.png']
  },
  {
    source: mark,
    width: 128,
    targets: [
      'packages/santi020k-theme/icon.png',
      'packages/theme/assets/vscode/icon.png',
      'packages/theme/assets/chrome/icons/icon128.png',
      'packages/theme/assets/chrome/icons/icon-light128.png'
    ]
  },
  {
    source: touch,
    width: 180,
    targets: [
      'apps/website/public/apple-touch-icon.png',
      'apps/terminal-website/public/apple-touch-icon.png',
      'packages/theme/assets/favicons/apple-touch-icon.png',
      'packages/theme/assets/favicons/apple-touch-icon.webp'
    ]
  },
  {
    source: mark,
    width: 192,
    targets: ['packages/theme/assets/favicons/icon-192.png', 'packages/theme/assets/favicons/icon-192.webp']
  },
  {
    source: mark,
    width: 512,
    targets: [
      'apps/website/public/icon-512.png',
      'apps/vscode-website/public/icon-512.png',
      'apps/zed-website/public/icon-512.png',
      'packages/theme/assets/logos/logo-square.png',
      'packages/theme/assets/logos/logo-square.webp',
      'packages/theme/assets/projects/santi020k-theme/logo.webp',
      'packages/theme/assets/favicons/icon-512.png',
      'packages/theme/assets/favicons/icon-512.webp',
      'packages/theme/assets/chrome/icons/icon512.png',
      'packages/theme/assets/chrome/icons/icon-light512.png'
    ]
  }
]

for (const suffix of ['', '-light']) {
  const source = await read(`packages/theme/assets/chrome/store/screenshot-main${suffix}.png`)

  assetGroups.push({
    source,
    targets: [`apps/website/public/chrome-preview${suffix}.png`, `apps/zed-website/public/chrome-preview${suffix}.png`]
  })
}

for (const suffix of ['', '-dark']) {
  const base = `packages/theme/assets/logos/logo-santi020k${suffix}`
  const source = await read(`${base}.svg`)

  if (markShapes?.length !== 3 || !markShapes.every(shape => source.toString().includes(shape))) {
    throw new Error(`${base}.svg must use the canonical square mark`)
  }

  assetGroups.push({ source, width: 1595, targets: [`${base}.png`, `${base}.webp`] })
}

const checking = process.argv.includes('--check')
const mismatches = []

for (const { source, width, targets } of assetGroups) {
  let png = source

  if (width) {
    // Render at high resolution before shrinking. At tab sizes preserve the two solid cursor rows.
    const { width: intrinsicWidth } = await sharp(source).metadata()
    const density = Math.ceil((72 * width * (source === favicon ? 30 : 4)) / intrinsicWidth)

    png = await sharp(source, { density })
      .resize({ width, kernel: source === favicon ? 'linear' : undefined })
      .png()
      .toBuffer()
  }

  const webp = targets.some(target => target.endsWith('.webp'))
    ? await sharp(png).webp({ lossless: true }).toBuffer()
    : undefined

  for (const target of targets) {
    const contents = target.endsWith('.webp') ? webp : png

    if (!checking) {
      await writeFile(resolve(repoRoot, target), contents)
    } else if (!contents.equals(await read(target))) {
      mismatches.push(target)
    }
  }
}

if (mismatches.length > 0) throw new Error(`Brand assets are out of sync:\n${mismatches.join('\n')}`)

console.log(`${checking ? 'Verified' : 'Synced'} the canonical Santi020k brand mark across theme-family assets.`)
