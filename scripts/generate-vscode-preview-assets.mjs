import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import sharp from 'sharp'

const repoRoot = resolve(import.meta.dirname, '..')
const sourceDirectory = resolve(repoRoot, 'packages/santi020k-theme/assets/source/previews')
const variants = ['dark', 'light', 'hc-dark', 'hc-light']

const pngDirectories = [
  'packages/santi020k-theme/assets/previews',
  'packages/theme/assets/vscode/previews',
  'apps/vscode-website/public',
  'apps/website/public',
  'apps/zed-website/public'
]

// Screenshots are the source of truth. Never draw or recolor an editor preview.
for (const variant of variants) {
  const file = `preview-${variant}`
  const capture = await readFile(resolve(sourceDirectory, `${file}.png`))
  const { width, height, format } = await sharp(capture).metadata()

  if (!width || !height || format !== 'png') {
    throw new Error(`Missing screenshot dimensions: ${file}`)
  }

  const png = capture

  for (const directory of pngDirectories) {
    await mkdir(resolve(repoRoot, directory), { recursive: true })

    await writeFile(resolve(repoRoot, directory, `${file}.png`), png)
  }
}

const lightPreview = resolve(repoRoot, 'packages/santi020k-theme/assets/previews/preview-light.png')

await sharp(lightPreview)
  .webp({ quality: 90 })
  .toFile(resolve(repoRoot, 'packages/theme/assets/projects/santi020k-theme/preview-light.webp'))

// The portrait card uses the same unmodified captures and the shared Parallel wordmark.
const story = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="941" height="1672">
  <rect width="941" height="1672" fill="#191919"/>
  <path d="M0 860Q470 824 941 860V1672H0Z" fill="#f5f5f5"/>
  <g font-family="Arial, sans-serif" font-weight="bold">
    <text x="50" y="249" font-size="82" letter-spacing="-4" fill="#ffffff">VS Code themes<tspan fill="#b48df7">.</tspan></text>
    <text x="50" y="1565" font-size="41" letter-spacing="-1.4" fill="#161616">theme.santi020k.com/vscode/</text>
  </g>
  <path d="M852 1563L882 1533M854 1533H882V1561" stroke="#5a0fdb" stroke-width="5" fill="none"/>
</svg>`)

const wordmark = await sharp(resolve(repoRoot, 'packages/theme/assets/logos/logo-santi020k-dark.png'))
  .resize(332)
  .png()
  .toBuffer()
const captures = await Promise.all(
  ['dark', 'light'].map(async variant =>
    sharp(resolve(sourceDirectory, `preview-${variant}.png`))
      .resize(841)
      .png()
      .toBuffer()
  )
)

const portrait = await sharp(story, { density: 144 })
  .resize(941)
  .composite([
    { input: wordmark, left: 50, top: 63 },
    { input: captures[0], left: 50, top: 288 },
    { input: captures[1], left: 50, top: 895 }
  ])
  .png()
  .toBuffer()

for (const directory of pngDirectories.filter(directory => directory.startsWith('apps/'))) {
  await writeFile(resolve(repoRoot, directory, 'story-image.png'), portrait)
}

console.log('Synchronized VS Code PNG screenshots, project thumbnail and portrait cards.')
